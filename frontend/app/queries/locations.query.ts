// frontend/app/queries/locations.query.ts
import type { Ref } from "vue" ;
import { useQuery } from "@pinia/colada";
import { locationsService } from "~/services/locationsService";

export const useGroupLocationsQuery = (groupUuid: Ref<string | undefined>) => {
    return useQuery({
        key: () => ['locations', groupUuid.value ?? null],
        query: async () => {
            const response = await locationsService.getGroupLocations(groupUuid.value!);
            return response.data;
        },
        enabled: () => !!groupUuid.value,
        staleTime: 1000 * 30,
        gcTime: 1000 * 60 * 5,
    });
};

export const useGlobalLocationSharingStatusQuery = () => {
    return useQuery({
        key: ['locations-global-sharing'],
        query: async () => {
            const response = await locationsService.getGlobalSharingStatus();
            return response.data;
        },
    });
};