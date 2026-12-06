// frontend/app/queries/roles.mutation.ts
import { useMutation, useQueryCache } from '@pinia/colada';
import { useToast } from '#imports';
import { rolesService } from '~/services/rolesService';
import type {
  CreateGroupRoleInDto,
  GroupRoleDto,
  UpdateGroupRoleInDto,
} from '~/types/roles.type';
import { ROLES_UI_TEXT } from '~/utils/constants/roles.constants';
import { getErrorMessage } from '~/utils/error.utils';

interface RoleMutationOptions {
  onSuccess?: (role?: GroupRoleDto) => void;
  onError?: (error: unknown) => void;
}

export const useCreateGroupRoleMutation = (options?: RoleMutationOptions) => {
  const queryCache = useQueryCache();
  const toast = useToast();

  return useMutation({
    mutation: ({ groupUuid, data }: { groupUuid: string; data: CreateGroupRoleInDto }) =>
      rolesService.createRole(groupUuid, data),
    onSuccess: (createdRole, variables) => {
      toast.add({
        title: UI_TEXT.common.success,
        description: ROLES_UI_TEXT.toasts.created,
        class: 'toast-success',
      });
      queryCache.invalidateQueries({ key: ['groups', 'roles', variables.groupUuid] });
      options?.onSuccess?.(createdRole);
    },
    onError: (error) => {
      toast.add({
        title: UI_TEXT.common.error,
        description: getErrorMessage(error),
        class: 'toast-error',
      });
      options?.onError?.(error);
    },
  });
};

export const useUpdateGroupRoleMutation = (options?: RoleMutationOptions) => {
  const queryCache = useQueryCache();
  const toast = useToast();

  return useMutation({
    mutation: ({
      groupUuid,
      roleId,
      data,
    }: {
      groupUuid: string;
      roleId: string;
      data: UpdateGroupRoleInDto;
    }) => rolesService.updateRole(groupUuid, roleId, data),
    onSuccess: (updatedRole, variables) => {
      toast.add({
        title: UI_TEXT.common.success,
        description: ROLES_UI_TEXT.toasts.updated,
        class: 'toast-success',
      });
      queryCache.invalidateQueries({ key: ['groups', 'roles', variables.groupUuid] });
      queryCache.invalidateQueries({ key: ['groups', 'infos', variables.groupUuid] });
      queryCache.invalidateQueries({ key: ['groups', 'my-permissions', variables.groupUuid] });
      queryCache.invalidateQueries({ key: ['groups', 'list'] });
      queryCache.invalidateQueries({ key: ['groups', 'members', variables.groupUuid] });
      options?.onSuccess?.(updatedRole);
    },
    onError: (error) => {
      toast.add({
        title: UI_TEXT.common.error,
        description: getErrorMessage(error),
        class: 'toast-error',
      });
      options?.onError?.(error);
    },
  });
};

export const useDeleteGroupRoleMutation = (options?: {
  onSuccess?: () => void;
  onError?: (error: unknown) => void;
}) => {
  const queryCache = useQueryCache();
  const toast = useToast();

  return useMutation({
    mutation: ({ groupUuid, roleId }: { groupUuid: string; roleId: string }) =>
      rolesService.deleteRole(groupUuid, roleId),
    onSuccess: (_data, variables) => {
      toast.add({
        title: UI_TEXT.common.success,
        description: ROLES_UI_TEXT.toasts.deleted,
        class: 'toast-success',
      });
      queryCache.invalidateQueries({ key: ['groups', 'roles', variables.groupUuid] });
      queryCache.invalidateQueries({ key: ['groups', 'infos', variables.groupUuid] });
      queryCache.invalidateQueries({ key: ['groups', 'my-permissions', variables.groupUuid] });
      queryCache.invalidateQueries({ key: ['groups', 'list'] });
      queryCache.invalidateQueries({ key: ['groups', 'members', variables.groupUuid] });
      options?.onSuccess?.();
    },
    onError: (error) => {
      toast.add({
        title: UI_TEXT.common.error,
        description: getErrorMessage(error),
        class: 'toast-error',
      });
      options?.onError?.(error);
    },
  });
};

export const useUpdateMemberRoleMutation = (options?: {
  onSuccess?: () => void;
  onError?: (error: unknown) => void;
}) => {
  const queryCache = useQueryCache();
  const toast = useToast();

  return useMutation({
    mutation: ({
      groupUuid,
      userUuid,
      data,
    }: {
      groupUuid: string;
      userUuid: string;
      data: UpdateMemberRoleInDto;
    }) => rolesService.updateMemberRole(groupUuid, userUuid, data),
    onSuccess: (_data, variables) => {
      toast.add({
        title: UI_TEXT.common.success,
        description: ROLES_UI_TEXT.toasts.memberRoleUpdated,
        class: 'toast-success',
      });
      queryCache.invalidateQueries({ key: ['groups', 'infos', variables.groupUuid] });
      queryCache.invalidateQueries({ key: ['groups', 'my-permissions', variables.groupUuid] });
      queryCache.invalidateQueries({ key: ['groups', 'list'] });
      queryCache.invalidateQueries({ key: ['groups', 'members', variables.groupUuid] });
      options?.onSuccess?.();
    },
    onError: (error) => {
      toast.add({
        title: UI_TEXT.common.error,
        description: getErrorMessage(error),
        class: 'toast-error',
      });
      options?.onError?.(error);
    },
  });
};