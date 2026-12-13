<!-- frontend/app/components/media/views/MediaMobile.vue -->
<template>
  <div :class="LAYOUT_CONFIG.mobilePageWrapper">
    <!-- TOP NAV BUTTONS -->
    <div :class="LAYOUT_CONFIG.mobileTopActions">
      <NavigationMenu :group-uuid="selectedGroup" active-tab="media" :is-mobile="true" />
    </div>

    <div :class="LAYOUT_CONFIG.mobileMainWrapper">
      <!-- GROUP DROPDOWN HEADER -->
      <div :class="LAYOUT_CONFIG.mobileHeader">
        <UPopover
          v-model:open="isGroupDropdownOpen"
          :class="LAYOUT_CONFIG.fullWidth"
          :popper="{ strategy: 'fixed' }"
        >
          <BaseButton block variant="plainButton" :class="LAYOUT_CONFIG.mobileHeaderButton">
            <div :class="LAYOUT_CONFIG.mobileHeaderTitleRow">
              <h1 :class="TYPOGRAPHY_CONFIG.sectionTitleTransparent">
                <ClientOnly :fallback="UI_TEXT.common.loading">
                  {{
                    isLoading
                      ? UI_TEXT.common.loading
                      : currentGroupDetails?.name || UI_TEXT.documents.selectGroup
                  }}
                </ClientOnly>
                <UIcon
                  name="i-heroicons-chevron-down"
                  :class="[
                    TYPOGRAPHY_CONFIG.iconDropdownChevron,
                    TYPOGRAPHY_CONFIG.inlineTitleChevron,
                    isGroupDropdownOpen ? 'rotate-180' : '',
                  ]"
                />
              </h1>
            </div>
            <p :class="TYPOGRAPHY_CONFIG.pageSubtitle">
              {{ UI_TEXT.media.groupPhotos }}
            </p>
          </BaseButton>
          <template #content>
            <div :class="WIDE_DROPDOWN_MENU_CONFIG.slots.content">
              <BaseButton
                v-for="group in groups"
                :key="group.uuid"
                :class="WIDE_DROPDOWN_MENU_CONFIG.slots.item"
                variant="plainButton"
                @click="selectGroup(group.uuid)"
              >
                <template #leading>
                  <UIcon
                    :name="
                      group.uuid === selectedGroup ? 'i-heroicons-check' : 'i-heroicons-user-group'
                    "
                    :class="WIDE_DROPDOWN_MENU_CONFIG.slots.itemLeadingIcon"
                  />
                </template>
                {{ group.name }}
              </BaseButton>
            </div>
          </template>
        </UPopover>
      </div>

      <!-- TOOLBAR: tag filter + search + view + upload -->
      <div :class="[LAYOUT_CONFIG.mobileToolbar, SPACING_TOKENS.mb.md]">
        <TagFilterDropdown v-model="selectedTags" :available-tags="availableTags" compact />
        <BaseSearchInput v-model="searchQuery" :placeholder="UI_TEXT.media.search" class="flex-1" />
        <ViewSwitcher v-model="viewMode" />
        <BaseButton
          v-if="canUpload"
          icon="i-heroicons-plus"
          variant="glassIconButton"
          :tooltip="UI_TEXT.media.uploadHeading"
          :disabled="!selectedGroup"
          @click="mediaStore.openUploadModal(selectedGroup!)"
        />
      </div>

      <!-- MEDIA LIST -->
      <div>
        <div v-if="isLoading" :class="TYPOGRAPHY_CONFIG.statusLoading">
          {{ ' ' + UI_TEXT.media.loading + ' ' }}
        </div>

        <template v-else-if="filteredMedia.length > 0">
          <!-- LIST VIEW -->
          <FilesListView
            v-if="viewMode === 'list'"
            :files="filteredMedia"
            :can-manage-file="canManageFile"
            show-reactions
            @open="handleOpenFile"
            @delete="emit('delete', $event as GroupFile)"
            @download="(url, filename) => emit('download', url, filename)"
          />

          <!-- MEDIA GALLERY GRID VIEW -->
          <MediaGrid v-else :media-list="filteredMedia" :is-loading="isLoading" />
        </template>

        <div v-else :class="TYPOGRAPHY_CONFIG.statusLoading">
          {{
            searchQuery || selectedTags.length > 0
              ? UI_TEXT.media.noMatchingPhotos
              : UI_TEXT.media.noPhotos
          }}
        </div>
      </div>
    </div>

    <!-- Modals -->
    <GroupMediaModals
      :group-uuid="selectedGroup"
      :available-tags="availableTags"
      :can-upload="canUpload"
      :can-manage-file="canManageFile"
    />
    <MediaLightboxModal
      :can-manage-file="canManageFile"
      @download="(url, filename) => emit('download', url, filename)"
    />
  </div>
</template>

<script setup lang="ts">
import { computed, ref, watch } from 'vue';
import { useLocalStorage } from '@vueuse/core';
import type { GroupFile, PrivateDocumentMetadata } from '~/types/files.type';
import type { GroupOutDto } from '~/types/groups.type';
import type { ViewMode } from '~/components/files/ViewSwitcher.vue';
import FilesListView from '~/components/files/FilesListView.vue';
import ViewSwitcher from '~/components/files/ViewSwitcher.vue';
import { useMediaModalsStore } from '~/stores/media.modals.store';
import { filterGroupFiles } from '~/utils/filter.utils';
import MediaGrid from '~/components/media/views/MediaGrid.vue';
import GroupMediaModals from '~/components/media/modals/GroupMediaModals.vue';
import MediaLightboxModal from '~/components/media/modals/MediaLightBoxModal.vue';

const mediaStore = useMediaModalsStore();

const selectedGroup = defineModel<string | undefined>('selectedGroup');
const searchQuery = defineModel<string>('searchQuery', { default: '' });

const props = defineProps<{
  media: GroupFile[];
  groups: GroupOutDto[];
  isLoading: boolean;
  canUpload: boolean;
  canManageFile: (file: GroupFile | PrivateDocumentMetadata) => boolean;
}>();

const emit = defineEmits<{
  delete: [file: GroupFile];
  upload: [];
  'delete-group': [];
  'leave-group': [];
  download: [url: string | undefined, filename: string];
}>();

const isGroupDropdownOpen = ref(false);
const selectedTags = ref<string[]>([]);

watch(selectedGroup, () => {
  selectedTags.value = [];
});

const currentGroupDetails = computed(() =>
  props.groups.find((g) => g.uuid === selectedGroup.value),
);

const selectGroup = (uuid: string) => {
  selectedGroup.value = uuid;
  isGroupDropdownOpen.value = false;
};

const availableTags = computed<string[]>(() => {
  const tagMap = new Map<string, string>();
  for (const item of props.media) {
    for (const tag of item.tags || []) {
      const lower = tag.toLowerCase();
      if (!tagMap.has(lower)) {
        tagMap.set(lower, tag);
      }
    }
  }
  return Array.from(tagMap.values()).sort((a, b) => a.localeCompare(b));
});

const filteredMedia = computed<GroupFile[]>(() => {
  return filterGroupFiles(props.media, searchQuery.value, selectedTags.value);
});

const viewMode = useLocalStorage<ViewMode>('roamly_media_view_mode', 'grid');

const handleOpenFile = (file: GroupFile | PrivateDocumentMetadata) => {
  const index = filteredMedia.value.findIndex((f) => f.file_id === file.file_id);
  if (index !== -1) {
    mediaStore.openLightbox(filteredMedia.value, index);
  }
};
</script>
