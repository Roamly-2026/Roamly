<!-- frontend/app/components/documents/modals/PrivateDocumentsSharingModals.vue -->
<template>
  <div>
    <!-- SHARE DOCUMENT MODAL -->
    <BaseModal
      v-model:open="documentsStore.isPrivateShareModalOpen"
      :title="UI_TEXT.documents.share"
      :ui-size="'sm:max-w-xl w-full'"
    >
      <template #body>
        <div :class="[LAYOUT_CONFIG.listModalScroll, 'w-full max-h-[65vh]']">
          <div
            v-for="group in unsharedGroups"
            :key="group.uuid"
            :class="[LAYOUT_CONFIG.listCard, 'w-full py-4 px-4']"
          >
            <div class="flex flex-col gap-3 w-full">
              <div :class="[LAYOUT_CONFIG.actionGroup, 'w-full min-w-0']">
                <UAvatar
                  :alt="group.name"
                  icon="i-heroicons-user-group"
                  size="xl"
                  :class="[LAYOUT_CONFIG.listCardAvatar, 'shrink-0']"
                />

                <div :class="[LAYOUT_CONFIG.listCardInfo, 'min-w-0 flex-1']">
                  <div :class="LAYOUT_CONFIG.headerTitleRow">
                    <UTooltip
                      :text="group.name"
                      :disabled="group.name.length <= GROUP_NAME_CHAR_LIMIT"
                      :ui="{ content: Z_INDEX_TOKENS.modal }"
                    >
                      <h4 :class="[TYPOGRAPHY_CONFIG.listCardName, 'truncate']">
                        {{ truncateGroupName(group.name) }}
                      </h4>
                    </UTooltip>
                  </div>
                  <div :class="LAYOUT_CONFIG.headerTitleRow">
                    <UIcon name="i-heroicons-user-solid" :class="TYPOGRAPHY_CONFIG.iconBrandMd" />
                    <h4 :class="CALENDAR_CONFIG.metaValue">{{ group.current_size }}</h4>
                  </div>
                </div>
              </div>

              <div class="flex flex-col gap-2 pt-3 border-t border-dark-text/10 w-full">
                <USelect
                  :model-value="getSelectedAudience(group.uuid)"
                  :items="audienceOptions"
                  label-key="label"
                  value-key="value"
                  size="sm"
                  class="w-full"
                  :popper="{ strategy: 'fixed', placement: 'bottom-end' }"
                  :ui="{ content: Z_INDEX_TOKENS.modal }"
                  @update:model-value="
                    (val) => setSelectedAudience(group.uuid, val as DocumentAudience)
                  "
                />
                <BaseButton
                  icon="i-heroicons-share"
                  :label="UI_TEXT.documents.shareWithGroup"
                  variant="actionOkButton"
                  block
                  class="w-full justify-center"
                  :loading="shareMutation.isLoading.value && sharingGroupUuid === group.uuid"
                  @click="handleShareDocument(group.uuid)"
                />
              </div>
            </div>
          </div>
          <div v-if="!unsharedGroups?.length" :class="TYPOGRAPHY_CONFIG.emptyStateText">
            {{ ' ' + UI_TEXT.documents.noAvailableGroups + ' ' }}
          </div>
        </div>
      </template>
      <template #footer>
        <div :class="LAYOUT_CONFIG.rightButtonWrapper">
          <BaseButton
            :label="UI_TEXT.common.close"
            :class="TYPOGRAPHY_CONFIG.modalActionBtnCancel"
            @click="documentsStore.closePrivateShareModal()"
          />
        </div>
      </template>
    </BaseModal>

    <!-- VIEW ACCESS MODAL -->
    <BaseModal
      v-model:open="documentsStore.isPrivateAccessModalOpen"
      :title="UI_TEXT.documents.access"
      :ui-size="'sm:max-w-xl w-full'"
    >
      <template #body>
        <div :class="[LAYOUT_CONFIG.listModalScroll, 'w-full max-h-[65vh]']">
          <div
            v-for="share in sharedGroups"
            :key="share.groups.name"
            :class="[LAYOUT_CONFIG.listCard, 'w-full py-4 px-4']"
          >
            <div class="flex flex-col gap-3 w-full">
              <div :class="[LAYOUT_CONFIG.actionGroup, 'w-full min-w-0']">
                <UAvatar
                  :alt="share.groups.name"
                  icon="i-heroicons-user-group"
                  size="xl"
                  :class="[LAYOUT_CONFIG.listCardAvatar, 'shrink-0']"
                />

                <div :class="[LAYOUT_CONFIG.listCardInfo, 'min-w-0 flex-1']">
                  <div :class="LAYOUT_CONFIG.headerTitleRow">
                    <UTooltip
                      :text="share.groups.name"
                      :disabled="share.groups.name.length <= GROUP_NAME_CHAR_LIMIT"
                      :ui="{ content: Z_INDEX_TOKENS.modal }"
                    >
                      <h4 :class="[TYPOGRAPHY_CONFIG.listCardName, 'truncate']">
                        {{ truncateGroupName(share.groups.name) }}
                      </h4>
                    </UTooltip>
                  </div>
                  <p :class="TYPOGRAPHY_CONFIG.bodySmMutedTruncate">
                    {{ ' ' + UI_TEXT.documents.sharedAt + ' '
                    }}{{ new Date(share.shared_at).toLocaleDateString() }}
                  </p>
                </div>
              </div>

              <div class="flex flex-col gap-2 pt-3 border-t border-dark-text/10 w-full">
                <USelect
                  :model-value="getShareAudience(share)"
                  :items="audienceOptions"
                  label-key="label"
                  value-key="value"
                  size="sm"
                  class="w-full"
                  :disabled="
                    updateSharingMutation.isLoading.value &&
                    updatingGroupUuid === resolveShareGroupUuid(share)
                  "
                  :popper="{ strategy: 'fixed', placement: 'bottom-end' }"
                  :ui="{ content: Z_INDEX_TOKENS.modal }"
                  @update:model-value="
                    (val) => handleUpdateAudience(share, val as DocumentAudience)
                  "
                />
                <BaseButton
                  icon="i-heroicons-x-mark"
                  :label="UI_TEXT.documents.revokeAccess"
                  variant="glassButton"
                  block
                  class="w-full justify-center text-status-error"
                  :loading="revokeMutation.isLoading.value"
                  @click="handleRevokeAccess(share)"
                />
              </div>
            </div>
          </div>
          <div v-if="!sharedGroups?.length" :class="TYPOGRAPHY_CONFIG.emptyStateText">
            {{ ' ' + UI_TEXT.documents.notShared + ' ' }}
          </div>
        </div>
      </template>
      <template #footer>
        <div :class="LAYOUT_CONFIG.rightButtonWrapper">
          <BaseButton
            :label="UI_TEXT.common.close"
            variant="actionOkButton"
            :class="TYPOGRAPHY_CONFIG.modalActionBtnCancel"
            @click="documentsStore.closePrivateAccessModal()"
          />
        </div>
      </template>
    </BaseModal>
  </div>
</template>

<script setup lang="ts">
import { useToast } from '#imports';
import { computed, ref, watch } from 'vue';
import { useDocumentsStore } from '~/stores/documents.modals.store';
import {
  useShareDocumentMutation,
  useUpdateSharingMutation,
  useDeleteSharingMutation,
} from '~/queries/files.mutation';
import type { FileShareDto } from '~/types/files.type';
import type { GroupOutDto } from '~/types/groups.type';
import type { DocumentAudience } from '~/utils/schemas/files.schema';

const props = defineProps<{
  sharedGroups?: FileShareDto[];
  unsharedGroups?: GroupOutDto[];
  allGroups?: GroupOutDto[];
}>();

const GROUP_NAME_CHAR_LIMIT = 32;

const truncateGroupName = (name: string): string => {
  if (name.length <= GROUP_NAME_CHAR_LIMIT) return name;
  return `${name.slice(0, GROUP_NAME_CHAR_LIMIT)}...`;
};

const documentsStore = useDocumentsStore();
const toast = useToast();

const privateFileToShare = computed(() => documentsStore.privateFileToShare);
const privateFileToViewAccess = computed(() => documentsStore.privateFileToViewAccess);

const docText = UI_TEXT.documents as Record<string, string>;
const audienceOptions: { label: string; value: DocumentAudience }[] = [
  {
    label: docText.audienceReviewers ?? 'Document reviewers',
    value: 'DOCUMENT_REVIEWERS',
  },
  {
    label: docText.audienceMembers ?? 'All group members',
    value: 'GROUP_MEMBERS',
  },
];

const selectedAudiences = ref<Record<string, DocumentAudience>>({});
const sharingGroupUuid = ref<string | null>(null);
const updatingGroupUuid = ref<string | null>(null);

watch(
  () => documentsStore.isPrivateShareModalOpen,
  (isOpen) => {
    if (!isOpen) {
      selectedAudiences.value = {};
      sharingGroupUuid.value = null;
    }
  },
);

const getSelectedAudience = (groupUuid: string): DocumentAudience =>
  selectedAudiences.value[groupUuid] ?? 'DOCUMENT_REVIEWERS';

const setSelectedAudience = (groupUuid: string, audience: DocumentAudience) => {
  selectedAudiences.value[groupUuid] = audience;
};

const getShareAudience = (share: FileShareDto): DocumentAudience =>
  (share as FileShareDto & { audience?: DocumentAudience }).audience ?? 'DOCUMENT_REVIEWERS';

const resolveShareGroupUuid = (share: FileShareDto): string | undefined => {
  const extended = share as FileShareDto & {
    group_uuid?: string;
    groupUuid?: string;
    groups: { uuid?: string; name: string };
  };
  return (
    extended.group_uuid ??
    extended.groupUuid ??
    extended.groups.uuid ??
    props.allGroups?.find((g) => g.name === share.groups.name)?.uuid
  );
};

const shareMutation = useShareDocumentMutation({
  onSuccess: () => {
    sharingGroupUuid.value = null;
  },
  onError: () => {
    sharingGroupUuid.value = null;
  },
});

const handleShareDocument = (groupUuid: string) => {
  if (!privateFileToShare.value) return;

  sharingGroupUuid.value = groupUuid;
  shareMutation.mutate({
    fileId: privateFileToShare.value.fileId,
    groupUuid,
    audience: getSelectedAudience(groupUuid),
  });
};

const updateSharingMutation = useUpdateSharingMutation({
  onSuccess: () => {
    updatingGroupUuid.value = null;
  },
  onError: () => {
    updatingGroupUuid.value = null;
  },
});

const handleUpdateAudience = (share: FileShareDto, audience: DocumentAudience) => {
  if (!privateFileToViewAccess.value || !audience) return;
  if (audience === getShareAudience(share)) return;

  const groupUuid = resolveShareGroupUuid(share);
  if (!groupUuid) {
    toast.add({
      title: UI_TEXT.common.error,
      description: UI_TEXT.errors.groupUuidNotFound,
      class: 'toast-error',
    });
    return;
  }

  updatingGroupUuid.value = groupUuid;
  updateSharingMutation.mutate({
    fileId: privateFileToViewAccess.value.fileId,
    groupUuid,
    audience,
  });
};

const revokeMutation = useDeleteSharingMutation();

const handleRevokeAccess = (share: FileShareDto) => {
  if (!privateFileToViewAccess.value) return;

  const groupUuid = resolveShareGroupUuid(share);

  // Local guard before triggering the mutation: requires a client-side toast
  if (!groupUuid) {
    toast.add({
      title: UI_TEXT.common.error,
      description: UI_TEXT.errors.groupUuidNotFound,
      class: 'toast-error',
    });
    return;
  }

  revokeMutation.mutate({
    fileId: privateFileToViewAccess.value.fileId,
    groupUuid,
  });
};
</script>
