// frontend/app/queries/roles.query.ts
import { useQuery } from '@pinia/colada';
import { unref, type Ref } from 'vue';
import { rolesService } from '~/services/rolesService';

export const useGroupRolesQuery = (groupUuid: Ref<string | undefined> | string) => {
  return useQuery({
    key: () => ['groups', 'roles', unref(groupUuid) ?? ''] as const,
    query: () => rolesService.listRoles(unref(groupUuid)!),
    enabled: () => !!unref(groupUuid),
    staleTime: 1000 * 60 * 5,
    gcTime: 1000 * 60 * 10,
  });
};

export const useGroupRoleQuery = (
  groupUuid: Ref<string | undefined> | string,
  roleId: Ref<string | undefined> | string,
) => {
  return useQuery({
    key: () => ['groups', 'roles', unref(groupUuid) ?? '', unref(roleId) ?? ''] as const,
    query: () => rolesService.getRole(unref(groupUuid)!, unref(roleId)!),
    enabled: () => !!unref(groupUuid) && !!unref(roleId),
    staleTime: 1000 * 60 * 5,
    gcTime: 1000 * 60 * 10,
  });
};
