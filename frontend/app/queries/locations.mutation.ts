// frontend/app/queries/locations.mutation.ts
import type { Ref } from "vue";
import { useMutation, useQueryCache } from '@pinia/colada';
import { useToast } from '#imports';
import type { UpdateLocationSharingRuleDto } from "~/types/locations.type";
import { locationsService } from "~/services/locationsService";
import { getErrorMessage } from '../utils/error.utils';

interface MutationOptions {
    onSuccess?: () => void;
    onError?: (error: unknown) => void;
}

export const useUpdateLocationSharingMutation = (
    groupUuid: Ref<string | undefined>,
    options?: MutationOptions,
) => {
    const queryCache = useQueryCache();
    const toast = useToast();

    return useMutation({
        mutation: (payload: UpdateLocationSharingRuleDto) => {
            if (!groupUuid.value) {
                throw new Error(UI_TEXT.errors.groupUuidRequired);
            }

            return locationsService.updateSharing(groupUuid.value, payload);
        },
        onSuccess: () => {
            queryCache.invalidateQueries({
                key: ['locations', groupUuid.value ?? null]
            });
            queryCache.invalidateQueries({
                key: ['locations-global-sharing']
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

export const useDisableAllLocationSharingMutation = () => {
    const queryCache = useQueryCache();
    const toast = useToast();

    return useMutation({
        mutation: () => locationsService.disableAllSharing(),
        onSuccess: () => {
            queryCache.invalidateQueries({
                key: ['locations-global-sharing']
            });
            queryCache.invalidateQueries({
                key: ['locations']
            });
        },
        onError: (err) => {
            toast.add({
                title: UI_TEXT.common.error,
                description: getErrorMessage(err),
                class: 'toast-error',
            });
        },
    });
};