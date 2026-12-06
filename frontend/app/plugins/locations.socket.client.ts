// /frontend/app/plugins/locations.socket.client.ts
// Nuxt will automatically run this file right after creating the Vue application
// because of the /plugins directory name
// the .client.ts suffix ensures this runs exclusively in the browser

import { useAuth } from '~/composables/useAuth';
import { useLocationsSocket } from '~/composables/useLocationsSocket';
import { watch } from 'vue';
import { locationsService } from '~/services/locationsService';

export default defineNuxtPlugin(() => {
    const { token } = useAuth();
    const { connect, disconnect, startTracking } = useLocationsSocket();

    watch(
        token,
        async (newToken) => {
            if (newToken) {
                connect(newToken);

                try {
                    const response = await locationsService.getGlobalSharingStatus();

                    if (response.data?.sharing) {
                        startTracking();
                    }
                } catch {
                    // silent fallback, map page will still handle local toggle
                }
            } else {
                disconnect();
            }
        },
        { immediate: true },
    );
});