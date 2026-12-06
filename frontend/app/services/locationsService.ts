// frontend/app/services/locationsService.ts
import { useApi } from '~/composables/useApi';
import type { DisableAllLocationSharingDto, GlobalLocationSharingDto, GroupMemberLocationDto, UpdateLocationSharingRuleDto } from '~/types/locations.type';

export const locationsService = {
    getGroupLocations(groupUuid: string) {
        const api = useApi();
        
        return api<{ status: string, message: string, data: GroupMemberLocationDto[] }>(`/locations/${groupUuid}`, {
            method: 'GET',
        });
    },

    updateSharing(groupUuid: string, payload: UpdateLocationSharingRuleDto) {
        const api = useApi();

        return api<{ message?: string }>(`/locations/${groupUuid}/sharing`, {
            method: 'PATCH',
            body: payload,
        });
    },

    getGlobalSharingStatus() {
        const api = useApi();

        return api<{ status: string; message: string; data: GlobalLocationSharingDto }>(
            '/locations/sharing', {
                method: 'GET',
            },
        );
    },

    disableAllSharing() {
        const api = useApi();

        return api<{ status: string; message: string; data: GlobalLocationSharingDto }>(
            '/locations/sharing', {
                method: 'PATCH',
                body: { share_location: false } satisfies DisableAllLocationSharingDto,
            },
        );
    },
};