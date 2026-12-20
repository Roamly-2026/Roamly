// frontend/app/queries/groups.query.ts
import { useQuery } from '@pinia/colada';
import { unref, type Ref } from 'vue';
import { useAuth } from '~/composables/useAuth';
import { groupsService } from '~/services/groupsService';

export const useGroupsQuery = (limit: number = 15, cursor?: Ref<string | undefined> | string) => {
  const { isAuthenticated } = useAuth();
  return useQuery({
    key: () => ['groups', 'list', unref(cursor) ?? ''] as const,
    query: () => groupsService.listGroups(limit, unref(cursor)),
    enabled: isAuthenticated,
    staleTime: 1000 * 60 * 5,
    gcTime: 1000 * 60 * 10,
  });
};

export const usePendingInvitesQuery = (
  limit: number = 15,
  cursor?: Ref<string | undefined> | string,
) => {
  const { isAuthenticated } = useAuth();
  return useQuery({
    key: () => ['groups', 'invites', unref(cursor) ?? ''] as const,
    query: () => groupsService.getPendingInvites(limit, unref(cursor)),
    enabled: isAuthenticated,
    staleTime: 1000 * 60 * 5,
    gcTime: 1000 * 60 * 10,
  });
};

export const useGroupInfosQuery = (groupUuid: Ref<string> | string) => {
  const { isAuthenticated } = useAuth();
  return useQuery({
    key: () => ['groups', 'infos', unref(groupUuid)] as const,
    query: () => groupsService.getGroupInfos(unref(groupUuid)),
    enabled: () => isAuthenticated.value && !!unref(groupUuid),
    staleTime: 1000 * 60 * 5,
    gcTime: 1000 * 60 * 10,
  });
};

export const useMyGroupPermissionsQuery = (
  groupUuid: Ref<string | undefined>,
  userUuid: Ref<string | undefined>,
) => {
  const { isAuthenticated } = useAuth();
  return useQuery({
    key: () => ['groups', 'my-permissions', groupUuid.value ?? '', userUuid.value ?? ''],
    query: () => groupsService.getMyPermissions(groupUuid.value!),
    enabled: () => isAuthenticated.value && !!groupUuid.value && !!userUuid.value,
    // don't refetch on every window focus; role changes should invalidate this key explicitly
    staleTime: 1000 * 60,
    gcTime: 1000 * 60 * 10,
  });
};

export const useGroupMembersQuery = (groupUuid: Ref<string | undefined> | string) => {
  return useQuery({
    key: () => ['groups', 'members', unref(groupUuid) ?? ''] as const,
    query: () => groupsService.getGroupMembers(unref(groupUuid)!),
    enabled: () => !!unref(groupUuid),
    staleTime: 1000 * 60 * 5,
    gcTime: 1000 * 60 * 10,
  });
};

export const useGroupRequirementsQuery = (groupUuid: Ref<string | null> | string) => {
  const { isAuthenticated } = useAuth();
  return useQuery({
    key: () => ['groups', 'requirements', unref(groupUuid) ?? ''] as const,
    query: () => groupsService.getRequirements(unref(groupUuid)!),
    enabled: () => isAuthenticated.value && !!unref(groupUuid),
    staleTime: 1000 * 60 * 5,
    gcTime: 1000 * 60 * 10,
  });
};

export const useGroupTermsQuery = (groupUuid: Ref<string | null | undefined> | string) => {
  const { isAuthenticated } = useAuth();
  return useQuery({
    key: () => ['groups', 'terms', unref(groupUuid) ?? ''] as const,
    query: () => groupsService.getTerms(unref(groupUuid)!),
    enabled: () => isAuthenticated.value && !!unref(groupUuid),
    // shorter than the others, so rule changes by the owner show up soon
    staleTime: 1000 * 60,
    gcTime: 1000 * 60 * 10,
  });
};
