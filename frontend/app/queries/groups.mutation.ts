// frontend/app/queries/groups.mutation.ts
import { useMutation, useQueryCache } from '@pinia/colada';
import { groupsService } from '~/services/groupsService';
import { useToast } from '#imports';
import { getErrorMessage } from '../utils/error.utils';
import type { CreateGroupInput } from '~/utils/schemas/groups.schema';
import type { UpdateGroupRequirementsInput } from '~/types/groups.type';

interface MutationOptions {
  onSuccess?: () => void;
  onError?: (error: unknown) => void;
}

export const useCreateGroupMutation = (options?: MutationOptions) => {
  const queryCache = useQueryCache();
  const toast = useToast();

  return useMutation({
    mutation: (data: CreateGroupInput) => groupsService.createGroup(data),
    onSuccess: () => {
      toast.add({
        title: UI_TEXT.common.success,
        description: UI_TEXT.groups.created,
        class: 'toast-success',
      });
      queryCache.invalidateQueries({ key: ['groups', 'list'] });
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

export const useDeleteGroupMutation = (options?: MutationOptions) => {
  const queryCache = useQueryCache();
  const toast = useToast();

  return useMutation({
    mutation: (groupUuid: string) => groupsService.deleteGroup(groupUuid),
    onSuccess: () => {
      toast.add({
        title: UI_TEXT.common.success,
        description: UI_TEXT.groups.deleted,
        class: 'toast-success',
      });
      queryCache.invalidateQueries({ key: ['groups', 'list'] });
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

export const useJoinGroupMutation = (options?: MutationOptions) => {
  const queryCache = useQueryCache();
  const toast = useToast();

  return useMutation({
    mutation: (groupUuid: string) => groupsService.joinGroup(groupUuid),
    onSuccess: () => {
      toast.add({
        title: UI_TEXT.common.success,
        description: UI_TEXT.groups.joined,
        class: 'toast-success',
      });
      queryCache.invalidateQueries({ key: ['groups', 'invites'] });
      queryCache.invalidateQueries({ key: ['groups', 'list'] });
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

export const useLeaveGroupMutation = (options?: MutationOptions) => {
  const queryCache = useQueryCache();
  const toast = useToast();

  return useMutation({
    mutation: (groupUuid: string) => groupsService.leaveGroup(groupUuid),
    onSuccess: () => {
      toast.add({
        title: UI_TEXT.common.success,
        description: UI_TEXT.groups.left,
        class: 'toast-success',
      });
      queryCache.invalidateQueries({ key: ['groups', 'invites'] });
      queryCache.invalidateQueries({ key: ['groups', 'list'] });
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

export const useUpdateGroupMutation = (options?: MutationOptions) => {
  const queryCache = useQueryCache();
  const toast = useToast();

  return useMutation({
    mutation: ({ groupUuid, name }: { groupUuid: string; name: string }) =>
      groupsService.updateGroup(groupUuid, { name }),
    onSuccess: (data, variables) => {
      toast.add({
        title: UI_TEXT.common.success,
        description: UI_TEXT.groups.updated,
        class: 'toast-success',
      });
      queryCache.invalidateQueries({ key: ['groups', 'list'] });
      queryCache.invalidateQueries({ key: ['groups', 'infos', variables.groupUuid] });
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

export const useInviteUserMutation = (options?: MutationOptions) => {
  const toast = useToast();

  return useMutation({
    mutation: ({
      groupUuid,
      data,
    }: {
      groupUuid: string;
      data: { invitedUserEmail: string; inviteWithRole: string; customRoleUuid?: string };
    }) => groupsService.inviteUser(groupUuid, data),
    onSuccess: () => {
      toast.add({
        title: UI_TEXT.common.success,
        description: UI_TEXT.groups.inviteSuccess,
        class: 'toast-success',
      });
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

export const useRemoveUserMutation = (options?: MutationOptions) => {
  const queryCache = useQueryCache();
  const toast = useToast();

  return useMutation({
    mutation: ({ groupUuid, userUuid }: { groupUuid: string; userUuid: string }) =>
      groupsService.removeUserFromGroup(groupUuid, userUuid),
    onSuccess: (data, variables) => {
      toast.add({
        title: UI_TEXT.common.success,
        description: UI_TEXT.groups.removed,
        class: 'toast-success',
      });
      queryCache.invalidateQueries({ key: ['groups', 'infos', variables.groupUuid] });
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

export const useUpdateGroupRequirementsMutation = (
  groupUuid: Ref<string | null>,
  options?: MutationOptions,
) => {
  const queryCache = useQueryCache();
  const toast = useToast();

  return useMutation({
    mutation: (data: UpdateGroupRequirementsInput) =>
      groupsService.updateRequirements(unref(groupUuid)!, data),
    onSuccess: (requirements) => {
      toast.add({
        title: UI_TEXT.common.success,
        description: UI_TEXT.requirements.saved,
        class: 'toast-success',
      });
      // the PUT response is the new state, so the modal never shows the old content
      queryCache.setQueryData(['groups', 'requirements', unref(groupUuid) ?? ''], requirements);
      queryCache.invalidateQueries({ key: ['groups', 'terms', unref(groupUuid) ?? ''] });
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

export const useAcceptGroupTermsMutation = (
  groupUuid: Ref<string | null | undefined>,
  options?: MutationOptions,
) => {
  const queryCache = useQueryCache();
  const toast = useToast();

  return useMutation({
    mutation: (rulesVersion: number) => groupsService.acceptTerms(unref(groupUuid)!, rulesVersion),
    onSuccess: (terms) => {
      // the response is the new state, so the modal closes without a refetch
      queryCache.setQueryData(['groups', 'terms', unref(groupUuid) ?? ''], terms);
      options?.onSuccess?.();
    },
    onError: (error) => {
      toast.add({
        title: UI_TEXT.common.error,
        description: getErrorMessage(error),
        class: 'toast-error',
      });
      // a 409 means the rules changed in the meantime, so load the new version
      queryCache.invalidateQueries({ key: ['groups', 'terms', unref(groupUuid) ?? ''] });
      queryCache.invalidateQueries({ key: ['groups', 'requirements', unref(groupUuid) ?? ''] });
      options?.onError?.(error);
    },
  });
};
