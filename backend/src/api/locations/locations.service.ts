import prisma from "../../prisma";
import { logger } from "../../config/logger.config";
import { ROLES } from "../../constants/roles.constants";
import { ForbiddenError } from "../../utils/ServerError";
import { joinUserToGroupRoom, leaveUserFromGroupRooms } from '../../sockets/locations.rooms';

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

// Socket.io functions
export const initUserSession = async (userUuid: string): Promise<string[]> => {
    const user = await prisma.users.findUniqueOrThrow({
        where: { uuid: userUuid },
        select: {
            group_profiles: {
                where: {
                    roles: {
                        type: { in: [ROLES.LEADER, ROLES.MEMBER] },
                    },
                },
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
          p.share_location && (!p.location_shared_until || p.location_shared_until > now)
      )
      .map((p: ProfileWithGroup) => ({
        group_uuid: p.groups.uuid,
        location_shared_until: p.location_shared_until,
      }));

    activeSharingGroups.set(userUuid, sharing);

    // users only join Socket.io rooms where they also share their location
    return sharing.map((s: SharingRule) => s.group_uuid);
};

export const refreshSharingRules = async (userUuid: string): Promise<void> => {
  if (!activeSharingGroups.has(userUuid)) return;

  const sharingProfiles = await prisma.group_profiles.findMany({
    where: {
      users: { uuid: userUuid },
      share_location: true,
      roles: {
        type: { in: [ROLES.LEADER, ROLES.MEMBER] },
      },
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
  const targetGroupUuids = rules
    .filter((r: SharingRule) => !r.location_shared_until || r.location_shared_until.getTime() >= now)
    .map((r: SharingRule) => r.group_uuid);

  return { targetGroupUuids, updatedAt: now };
};

export const persistAndCleanSession = async (userUuid: string, clearSession: boolean = true): Promise<string[]> => {
  const lastLocation = lastKnownLocations.get(userUuid);
  const rules = activeSharingGroups.get(userUuid) || [];
  const notifiedGroupUuids = lastLocation
    ? rules.map((r: SharingRule) => r.group_uuid)
    : [];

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
  userUuid: string,
  groupUuid: string,
): Promise<GroupMemberLocation[]> => {
  const user = await prisma.users.findUniqueOrThrow({
    where: { uuid: userUuid },
  });

  const group = await prisma.groups.findUniqueOrThrow({
    where: { uuid: groupUuid },
  });

  const isMember = await prisma.group_profiles.findFirst({
    where: {
      user_id: user.user_id,
      group_id: group.group_id,
      roles: {
        type: { in: [ROLES.LEADER, ROLES.MEMBER] },
      },
    },
  });

  if (!isMember) {
    throw new ForbiddenError('Only members of this group can view locations!');
  }

  const now = new Date();

  const isActiveSharing = isMember.share_location &&
    (!isMember.location_shared_until || isMember.location_shared_until > now);

  // Only users who share their locations can see other users locations
  if (!isActiveSharing) {
    return [];
  }

  const members = await prisma.group_profiles.findMany({
    where: {
      group_id: group.group_id,
      share_location: true,
      roles: {
        type: { in: [ROLES.LEADER, ROLES.MEMBER] },
      },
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
    }
  });
};

export const toggleLocationSharing = async (
  userUuid: string,
  groupUuid: string,
  shareLocation: boolean,
  locationSharedUntil?: string | null,
): Promise<{
  group_uuid: string;
  share_location: boolean;
  location_shared_until: Date | null;
}> => {
  const user = await prisma.users.findUniqueOrThrow({
    where: { uuid: userUuid },
  });

  const group = await prisma.groups.findUniqueOrThrow({
    where: { uuid: groupUuid },
  });

  const isMember = await prisma.group_profiles.findFirst({
    where: {
      user_id: user.user_id,
      group_id: group.group_id,
      roles: {
        type: { in: [ROLES.LEADER, ROLES.MEMBER] },
      },
    },
  });

  if (!isMember) {
    throw new ForbiddenError('Only members of this group can update location sharing!');
  }

  const sharedUntil =
    shareLocation && locationSharedUntil ? new Date(locationSharedUntil) : null;

  const updated = await prisma.group_profiles.update({
    where: {
      user_id_group_id: {
        user_id: user.user_id,
        group_id: group.group_id,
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
  await refreshSharingRules(userUuid);

  if (shareLocation) {
    joinUserToGroupRoom(userUuid, group.uuid);
  } else {
    leaveUserFromGroupRooms(userUuid, [group.uuid]);
  }

  return {
    group_uuid: group.uuid,
    ...updated,
  };  
};

export const getGlobalSharingStatus = async (
  userUuid: string
): Promise<GlobalLocationInfo> => {
  const now = new Date();

  const activeGroupsCount = await prisma.group_profiles.count({
    where: {
      users: {
        uuid: userUuid,
      },
      roles: {
        type: {
          in: [ROLES.LEADER, ROLES.MEMBER],
        },
      },
      share_location: true,
      OR: [
        { location_shared_until: null },
        { location_shared_until: { gt: now } },
      ],
    },
  });

  return {
    sharing: activeGroupsCount > 0,
    group_count: activeGroupsCount,
  };
};

export const disableAllLocationSharing = async (
  userUuid: string,
): Promise<GlobalLocationInfo> => {
  const user = await prisma.users.findUniqueOrThrow({
    where: {
      uuid: userUuid,
    },
  });

  await prisma.group_profiles.updateMany({
    where: {
      user_id: user.user_id,
      share_location: true,
      roles: {
        type: {
          in: [ROLES.LEADER, ROLES.MEMBER]
        },
      },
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