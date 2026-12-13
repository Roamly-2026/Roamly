<!-- frontend/app/pages/groups/[uuid]/map.vue -->
<template>
  <div>
    <ClientOnly>
      <template #fallback>
        <div class="fixed inset-0 flex items-center justify-center z-0">
          <span :class="[OPACITY_TOKENS.subtle, FONT_WEIGHTS.medium]">
            {{ UI_TEXT.common.loading }}
          </span>
        </div>
      </template>
      <div :class="['fixed inset-0 z-0 group-map', GLASS_TOKENS.faint]">
        <MapDesktop
          v-if="!canReadEvents || (!isPending && !error)"
          :key="groupUuid"
          :locations="mapCoordinates"
          :user-locations="userMapLocations"
          @marker-click="handleMarkerClick"
          @map-click="handleMapClick"
        />

        <div v-else-if="error" class="fixed inset-0 flex items-center justify-center z-0">
          <span :class="TYPOGRAPHY_CONFIG.statusError">
            {{ UI_TEXT.common.error }}
          </span>
        </div>

        <!-- live location toggle -->
        <div v-if="!isPending && !error" class="fixed bottom-20 right-6 z-30">
          <BaseButton
            :loading="isUpdatingSharing"
            :icon="isSharingInGroup ? 'i-heroicons-signal' : 'i-heroicons-map-pin'"
            :tooltip="
              isSharingInGroup
                ? 'Stop sharing your live location with this group'
                : 'Share your live location with this group'
            "
            size="sm"
            @click="handleToggleSharing"
          >
            {{ isSharingInGroup ? 'Stop sharing' : 'Share location' }}
          </BaseButton>
        </div>
      </div>

      <div :class="LAYOUT_CONFIG.mapNavOverlay">
        <NavigationMenu :group-uuid="groupUuid" active-tab="map" :is-mobile="false" />
      </div>
    </ClientOnly>
  </div>
</template>

<script setup lang="ts">
/* --- IMPORTS --- */
import { computed, ref, watch } from 'vue';
import { useRoute } from 'vue-router';
import { useEventPermissions } from '~/composables/useEventPermissions';
import { useLocationsSocket } from '~/composables/useLocationsSocket';
import { useProtectedPage } from '~/composables/useProtectedPage';
import { useEventsQuery } from '~/queries/events.query';
import { useUpdateLocationSharingMutation } from '~/queries/locations.mutation';
import { useGroupLocationsQuery } from '~/queries/locations.query';
import { useCurrentUserQuery } from '~/queries/user.query';
import { useEventsStore } from '~/stores/events.modals.store';
import type { MapUserLocation } from '~/types/locations.type';
import { processAndSortEvents } from '~/utils/sort.utils';
import { locationsService } from '~/services/locationsService';

/* --- PAGE CONFIGURATION --- */
definePageMeta({ layout: 'general', middleware: ['auth'] });

/* --- COMPOSABLES & STORES --- */
useProtectedPage();
const route = useRoute();
const eventsStore = useEventsStore();
const { liveLocations, myLocation, isTracking, startTracking, stopTracking } = useLocationsSocket();

/* --- STATE & COMPUTED --- */
const groupUuid = computed(() => route.params.uuid as string);
// it will give back every event
const selectedDate = ref('ALL');

/* --- API QUERIES --- */
const { canReadEvents, canCreateEvent } = useEventPermissions(groupUuid);
const readableGroupUuid = computed(() => (canReadEvents.value ? groupUuid.value : undefined));
const { data: events, isPending, error } = useEventsQuery(readableGroupUuid, selectedDate);
const { data: currentUser } = useCurrentUserQuery();
const { data: groupLocations } = useGroupLocationsQuery(groupUuid);

/* --- MUTATIONS --- */
const { mutateAsync: updateSharing, isLoading: isUpdatingSharing } =
  useUpdateLocationSharingMutation(groupUuid);

/* --- LIVE LOCATION LOGIC --- */
const myMemberLocation = computed(() =>
  groupLocations.value?.find((member) => member.user_uuid === currentUser.value?.uuid),
);

const isSharingInGroup = computed(() => Boolean(myMemberLocation.value));

// If locationSharing is alredy enabled for this group (e.g. after page reload),
// automatically resume browser gps tracking
watch(
  isSharingInGroup,
  (sharing) => {
    if (sharing && !isTracking.value) {
      startTracking();
    }
  },
  { immediate: true },
);

const handleToggleSharing = async () => {
  const nextState = !isSharingInGroup.value;

  try {
    await updateSharing({ share_location: nextState });

    if (nextState) {
      startTracking();
    } else {
      const response = await locationsService.getGlobalSharingStatus();

      if (!response.data?.sharing) {
        stopTracking();
      }
    }
  } catch {
    // error toast handled in mutation file
  }
};

// merging REST initial locations with real-time Socket.io and local GPS updates
const userMapLocations = computed<MapUserLocation[]>(() => {
  const members = groupLocations.value ?? [];
  const currentUserUuid = currentUser.value?.uuid;
  const result: MapUserLocation[] = [];

  for (const member of members) {
    const isSelf = member.user_uuid === currentUserUuid;

    if (isSelf) {
      const lat = myLocation.value?.latitude ?? member.latitude;
      const lng = myLocation.value?.longitude ?? member.longitude;

      if (lat !== null && lng !== null) {
        result.push({
          user_uuid: member.user_uuid,
          username: member.username,
          lat,
          lng,
          is_online: isTracking.value || member.is_online,
          is_self: true,
          last_seen_at: member.last_seen_at,
        });
      }

      continue;
    }

    const live = liveLocations.value[member.user_uuid];
    const lat = live?.latitude ?? member.latitude;
    const lng = live?.longitude ?? member.longitude;

    if (lat !== null && lng !== null) {
      result.push({
        user_uuid: member.user_uuid,
        username: member.username,
        lat,
        lng,
        is_online: live ? live.is_online : member.is_online,
        is_self: false,
        last_seen_at: live ? live.last_seen_at : member.last_seen_at,
      });
    }
  }

  return result;
});

/* --- MODAL LOGIC --- */
const handleMarkerClick = (eventId: string | number) => {
  if (!canReadEvents.value || !events.value) {
    return;
  }

  const found = events.value.find((e) => e.uuid === eventId);

  if (found) {
    const processedEvents = processAndSortEvents([found]);

    const targetEvent = processedEvents[0];

    if (targetEvent) {
      eventsStore.previewEvent = targetEvent;
      eventsStore.openPreviewModal(targetEvent);
      eventsStore.selectedGroupUuid = groupUuid.value;
    }
  }
};

const handleMapClick = (location: { lat: number; lng: number }) => {
  if (!canCreateEvent.value) return;
  eventsStore.selectedGroupUuid = groupUuid.value;

  eventsStore.openAddEventModal({
    latitude: location.lat,
    longitude: location.lng,
  });
};

/* --- MAP LOGIC --- */
const mapCoordinates = computed(() => {
  if (!canReadEvents.value || !events.value) {
    return [];
  }

  const now = new Date();

  return events.value
    .filter((event) => {
      const hasLocation = typeof event.latitude === 'number' && typeof event.longitude === 'number';

      if (!hasLocation) {
        return false;
      }

      const endTime = new Date(event.end_time);
      const isActive = endTime >= now;

      return isActive;
    })
    .map((event) => ({
      id: event.uuid,
      lat: Number(event.latitude),
      lng: Number(event.longitude),
      title: event.title || 'Event',
      visibility: event.visibility as 'private' | 'public',
    }));
});
</script>

<style scoped>
/* The map is full-screen behind the sticky header and the footer, so keep Leaflet's
   controls (zoom, attribution) out from under them */
.group-map :deep(.leaflet-top) {
  top: 4.75rem;
}

.group-map :deep(.leaflet-bottom) {
  bottom: 3.25rem;
}
</style>
