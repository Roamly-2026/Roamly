import prisma from '../../prisma';
import { logger } from '../../config/logger.config';
import { joinUserToGroupRoom, leaveUserFromGroupRooms } from '../../sockets/locations.rooms';
import { PermissionContext } from '../../types/permissions.types';

export interface CachedLocation {
  latitude: number;
  longitude: number;
  updatedAt: number;
}

export interface SharingRule {
  group_uuid: string;
  location_shared_until: Date | null;
}

export interface GroupMemberLocation {
  user_uuid: string;
  username: string;
  profile_image_url: string | null;
  is_online: boolean;
  latitude: number | null;
  longitude: number | null;
  last_seen_at: string | null;
}

export interface GlobalLocationInfo {
  sharing: boolean;
  group_count: number;
}

interface ProfileWithGroup {
  share_location?: boolean;
  location_shared_until: Date | null;
  groups: { uuid: string };
}

interface MemberWithUser {
  nickname: string | null;
  users: {
    uuid: string;
    username: string;
    profile_image_url: string | null;
    last_latitude: number | null;
    last_longitude: number | null;
    last_seen_at: Date | null;
  };
}

// storing in memory, we don't want to stress the db with these
// latest location of users online
const lastKnownLocations = new Map<string, CachedLocation>();
// groups of users online where location sharing is turned on
const activeSharingGroups = new Map<string, SharingRule[]>();
// active Socket.io connection IDs per user (to support multiple open tabs)
const activeUserSockets = new Map<string, Set<string>>();

// Socket.io functions
export const initUserSession = async (userUuid: string, socketId: string): Promise<string[]> => {
  const user = await prisma.users.findUniqueOrThrow({
    where: { uuid: userUuid },
    select: {
      group_profiles: {
        select: {
          share_location: true,
          location_shared_until: true,
          groups: {
            select: { uuid: true },
          },
        },
      },
    },
  });

  const now = new Date();

  const sharing: SharingRule[] = user.group_profiles
    .filter(
      (p: ProfileWithGroup) =>
        p.share_location && (!p.location_shared_until || p.location_shared_until > now),
    )
    .map((p: ProfileWithGroup) => ({
      group_uuid: p.groups.uuid,
      location_shared_until: p.location_shared_until,
    }));

  activeSharingGroups.set(userUuid, sharing);

  const userSockets = activeUserSockets.get(userUuid) ?? new Set<string>();
  userSockets.add(socketId);
  activeUserSockets.set(userUuid, userSockets);

  // users only join Socket.io rooms where they also share their location
  return sharing.map((s: SharingRule) => s.group_uuid);
};

export const refreshSharingRules = async (userUuid: string): Promise<void> => {
  if (!activeSharingGroups.has(userUuid)) return;

  const now = new Date();

  const sharingProfiles = await prisma.group_profiles.findMany({
    where: {
      users: { uuid: userUuid },
      share_location: true,
      OR: [{ location_shared_until: { gt: now } }, { location_shared_until: null }],
    },
    select: {
      location_shared_until: true,
      groups: {
        select: { uuid: true },
      },
    },
  });

  activeSharingGroups.set(
    userUuid,
    sharingProfiles.map((p: ProfileWithGroup) => ({
      group_uuid: p.groups.uuid,
      location_shared_until: p.location_shared_until,
    })),
  );
};

export const updateLiveLocation = (
  userUuid: string,
  latitude: number,
  longitude: number,
): { targetGroupUuids: string[]; updatedAt: number } => {
  const now = Date.now();
  lastKnownLocations.set(userUuid, { latitude, longitude, updatedAt: now });

  const rules = activeSharingGroups.get(userUuid) || [];
  const activeRules: SharingRule[] = [];
  const expiredGroupUuids: string[] = [];

  for (const rule of rules) {
    if (!rule.location_shared_until || rule.location_shared_until.getTime() > now) {
      activeRules.push(rule);
    } else {
      expiredGroupUuids.push(rule.group_uuid);
    }
  }

  if (expiredGroupUuids.length > 0) {
    activeSharingGroups.set(userUuid, activeRules);
    leaveUserFromGroupRooms(userUuid, expiredGroupUuids);
  }

  const targetGroupUuids = activeRules.map((r: SharingRule) => r.group_uuid);

  return { targetGroupUuids, updatedAt: now };
};

export const persistAndCleanSession = async (
  userUuid: string,
  clearSession: boolean = true,
  socketId?: string,
): Promise<string[]> => {
  if (clearSession && socketId) {
    const userSockets = activeUserSockets.get(userUuid);

    if (userSockets) {
      userSockets.delete(socketId);

      // user still has another connection open (eg: another tab)
      // keep session open
      if (userSockets.size > 0) {
        return [];
      }

      activeUserSockets.delete(userUuid);
    }
  }

  const lastLocation = lastKnownLocations.get(userUuid);
  const rules = activeSharingGroups.get(userUuid) || [];
  const notifiedGroupUuids = lastLocation ? rules.map((r: SharingRule) => r.group_uuid) : [];

  if (lastLocation) {
    try {
      await prisma.users.update({
        where: { uuid: userUuid },
        data: {
          last_latitude: lastLocation.latitude,
          last_longitude: lastLocation.longitude,
          last_seen_at: new Date(lastLocation.updatedAt),
        },
      });
    } catch (err) {
      logger.error({ err, userUuid }, 'Failed to save last seen location');
    }
  }

  lastKnownLocations.delete(userUuid);

  if (clearSession) {
    activeSharingGroups.delete(userUuid);
  }

  return notifiedGroupUuids;
};

// rest api service functions
export const getGroupLocations = async (
  context: PermissionContext,
): Promise<GroupMemberLocation[]> => {
  const profile = await prisma.group_profiles.findUniqueOrThrow({
    where: {
      user_id_group_id: {
        user_id: context.userId,
        group_id: context.groupId,
      },
    },
    select: {
      share_location: true,
      location_shared_until: true,
    },
  });

  const now = new Date();

  const isActiveSharing =
    profile.share_location &&
    (!profile.location_shared_until || profile.location_shared_until > now);

  // Only users who share their locations can see other users locations
  if (!isActiveSharing) {
    return [];
  }

  const members = await prisma.group_profiles.findMany({
    where: {
      group_id: context.groupId,
      share_location: true,
      OR: [{ location_shared_until: null }, { location_shared_until: { gt: now } }],
    },
    include: {
      users: {
        select: {
          uuid: true,
          username: true,
          profile_image_url: true,
          last_latitude: true,
          last_longitude: true,
          last_seen_at: true,
        },
      },
    },
  });

  return members.map((member: MemberWithUser) => {
    const live = lastKnownLocations.get(member.users.uuid);

    return {
      user_uuid: member.users.uuid,
      username: member.nickname || member.users.username,
      profile_image_url: member.users.profile_image_url,
      is_online: Boolean(live),
      latitude: live ? live.latitude : member.users.last_latitude,
      longitude: live ? live.longitude : member.users.last_longitude,
      last_seen_at: live
        ? new Date(live.updatedAt).toISOString()
        : (member.users.last_seen_at?.toISOString() ?? null),
    };
  });
};

export const toggleLocationSharing = async (
  context: PermissionContext,
  shareLocation: boolean,
  locationSharedUntil?: string | null,
): Promise<{
  group_uuid: string;
  share_location: boolean;
  location_shared_until: Date | null;
}> => {
  const sharedUntil = shareLocation && locationSharedUntil ? new Date(locationSharedUntil) : null;

  const updated = await prisma.group_profiles.update({
    where: {
      user_id_group_id: {
        user_id: context.userId,
        group_id: context.groupId,
      },
    },
    data: {
      share_location: shareLocation,
      location_shared_until: sharedUntil,
    },
    select: {
      share_location: true,
      location_shared_until: true,
    },
  });

  // updating the socket.io memory cash
  await refreshSharingRules(context.userUuid);

  if (shareLocation) {
    joinUserToGroupRoom(context.userUuid, context.groupUuid);
  } else {
    leaveUserFromGroupRooms(context.userUuid, [context.groupUuid]);
  }

  return {
    group_uuid: context.groupUuid,
    ...updated,
  };
};

export const getGlobalSharingStatus = async (userUuid: string): Promise<GlobalLocationInfo> => {
  const now = new Date();

  const activeGroupsCount = await prisma.group_profiles.count({
    where: {
      users: {
        uuid: userUuid,
      },
      share_location: true,
      OR: [{ location_shared_until: null }, { location_shared_until: { gt: now } }],
    },
  });

  return {
    sharing: activeGroupsCount > 0,
    group_count: activeGroupsCount,
  };
};

export const disableAllLocationSharing = async (userUuid: string): Promise<GlobalLocationInfo> => {
  const user = await prisma.users.findUniqueOrThrow({
    where: {
      uuid: userUuid,
    },
  });

  await prisma.group_profiles.updateMany({
    where: {
      user_id: user.user_id,
      share_location: true,
    },

    data: {
      share_location: false,
      location_shared_until: null,
    },
  });

  const previousGroupUuids = (activeSharingGroups.get(userUuid) || []).map(
    (rule: SharingRule) => rule.group_uuid,
  );

  // updating the Socket.io memory cache
  await refreshSharingRules(userUuid);

  if (previousGroupUuids.length > 0) {
    leaveUserFromGroupRooms(userUuid, previousGroupUuids);
  }

  return {
    sharing: false,
    group_count: 0,
  };
};

export const cleanupExpiredLocationSharing = async (): Promise<void> => {
  const now = new Date();
  const nowMs = now.getTime();

  for (const [userUuid, rules] of activeSharingGroups.entries()) {
    const activeRules: SharingRule[] = [];
    const expiredGroupUuids: string[] = [];

    for (const rule of rules) {
      if (!rule.location_shared_until || rule.location_shared_until.getTime() > nowMs) {
        activeRules.push(rule);
      } else {
        expiredGroupUuids.push(rule.group_uuid);
      }
    }

    if (expiredGroupUuids.length > 0) {
      activeSharingGroups.set(userUuid, activeRules);
      leaveUserFromGroupRooms(userUuid, expiredGroupUuids);
    }
  }

  const expiredDbResult = await prisma.group_profiles.updateMany({
    where: {
      share_location: true,
      location_shared_until: {
        lte: now,
      },
    },
    data: {
      share_location: false,
      location_shared_until: null,
    },
  });

  if (expiredDbResult.count > 0) {
    logger.info(
      { expiredLocationShares: expiredDbResult.count },
      'Expired locations sharing records disabled',
    );
  }
};
