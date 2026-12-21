<!-- frontend/app/components/groups/modals/GroupRequirementsModal.vue -->
<template>
  <BaseModal
    :open="groupsStore.isRequirementsModalOpen"
    :title="UI_TEXT.requirements.title"
    :ui-size="LAYOUT_CONFIG.modalSizeMd"
    :dismissible="mode === 'view'"
    @update:open="(val: boolean) => !val && close()"
  >
    <template #body>
      <div v-if="isPending" :class="TYPOGRAPHY_CONFIG.emptyStateText">
        {{ UI_TEXT.common.loading }}
      </div>
      <div v-else-if="error" :class="TYPOGRAPHY_CONFIG.formStatusError">
        {{ UI_TEXT.errors.fetch }}
      </div>

      <!-- VIEW MODE -->
      <div v-else-if="mode === 'view' && requirements" :class="LAYOUT_CONFIG.modalScrollBody">
        <p v-if="needsAcceptance" :class="TYPOGRAPHY_CONFIG.modalText">
          {{ UI_TEXT.terms.changedDescription }}
        </p>
        <p v-if="isEmpty" :class="TYPOGRAPHY_CONFIG.emptyStateText">
          {{ UI_TEXT.requirements.empty }}
        </p>

        <template v-else>
          <div v-if="requirements.rulesText">
            <p :class="TYPOGRAPHY_CONFIG.captionUppercase">
              {{ UI_TEXT.requirements.rulesLabel }}
            </p>
            <p :class="[TYPOGRAPHY_CONFIG.modalText, 'whitespace-pre-wrap break-words']">
              {{ requirements.rulesText }}
            </p>
          </div>

          <div>
            <p :class="TYPOGRAPHY_CONFIG.captionUppercase">
              {{ UI_TEXT.requirements.requiredDocumentsLabel }}
            </p>
            <div
              v-if="requirements.requiredDocumentTypes.length > 0"
              :class="[LAYOUT_CONFIG.profilePermissionsList, SPACING_TOKENS.mt.xs]"
            >
              <span
                v-for="type in requirements.requiredDocumentTypes"
                :key="type"
                :class="[
                  'inline-flex items-center',
                  RADIUS_TOKENS.full,
                  SPACING_TOKENS.px.sm,
                  SPACING_TOKENS.py['2xs'],
                  TEXT_SIZES.xs,
                  FONT_WEIGHTS.medium,
                  COLOR_TOKENS.surface.brandTintSubtle,
                  COLOR_TOKENS.text.brand,
                  BORDER_TOKENS.brandSubtle,
                ]"
              >
                {{ getDocumentTypeLabel(type) }}
              </span>
            </div>
            <p v-else :class="TYPOGRAPHY_CONFIG.modalText">
              {{ UI_TEXT.requirements.noRequiredDocuments }}
            </p>
          </div>
        </template>

        <p v-if="!requirements.appliesToMe" :class="TYPOGRAPHY_CONFIG.captionUppercase">
          {{ UI_TEXT.requirements.ownerExempt }}
        </p>
        <p :class="TYPOGRAPHY_CONFIG.captionUppercase">
          {{ UI_TEXT.requirements.version }}: {{ requirements.rulesVersion }}
        </p>
      </div>

      <!-- EDIT MODE -->
      <form
        v-else-if="mode === 'edit'"
        id="group-requirements-form"
        :class="LAYOUT_CONFIG.modalForm"
        @submit.prevent="handleSave"
      >
        <UFormField :label="UI_TEXT.requirements.rulesLabel">
          <UTextarea
            v-model="formRulesText"
            :rows="8"
            :maxlength="RULES_TEXT_MAX_LENGTH"
            :placeholder="UI_TEXT.requirements.rulesPlaceholder"
            variant="glass"
            :ui="{ base: 'h-auto' }"
          />
        </UFormField>

        <UFormField :label="UI_TEXT.requirements.requiredDocumentsLabel">
          <div :class="`flex flex-col ${SPACING_TOKENS.gap.sm}`">
            <UCheckbox
              v-for="option in PRIVATE_DOCUMENT_TYPES"
              :key="option.value"
              :model-value="formDocumentTypes.includes(option.value as PrivateDocumentType)"
              :label="option.label"
              variant="glass"
              @update:model-value="
                (checked: boolean | 'indeterminate') =>
                  toggleDocumentType(option.value as PrivateDocumentType, checked === true)
              "
            />
          </div>
        </UFormField>

        <p v-if="saveErrorText" :class="TYPOGRAPHY_CONFIG.inputError">{{ saveErrorText }}</p>
      </form>
    </template>

    <template #footer>
      <div :class="LAYOUT_CONFIG.modalActions">
        <template v-if="mode === 'view'">
          <BaseButton
            :label="UI_TEXT.common.close"
            variant="actionCancelButton"
            :class="TYPOGRAPHY_CONFIG.modalActionBtnCancel"
            @click="close"
          />
          <BaseButton
            v-if="canManageGroup && requirements"
            :label="UI_TEXT.common.edit"
            :class="TYPOGRAPHY_CONFIG.modalActionBtnOk"
            @click="startEdit"
          />
          <BaseButton
            v-if="needsAcceptance"
            :label="UI_TEXT.terms.accept"
            :class="TYPOGRAPHY_CONFIG.modalActionBtnOk"
            :loading="isAccepting"
            @click="handleAccept"
          />
        </template>
        <template v-else>
          <BaseButton
            :label="UI_TEXT.common.cancel"
            variant="actionCancelButton"
            :class="TYPOGRAPHY_CONFIG.modalActionBtnCancel"
            :disabled="isSaving"
            @click="mode = 'view'"
          />
          <BaseButton
            type="submit"
            form="group-requirements-form"
            :label="UI_TEXT.common.save"
            :class="TYPOGRAPHY_CONFIG.modalActionBtnOk"
            :loading="isSaving"
          />
        </template>
      </div>
    </template>
  </BaseModal>
</template>

<script setup lang="ts">
import { useGroupRequirementsQuery, useGroupTermsQuery } from '~/queries/groups.query';
import {
  useAcceptGroupTermsMutation,
  useUpdateGroupRequirementsMutation,
} from '~/queries/groups.mutation';

const RULES_TEXT_MAX_LENGTH = 5000;

/* --- COMPOSABLES --- */
const groupsStore = useGroupsStore();
const groupUuid = computed(() => groupsStore.requirementsGroupUuid);
const permissionGroupUuid = computed(() => groupUuid.value ?? undefined);
const { canManageGroup } = useGroupPermission(permissionGroupUuid);

/* --- STATE --- */
const mode = ref<'view' | 'edit'>('view');
const formRulesText = ref('');
const formDocumentTypes = ref<PrivateDocumentType[]>([]);

/* --- API --- */
const { data: requirements, isPending, error } = useGroupRequirementsQuery(groupUuid);

const updateMutation = useUpdateGroupRequirementsMutation(groupUuid, {
  onSuccess: () => {
    mode.value = 'view';
  },
});

const { data: terms } = useGroupTermsQuery(groupUuid);
const acceptMutation = useAcceptGroupTermsMutation(groupUuid, {
  onSuccess: () => groupsStore.closeRequirementsModal(),
});

/* --- COMPUTED --- */
const isSaving = computed(() => updateMutation.isLoading.value);
const saveErrorText = computed(() =>
  updateMutation.error.value ? getErrorMessage(updateMutation.error.value) : '',
);
const isEmpty = computed(
  () =>
    !requirements.value?.rulesText && (requirements.value?.requiredDocumentTypes.length ?? 0) === 0,
);

// only offered for the version on screen, so nobody accepts rules they have not seen
const needsAcceptance = computed(
  () =>
    !!terms.value &&
    !terms.value.hasAcceptedLatest &&
    terms.value.rulesVersion === requirements.value?.rulesVersion,
);
const isAccepting = computed(() => acceptMutation.isLoading.value);

/* --- HANDLERS --- */
const getDocumentTypeLabel = (type: PrivateDocumentType) =>
  PRIVATE_DOCUMENT_TYPES.find((option) => option.value === type)?.label ?? type;

const toggleDocumentType = (type: PrivateDocumentType, checked: boolean) => {
  formDocumentTypes.value = checked
    ? [...formDocumentTypes.value, type]
    : formDocumentTypes.value.filter((item) => item !== type);
};

const startEdit = () => {
  if (!requirements.value) return;
  formRulesText.value = requirements.value.rulesText;
  formDocumentTypes.value = [...requirements.value.requiredDocumentTypes];
  updateMutation.reset();
  mode.value = 'edit';
};

const handleSave = () => {
  updateMutation.mutate({
    rulesText: formRulesText.value,
    requiredDocumentTypes: formDocumentTypes.value,
  });
};

const handleAccept = () => {
  if (requirements.value) acceptMutation.mutate(requirements.value.rulesVersion);
};

const close = () => {
  if (isSaving.value || isAccepting.value) return;
  groupsStore.closeRequirementsModal();
};

// every opening starts in view mode
watch(
  () => groupsStore.isRequirementsModalOpen,
  (isOpen) => {
    if (isOpen) mode.value = 'view';
  },
);
</script>
