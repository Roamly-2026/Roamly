<!-- frontend/app/components/documents/modals/GroupDocumentsModals.vue -->
<template>
  <div>
    <!-- UPLOAD DOCUMENT MODAL -->
    <BaseModal
      v-model:open="documentsStore.isUploadModalOpen"
      :title="UI_TEXT.documents.uploadTitle"
      :ui-size="LAYOUT_CONFIG.modalSizeMd"
    >
      <template #body>
        <UForm
          ref="uploadFormRef"
          :schema="uploadDocumentSchema"
          :state="uploadForm"
          :class="LAYOUT_CONFIG.modalForm"
          @submit="handleUpload"
        >
          <!-- Select file -->
          <UFormField
            :label="UI_TEXT.documents.selectFileWithSpace + UI_TEXT.documents.acceptedFormats"
            name="file"
          >
            <BaseInput name="file" type="file" @change="onFileChange" />
          </UFormField>

          <BaseTagInput
            v-model="uploadForm.tags"
            :suggestions="availableTags"
            :label="UI_TEXT.files.tagsLabel"
            :placeholder="UI_TEXT.files.addDocumentTagsPlaceholder"
          />

          <div :class="LAYOUT_CONFIG.modalFormGrid2Col">
            <BaseInput
              v-model="uploadForm.issueDate"
              :label="UI_TEXT.documents.issueDate"
              name="issueDate"
              type="date"
            />
            <BaseInput
              v-model="uploadForm.expiryDate"
              :label="UI_TEXT.documents.expiryDate"
              name="expiryDate"
              type="date"
            />
          </div>

          <div
            v-if="canManageRestricted"
            :class="[
              'flex items-start justify-between',
              SPACING_TOKENS.gap.md,
              SPACING_TOKENS.p.sm,
              RADIUS_TOKENS.lg,
              BORDER_TOKENS.ringCard,
              COLOR_TOKENS.surface.subtle,
            ]"
          >
            <div :class="['flex items-start', SPACING_TOKENS.gap.sm]">
              <UIcon
                name="i-heroicons-lock-closed"
                :class="[SIZE_TOKENS.icon.md, 'text-amber-600 dark:text-amber-400 shrink-0 mt-0.5']"
              />
              <div class="flex flex-col">
                <span :class="TYPOGRAPHY_CONFIG.cardTitleSm">
                  {{ UI_TEXT.documents.restrictedToggleLabel }}
                </span>
                <span :class="TYPOGRAPHY_CONFIG.captionMuted">
                  {{ UI_TEXT.documents.restrictedToggleHint }}
                </span>
              </div>
            </div>
            <USwitch v-model="uploadForm.isRestricted" />
          </div>

          <div v-if="uploadError" :class="TYPOGRAPHY_CONFIG.formStatusError">
            {{ getErrorMessage(uploadError) }}
          </div>
        </UForm>
      </template>

      <template #footer>
        <div :class="LAYOUT_CONFIG.modalActions">
          <BaseButton
            :label="UI_TEXT.common.cancel"
            variant="actionCancelButton"
            :class="TYPOGRAPHY_CONFIG.modalActionBtnCancel"
            @click="closeUploadModal"
          />
          <BaseButton
            :label="UI_TEXT.common.upload"
            variant="actionOkButton"
            :class="TYPOGRAPHY_CONFIG.modalActionBtnOk"
            :loading="uploadMutation.isLoading.value"
            :disabled="!uploadForm.file"
            @click="submitUploadForm"
          />
        </div>
      </template>
    </BaseModal>

    <!-- UPDATE DOCUMENT MODAL -->
    <BaseModal
      v-model:open="documentsStore.isGroupUpdateModalOpen"
      :title="UI_TEXT.documents.updateGroup"
      :ui-size="LAYOUT_CONFIG.modalSizeMd"
    >
      <template #body>
        <UForm
          ref="updateFormRef"
          :schema="updateDocumentSchema"
          :state="updateForm"
          :class="LAYOUT_CONFIG.modalForm"
          @submit="handleUpdate"
        >
          <div v-if="groupFileToUpdate" :class="LAYOUT_CONFIG.filePreviewChip">
            <UIcon name="i-heroicons-document-text" :class="TYPOGRAPHY_CONFIG.iconMutedSm" />
            <span :class="TYPOGRAPHY_CONFIG.bodySmMutedTruncate">{{
              groupFileToUpdate.fileName
            }}</span>
          </div>

          <!-- Replace file (optional) -->
          <BaseInput
            name="file"
            type="file"
            :label="UI_TEXT.documents.replaceFile"
            @change="onUpdateFileChange"
          />

          <BaseTagInput
            v-model="updateForm.tags"
            :suggestions="availableTags"
            label="Tags"
            :placeholder="UI_TEXT.files.addDocumentTagsPlaceholder"
          />

          <div :class="LAYOUT_CONFIG.modalFormGrid2Col">
            <BaseInput
              v-model="updateForm.issueDate"
              :label="UI_TEXT.documents.issueDate"
              name="issueDate"
              type="date"
            />
            <BaseInput
              v-model="updateForm.expiryDate"
              :label="UI_TEXT.documents.expiryDate"
              name="expiryDate"
              type="date"
            />
          </div>

          <div
            v-if="canManageRestricted"
            :class="[
              'flex items-start justify-between',
              SPACING_TOKENS.gap.md,
              SPACING_TOKENS.p.sm,
              RADIUS_TOKENS.lg,
              BORDER_TOKENS.ringCard,
              COLOR_TOKENS.surface.subtle,
            ]"
          >
            <div :class="['flex items-start', SPACING_TOKENS.gap.sm]">
              <UIcon
                name="i-heroicons-lock-closed"
                :class="[SIZE_TOKENS.icon.md, 'text-amber-600 dark:text-amber-400 shrink-0 mt-0.5']"
              />
              <div class="flex flex-col">
                <span :class="TYPOGRAPHY_CONFIG.cardTitleSm">
                  {{ UI_TEXT.documents.restrictedToggleLabel }}
                </span>
                <span :class="TYPOGRAPHY_CONFIG.captionMuted">
                  {{ UI_TEXT.documents.restrictedToggleHint }}
                </span>
              </div>
            </div>
            <USwitch v-model="updateForm.isRestricted" />
          </div>

          <div v-if="updateError" :class="TYPOGRAPHY_CONFIG.formStatusError">
            {{ getErrorMessage(updateError) }}
          </div>
        </UForm>
      </template>

      <template #footer>
        <div :class="LAYOUT_CONFIG.modalActions">
          <BaseButton
            :label="UI_TEXT.common.cancel"
            variant="actionCancelButton"
            :class="TYPOGRAPHY_CONFIG.modalActionBtnCancel"
            @click="closeUpdateModal"
          />
          <BaseButton
            :label="UI_TEXT.common.save"
            variant="actionOkButton"
            :class="TYPOGRAPHY_CONFIG.modalActionBtnOk"
            :loading="updateMutation.isLoading.value"
            @click="submitUpdateForm"
          />
        </div>
      </template>
    </BaseModal>

    <!-- DELETE DOCUMENT MODAL -->
    <ConfirmModal
      v-model:open="documentsStore.isDeleteModalOpen"
      :title="UI_TEXT.documents.deleteTitle"
      :error-text="deleteError ? getErrorMessage(deleteError) : ''"
      :cancel-text="UI_TEXT.common.cancel"
      :confirm-text="UI_TEXT.common.delete"
      :loading="deleteMutation.isLoading.value"
      :ui-size="LAYOUT_CONFIG.modalSizeMd"
      @cancel="documentsStore.closeDeleteModal()"
      @confirm="confirmDelete"
    >
      <template #body>
        <p :class="TYPOGRAPHY_CONFIG.modalText">
          {{ UI_TEXT.documents.deleteDocumentBeforeName }}
          <span :class="TYPOGRAPHY_CONFIG.modalInlineHighlight">{{ fileToDelete?.fileName }}</span>
          {{ UI_TEXT.documents.cannotUndoSuffix }}
        </p>
      </template>
    </ConfirmModal>
  </div>
</template>

<script setup lang="ts">
import { computed, reactive, ref, watch } from 'vue';
import { z } from 'zod';
import type { FormSubmitEvent } from '#ui/types';
import { useDocumentsStore } from '~/stores/documents.modals.store';
import {
  useDeleteGroupFileMutation,
  useUpdateGroupDocumentMutation,
  useUploadGroupDocumentMutation,
} from '~/queries/files.mutation';
import { getErrorMessage } from '~/utils/error.utils';
import type { ApiError } from '~/types/apiError.type';
import { tagsSchema } from '~/utils/schemas/files.schema';

const props = withDefaults(
  defineProps<{
    availableTags?: string[];
    groupUuid?: string;
    canUpload: boolean;
    canManageRestricted?: boolean;
    canManageDocument: (creatorUuid: string | null) => boolean;
  }>(),
  {
    availableTags: () => [],
    groupUuid: undefined,
    canManageRestricted: false,
  },
);

const documentsStore = useDocumentsStore();

const uploadFormRef = ref();
const updateFormRef = ref();

const uploadError = ref<ApiError | Error | null>(null);
const updateError = ref<ApiError | Error | null>(null);
const deleteError = ref<ApiError | Error | null>(null);

// -------------------------
// UPLOAD LOGIC
// -------------------------

const uploadDocumentSchema = z.object({
  file: z.any().refine((val) => val instanceof File, {
    message: UI_TEXT.validation.selectFile,
  }),
  tags: tagsSchema.default([]),
  issueDate: z.string().optional(),
  expiryDate: z.string().optional(),
  isRestricted: z.boolean().default(false),
});

type UploadFormState = z.infer<typeof uploadDocumentSchema>;

const uploadForm = reactive<UploadFormState>({
  file: null,
  tags: [],
  issueDate: '',
  expiryDate: '',
  isRestricted: false,
});

const onFileChange = (e: Event) => {
  const target = e.target as HTMLInputElement;
  uploadForm.file = target.files?.[0] ?? null;
};

const uploadGroupUuidRef = computed(() => documentsStore.uploadGroupUuid || undefined);

// Keep the full mutation object — never destructure isLoading out of it
const uploadMutation = useUploadGroupDocumentMutation(uploadGroupUuidRef, {
  onSuccess: () => {
    uploadError.value = null;
    closeUploadModal();
  },
  onError: (err) => {
    uploadError.value = err as Error;
  },
});

const submitUploadForm = () => {
  if (uploadFormRef.value) {
    uploadFormRef.value.submit();
  }
};

const resetUploadForm = () => {
  uploadForm.file = null;
  uploadForm.tags = [];
  uploadForm.issueDate = '';
  uploadForm.expiryDate = '';
  uploadForm.isRestricted = false;
  uploadError.value = null;
};

watch(
  () => documentsStore.isUploadModalOpen,
  (isOpen) => {
    if (!isOpen) {
      resetUploadForm();
    }
  },
);

const closeUploadModal = () => {
  documentsStore.closeUploadModal();
  resetUploadForm();
};

const handleUpload = (event: FormSubmitEvent<UploadFormState>) => {
  if (!props.canUpload || uploadGroupUuidRef.value !== props.groupUuid) return;

  uploadError.value = null;

  const formData = new FormData();
  formData.append('file', event.data.file);
  formData.append('tags', JSON.stringify(event.data.tags || []));

  if (event.data.issueDate) formData.append('issue_date', event.data.issueDate);
  if (event.data.expiryDate) formData.append('expiry_date', event.data.expiryDate);
  if (props.canManageRestricted) {
    formData.append('is_restricted', String(Boolean(event.data.isRestricted)));
  }

  uploadMutation.mutate(formData);
};

// -------------------------
// UPDATE LOGIC
// -------------------------

const updateDocumentSchema = z.object({
  file: z.any().optional(),
  tags: tagsSchema.default([]),
  issueDate: z.string().optional(),
  expiryDate: z.string().optional(),
  isRestricted: z.boolean().default(false),
});

type UpdateFormState = z.infer<typeof updateDocumentSchema>;

const updateForm = reactive<UpdateFormState>({
  file: null,
  tags: [],
  issueDate: '',
  expiryDate: '',
  isRestricted: false,
});

const groupFileToUpdate = computed(() => documentsStore.groupFileToUpdate);
const updateGroupUuidRef = computed(() => documentsStore.groupFileToUpdate?.groupUuid);

// Pre-fill the update form when the modal opens
watch(
  () => documentsStore.groupFileToUpdate,
  (file) => {
    if (file) {
      updateForm.file = null;
      updateForm.tags = [...(file.tags || [])];
      updateForm.issueDate = file.issueDate ?? '';
      updateForm.expiryDate = file.expiryDate ?? '';
      updateForm.isRestricted = Boolean(file.isRestricted);
    }
  },
);

const onUpdateFileChange = (e: Event) => {
  const target = e.target as HTMLInputElement;
  updateForm.file = target.files?.[0] ?? null;
};

const submitUpdateForm = () => {
  if (updateFormRef.value) {
    updateFormRef.value.submit();
  }
};

const closeUpdateModal = () => {
  documentsStore.closeGroupUpdateModal();
  updateForm.file = null;
  updateForm.tags = [];
  updateForm.issueDate = '';
  updateForm.expiryDate = '';
  updateForm.isRestricted = false;
  updateError.value = null;
};

const updateMutation = useUpdateGroupDocumentMutation(updateGroupUuidRef, {
  onSuccess: () => {
    updateError.value = null;
    closeUpdateModal();
  },
  onError: (err) => {
    updateError.value = err as Error;
  },
});

const handleUpdate = (event: FormSubmitEvent<UpdateFormState>) => {
  const file = groupFileToUpdate.value;
  if (!file || file.groupUuid !== props.groupUuid || !props.canManageDocument(file.creatorUuid)) {
    return;
  }

  updateError.value = null;

  const formData = new FormData();
  if (event.data.file instanceof File) formData.append('file', event.data.file);
  formData.append('tags', JSON.stringify(event.data.tags || []));
  if (event.data.issueDate) formData.append('issue_date', event.data.issueDate);
  if (event.data.expiryDate) formData.append('expiry_date', event.data.expiryDate);
  if (props.canManageRestricted) {
    formData.append('is_restricted', String(Boolean(event.data.isRestricted)));
  }

  updateMutation.mutate({ fileId: file.fileId, formData });
};

// -------------------------
// DELETE LOGIC
// -------------------------

const fileToDelete = computed(() => documentsStore.fileToDelete);
const deleteGroupUuidRef = computed(() => documentsStore.fileToDelete?.groupUuid);

const deleteMutation = useDeleteGroupFileMutation(deleteGroupUuidRef, {
  onSuccess: () => {
    deleteError.value = null;
    documentsStore.closeDeleteModal();
  },
  onError: (err) => {
    deleteError.value = err as Error;
  },
});

const confirmDelete = () => {
  const file = fileToDelete.value;
  if (!file || file.groupUuid !== props.groupUuid || !props.canManageDocument(file.creatorUuid)) {
    return;
  }

  deleteError.value = null;
  deleteMutation.mutate(file.fileId);
};
</script>
