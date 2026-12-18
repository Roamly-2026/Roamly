// frontend/app/queries/files.mutation.ts
import { useMutation, useQueryCache } from '@pinia/colada';
import { filesService } from '~/services/files.service';
import type { Ref } from 'vue';
import { useToast } from '#imports';
import type { DocumentAudience } from '~/utils/schemas/files.schema';
import { getErrorMessage } from '../utils/error.utils';

interface MutationOptions {
  onSuccess?: () => void;
  onError?: (error: unknown) => void;
}

export const useGetPrivateDocumentUrlMutation = (options?: MutationOptions) => {
  const toast = useToast();

  return useMutation({
    mutation: (params: number | { fileId: number; type?: 'view' | 'download' }) => {
      if (typeof params === 'number') {
        return filesService.getPrivateDocumentUrl(params);
      }
      return filesService.getPrivateDocumentUrl(params.fileId, params.type);
    },
    onSuccess: () => {
      // no toast, it just starts the downloading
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

export const useUploadPrivateDocumentMutation = (options?: MutationOptions) => {
  const queryCache = useQueryCache();
  const toast = useToast();

  const mutation = useMutation({
    mutation: (formData: FormData) => filesService.uploadPrivateDocument(formData),
    onSuccess: () => {
      toast.add({
        title: UI_TEXT.common.success,
        description: UI_TEXT.documents.uploaded,
        class: 'toast-success',
      });
      queryCache.invalidateQueries({ key: ['private-documents'] });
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

  return mutation;
};

export const useDeletePrivateDocumentMutation = (options?: MutationOptions) => {
  const queryCache = useQueryCache();
  const toast = useToast();

  const mutation = useMutation({
    mutation: (fileId: number) => filesService.deletePrivateDocument(fileId),
    onSuccess: () => {
      toast.add({
        title: UI_TEXT.common.success,
        description: UI_TEXT.documents.deleted,
        class: 'toast-success',
      });
      queryCache.invalidateQueries({ key: ['private-documents'] });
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

  return mutation;
};

export const useUploadGroupDocumentMutation = (
  groupUuid: Ref<string | undefined>,
  options?: MutationOptions,
) => {
  const queryCache = useQueryCache();
  const toast = useToast();

  const mutation = useMutation({
    mutation: (formData: FormData) => {
      if (!groupUuid.value) throw new Error(UI_TEXT.errors.groupUuidRequired);
      return filesService.uploadGroupDocument(groupUuid.value, formData);
    },
    onSuccess: () => {
      toast.add({
        title: UI_TEXT.common.success,
        description: UI_TEXT.documents.uploaded,
        class: 'toast-success',
      });
      queryCache.invalidateQueries({ key: ['group-files', groupUuid.value ?? null] });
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

  return mutation;
};

export const useUpdateGroupDocumentMutation = (
  groupUuid: Ref<string | undefined>,
  options?: MutationOptions,
) => {
  const queryCache = useQueryCache();
  const toast = useToast();

  const mutation = useMutation({
    mutation: ({ fileId, formData }: { fileId: number; formData: FormData }) => {
      if (!groupUuid.value) throw new Error(UI_TEXT.errors.groupUuidRequired);
      return filesService.updateGroupDocument(groupUuid.value, fileId, formData);
    },
    onSuccess: () => {
      toast.add({
        title: UI_TEXT.common.success,
        description: UI_TEXT.documents.updated,
        class: 'toast-success',
      });
      queryCache.invalidateQueries({ key: ['group-files', groupUuid.value ?? null] });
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

  return mutation;
};

export const useDeleteGroupFileMutation = (
  groupUuid: Ref<string | undefined>,
  options?: MutationOptions,
) => {
  const queryCache = useQueryCache();
  const toast = useToast();

  const mutation = useMutation({
    mutation: (fileId: number) => {
      if (!groupUuid.value) throw new Error(UI_TEXT.errors.groupUuidRequired);
      return filesService.deleteGroupFile(groupUuid.value, fileId);
    },
    onSuccess: () => {
      toast.add({
        title: UI_TEXT.common.success,
        description: UI_TEXT.media.deleted,
        class: 'toast-success',
      });
      queryCache.invalidateQueries({ key: ['group-files', groupUuid.value ?? null] });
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

  return mutation;
};

export const useShareDocumentMutation = (options?: MutationOptions) => {
  const queryCache = useQueryCache();
  const toast = useToast();

  const mutation = useMutation({
    mutation: (params: { fileId: number; groupUuid: string; audience: DocumentAudience }) =>
      filesService.shareDocument(params.fileId, params.groupUuid, params.audience),
    onSuccess: (_, { groupUuid }) => {
      toast.add({
        title: UI_TEXT.common.success,
        description: UI_TEXT.documents.shared,
        class: 'toast-success',
      });
      queryCache.invalidateQueries({ key: ['group-files'] });
      queryCache.invalidateQueries({ key: ['document-shares'] });
      queryCache.invalidateQueries({ key: ['private-documents'] });
      queryCache.invalidateQueries({ key: ['group-member-documents', groupUuid] });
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

  return mutation;
};

export const useDeleteSharingMutation = (options?: MutationOptions) => {
  const queryCache = useQueryCache();
  const toast = useToast();

  const mutation = useMutation({
    mutation: (params: { fileId: number; groupUuid: string }) =>
      filesService.deleteSharing(params.fileId, params.groupUuid),
    onSuccess: (_, { groupUuid }) => {
      toast.add({
        title: UI_TEXT.common.success,
        description: UI_TEXT.documents.sharingDeleted,
        class: 'toast-success',
      });
      queryCache.invalidateQueries({ key: ['document-shares'] });
      queryCache.invalidateQueries({ key: ['private-documents'] });
      queryCache.invalidateQueries({ key: ['group-member-documents', groupUuid] });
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

  return mutation;
};

export const useUploadGroupMediaMutation = (
  groupUuid: Ref<string | undefined>,
  options?: MutationOptions,
) => {
  const queryCache = useQueryCache();
  const toast = useToast();

  return useMutation({
    mutation: (formData: FormData) => {
      if (!groupUuid.value) throw new Error(UI_TEXT.errors.groupUuidRequired);
      return filesService.uploadGroupMediaFile(groupUuid.value, formData);
    },
    onSuccess: () => {
      toast.add({
        title: UI_TEXT.common.success,
        description: UI_TEXT.media.uploaded,
        color: 'success',
      });
      queryCache.invalidateQueries({ key: ['group-files', groupUuid.value ?? null] });
      options?.onSuccess?.();
    },
    onError: (error) => {
      toast.add({
        title: UI_TEXT.common.error,
        description: getErrorMessage(error),
        color: 'error',
      });
      options?.onError?.(error);
    },
  });
};

export const useUpdateGroupMediaMutation = (
  groupUuid: Ref<string | undefined>,
  options?: MutationOptions,
) => {
  const queryCache = useQueryCache();
  const toast = useToast();

  return useMutation({
    mutation: ({ fileId, formData }: { fileId: number; formData: FormData }) => {
      if (!groupUuid.value) throw new Error(UI_TEXT.errors.groupUuidRequired);
      return filesService.updateGroupMediaFile(groupUuid.value, fileId, formData);
    },
    onSuccess: () => {
      toast.add({
        title: UI_TEXT.common.success,
        description: UI_TEXT.documents.updated,
        color: 'success',
      });
      queryCache.invalidateQueries({ key: ['group-files', groupUuid.value ?? null] });
      options?.onSuccess?.();
    },
    onError: (error) => {
      toast.add({
        title: UI_TEXT.common.error,
        description: getErrorMessage(error),
        color: 'error',
      });
      options?.onError?.(error);
    },
  });
};

export const useUpdateSharingMutation = (options?: MutationOptions) => {
  const queryCache = useQueryCache();
  const toast = useToast();

  return useMutation({
    mutation: (params: { fileId: number; groupUuid: string; audience: DocumentAudience }) =>
      filesService.updateSharingConditions(params.fileId, params.groupUuid, params.audience),
    onSuccess: (_, { groupUuid }) => {
      toast.add({
        title: UI_TEXT.common.success,
        description: UI_TEXT.documents.updated,
        class: 'toast-success',
      });
      queryCache.invalidateQueries({ key: ['group-files'] });
      queryCache.invalidateQueries({ key: ['document-shares'] });
      queryCache.invalidateQueries({ key: ['private-documents'] });
      queryCache.invalidateQueries({ key: ['group-member-documents', groupUuid] });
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
