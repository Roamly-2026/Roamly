<!-- frontend/app/pages/files/media/index.vue -->
<template>
  <div>
    <ClientOnly>
      <template #fallback>
        <div class="min-h-screen flex items-center justify-center">
          <span class="opacity-50 font-medium">{{ UI_TEXT.common.loading }}</span>
        </div>
      </template>

      <MediaDesktop
        v-if="!isMobile"
        v-model:selected-group="selectedGroupUuid"
        v-model:search-query="searchQuery"
        :media="mediaFiles"
        :groups="groupsList"
        :is-loading="isLoadingMedia"
        :can-upload="canUploadMedia"
        :can-manage-file="canManageFile"
        :can-delete-group="canDeleteGroup"
        :can-leave-group="canLeaveCurrentGroup"
        @delete="handleDelete"
        @upload="isUploadModalOpen = true"
        @delete-group="handleDeleteGroup"
        @leave-group="handleLeaveGroup"
        @download="handleDownload"
      />
      <MediaMobile
        v-else
        v-model:selected-group="selectedGroupUuid"
        v-model:search-query="searchQuery"
        :media="mediaFiles"
        :groups="groupsList"
        :is-loading="isLoadingMedia"
        :can-upload="canUploadMedia"
        :can-manage-file="canManageFile"
        @delete="handleDelete"
        @upload="isUploadModalOpen = true"
        @delete-group="handleDeleteGroup"
        @leave-group="handleLeaveGroup"
        @download="handleDownload"
      />
    </ClientOnly>

    <!-- ==================== -->
    <!-- UPLOAD MEDIA MODAL   -->
    <!-- ==================== -->
    <UModal
      v-model:open="isUploadModalOpen"
      :dismissible="false"
      :close="false"
      :ui="{ content: 'sm:max-w-md w-full' }"
    >
      <template #default><div class="hidden"></div></template>
      <template #close><div class="hidden"></div></template>
      <template #header>
        <h3 :class="`text-xl font-bold ${COLOR_TOKENS.text.primary}`">
          {{ UI_TEXT.media.uploadHeading }}
        </h3>
      </template>
      <template #body>
        <div :class="`flex flex-col ${SPACING_TOKENS.gap.md}`">
          <!-- File input -->
          <BaseInput
            :label="UI_TEXT.documents.selectFile"
            type="file"
            accept="image/*,video/*"
            icon="i-heroicons-photo"
            @change="onFileChange"
          />

          <!-- Description -->
          <BaseInput
            v-model="uploadDescription"
            :label="UI_TEXT.media.optionalDescription"
            :placeholder="UI_TEXT.media.captionPlaceholder"
          />

          <!-- Error -->
          <div v-if="uploadError" class="text-sm text-status-error font-medium">
            {{ uploadError }}
          </div>
        </div>
      </template>
      <template #footer>
        <div class="flex items-center justify-between w-full">
          <BaseButton
            :label="UI_TEXT.common.cancel"
            variant="actionCancelButton"
            @click="closeUploadModal"
          />
          <BaseButton
            :label="UI_TEXT.common.upload"
            variant="actionOkButton"
            :loading="isUploading"
            :disabled="!uploadFile"
            @click="handleUpload"
          />
        </div>
      </template>
    </UModal>

    <!-- ==================== -->
    <!-- DELETE MEDIA MODAL   -->
    <!-- ==================== -->
    <UModal
      v-model:open="isDeleteModalOpen"
      :dismissible="false"
      :close="false"
      :ui="{ content: 'sm:max-w-md w-full' }"
    >
      <template #default><div class="hidden"></div></template>
      <template #close><div class="hidden"></div></template>
      <template #header>
        <h3 :class="`text-xl font-bold ${COLOR_TOKENS.text.primary}`">
          {{ UI_TEXT.media.deletePhoto }}
        </h3>
      </template>
      <template #body>
        <p :class="COLOR_TOKENS.text.primarySoft">
          {{ ' ' + UI_TEXT.documents.deleteBeforeName + ' '
          }}<span :class="`font-bold ${COLOR_TOKENS.text.primary}`">{{
            fileToDelete?.file_name
          }}</span
          >{{ UI_TEXT.documents.deleteAfterName + ' ' }}
        </p>
        <div
          v-if="deleteError"
          :class="`text-sm text-status-error font-medium ${SPACING_TOKENS.mt.sm}`"
        >
          {{ deleteError }}
        </div>
      </template>
      <template #footer>
        <div class="flex items-center justify-between w-full">
          <BaseButton
            :label="UI_TEXT.common.cancel"
            variant="actionCancelButton"
            @click="
              isDeleteModalOpen = false;
              fileToDelete = null;
            "
          />
          <BaseButton
            :label="UI_TEXT.common.delete"
            variant="actionOkButton"
            class="bg-btn-danger hover:bg-btn-danger-hover text-btn-danger-text"
            :loading="isDeleting"
            @click="confirmDelete"
          />
        </div>
      </template>
    </UModal>

    <!-- Group modals (leave / delete group) -->
    <GroupModals />
  </div>
</template>

<script setup lang="ts">
import { ref, computed, watch } from 'vue';
import { useRoute } from 'vue-router';
import { useToast } from '#imports';
import { useGroupPermission } from '~/composables/useGroupPermission';
import { useGroupFilesQuery } from '~/queries/files.query';
import { useGroupsQuery } from '~/queries/groups.query';
import { useGroupsStore } from '~/stores/groups.modals.store';
import { useQueryCache } from '@pinia/colada';
import { filesService } from '~/services/files.service';
import { PERMISSIONS, SYSTEM_ROLES } from '~/utils/constants/permissions.constants';
import { canLeaveGroup } from '~/utils/groups.utils';
import type { GroupFile, PrivateDocumentMetadata } from '~/types/files.type';
import type { GroupOutDto } from '~/types/groups.type';
import { useMediaModalsStore } from '~/stores/media.modals.store';

definePageMeta({ layout: 'general', middleware: ['auth'] });

const { isMobile } = useScreenSize();
const groupsStore = useGroupsStore();
const queryCache = useQueryCache();
const toast = useToast();
const route = useRoute();

const searchQuery = ref('');
const selectedGroupUuid = ref<string | undefined>((route.query.groupId as string) || undefined);

// ---- GROUP LIST ----
const { data: groupsData } = useGroupsQuery();
const groupsList = computed<GroupOutDto[]>(() => groupsData.value?.items || []);

watch(
  groupsList,
  (newGroups) => {
    if (newGroups.length > 0 && !selectedGroupUuid.value) {
      selectedGroupUuid.value = newGroups[0]?.uuid;
    }
  },
  { immediate: true },
);

const currentGroup = computed(() =>
  groupsList.value.find((g) => g.uuid === selectedGroupUuid.value),
);

const { currentUserUuid, systemRole, hasPermission } = useGroupPermission(selectedGroupUuid);

const canReadMedia = computed(() => hasPermission(PERMISSIONS.MEDIA_READ));
const canUploadMedia = computed(() => hasPermission(PERMISSIONS.MEDIA_CONTRIBUTE));
const canDeleteGroup = computed(() => systemRole.value === SYSTEM_ROLES.OWNER);
const canLeaveCurrentGroup = computed(() =>
  canLeaveGroup(systemRole.value, currentGroup.value?.current_size),
);

const canManageFile = (file: GroupFile | PrivateDocumentMetadata) => {
  if (file.ownership_type !== 'GROUP') return false;

  const uploaderUuid = file.creator?.uuid;
  const isUploader = !!uploaderUuid && uploaderUuid === currentUserUuid.value;
  return hasPermission(isUploader ? PERMISSIONS.MEDIA_CONTRIBUTE : PERMISSIONS.MEDIA_MANAGE);
};

// ---- MEDIA QUERY ----
const { data: mediaData, isLoading: isLoadingMedia } = useGroupFilesQuery(
  () => (canReadMedia.value ? (selectedGroupUuid.value ?? '') : ''),
  () => 50,
  () => undefined,
  () => 'media',
);

const mediaFiles = computed<GroupFile[]>(() => mediaData.value?.items || []);

const mediaStore = useMediaModalsStore();

// a freshly loaded list already contains the saved reactions
watch(mediaData, () => mediaStore.clearReactionOverrides());

// ---- UPLOAD ----
const isUploadModalOpen = ref(false);
const uploadFile = ref<File | null>(null);
const uploadDescription = ref('');
const uploadError = ref('');
const isUploading = ref(false);

const onFileChange = (e: Event) => {
  const target = e.target as HTMLInputElement;
  uploadFile.value = target.files?.[0] ?? null;
};

const closeUploadModal = () => {
  isUploadModalOpen.value = false;
  uploadFile.value = null;
  uploadDescription.value = '';
  uploadError.value = '';
};

const handleUpload = async () => {
  if (!uploadFile.value || !selectedGroupUuid.value || !canUploadMedia.value) return;
  isUploading.value = true;
  uploadError.value = '';

  try {
    const formData = new FormData();
    formData.append('file', uploadFile.value);
    if (uploadDescription.value) {
      formData.append('description', uploadDescription.value);
    }

    await filesService.uploadGroupMediaFile(selectedGroupUuid.value, formData);
    queryCache.invalidateQueries({ key: ['group-files', selectedGroupUuid.value] });
    toast.add({
      title: UI_TEXT.common.success,
      description: UI_TEXT.media.uploaded,
      class: 'toast-success',
    });
    closeUploadModal();
  } catch {
    uploadError.value = UI_TEXT.media.uploadFailed;
  } finally {
    isUploading.value = false;
  }
};

// ---- DELETE ----
const isDeleteModalOpen = ref(false);
const fileToDelete = ref<GroupFile | null>(null);
const deleteError = ref('');
const isDeleting = ref(false);

const handleDelete = (file: GroupFile) => {
  if (!canManageFile(file)) return;

  fileToDelete.value = file;
  isDeleteModalOpen.value = true;
};

const confirmDelete = async () => {
  if (!fileToDelete.value || !selectedGroupUuid.value || !canManageFile(fileToDelete.value)) return;
  isDeleting.value = true;
  deleteError.value = '';

  try {
    await filesService.deleteGroupFile(selectedGroupUuid.value, fileToDelete.value.file_id);
    queryCache.invalidateQueries({ key: ['group-files', selectedGroupUuid.value] });
    toast.add({
      title: UI_TEXT.common.success,
      description: UI_TEXT.media.deleted,
      class: 'toast-success',
    });
    isDeleteModalOpen.value = false;
    fileToDelete.value = null;
  } catch {
    deleteError.value = UI_TEXT.media.deleteFailed;
  } finally {
    isDeleting.value = false;
  }
};

// ---- GROUP ACTIONS ----
const handleDeleteGroup = () => {
  if (currentGroup.value && canDeleteGroup.value) groupsStore.openDeleteModal(currentGroup.value);
};

const handleLeaveGroup = () => {
  if (currentGroup.value && canLeaveCurrentGroup.value) {
    groupsStore.openLeaveModal(currentGroup.value);
  }
};

const handleDownload = async (url: string | undefined, filename: string) => {
  if (!url) return;
  try {
    const response = await fetch(url);
    const blob = await response.blob();
    const blobUrl = window.URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = blobUrl;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    window.URL.revokeObjectURL(blobUrl);
  } catch {
    console.error('Download failed');
  }
};
</script>
