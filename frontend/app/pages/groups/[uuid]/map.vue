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
          @marker-click="handleMarkerClick"
          @map-click="handleMapClick"
        />

        <div v-else-if="error" class="fixed inset-0 flex items-center justify-center z-0">
          <span :class="TYPOGRAPHY_CONFIG.statusError">
            {{ UI_TEXT.common.error }}
          </span>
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
import { computed, ref } from 'vue';
import { useRoute } from 'vue-router';
import { useEventPermissions } from '~/composables/useEventPermissions';
import { useProtectedPage } from '~/composables/useProtectedPage';
import { useEventsQuery } from '~/queries/events.query';
import { useEventsStore } from '~/stores/events.modals.store';
import { processAndSortEvents } from '~/utils/sort.utils';

/* --- PAGE CONFIGURATION --- */
definePageMeta({ layout: 'general', middleware: ['auth'] });

/* --- COMPOSABLES & STORES --- */
useProtectedPage();
const route = useRoute();
const eventsStore = useEventsStore();

/* --- STATE & COMPUTED --- */
const groupUuid = computed(() => route.params.uuid as string);
// it will give back every event
const selectedDate = ref('ALL');

/* --- API QUERIES --- */
const { canReadEvents, canCreateEvent } = useEventPermissions(groupUuid);
const readableGroupUuid = computed(() => (canReadEvents.value ? groupUuid.value : undefined));
const { data: events, isPending, error } = useEventsQuery(readableGroupUuid, selectedDate);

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
