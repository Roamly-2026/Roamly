<!-- frontend/app/components/groups/modals/ChangeMemberRoleModal.vue -->
<template>
  <FormModal
    v-model:open="groupRolesStore.isChangeMemberRoleModalOpen"
    :title="ROLES_UI_TEXT.changeMemberRoleTitle"
    form-id="change-member-role-form"
    :cancel-text="UI_TEXT.common.cancel"
    :submit-text="UI_TEXT.common.save"
    :loading="isSaving"
    :disable-submit="!canSubmit"
    :ui-size="LAYOUT_CONFIG.modalSizeSm"
    @cancel="groupRolesStore.closeChangeMemberRoleModal()"
    @submit="handleSubmit"
  >
    <div v-if="targetMember" :class="LAYOUT_CONFIG.modalForm">
      <!-- Target member info & current role -->
      <div
        :class="[
          GLASS_TOKENS.subtle,
          RADIUS_TOKENS.lg,
          BORDER_TOKENS.ringSubtle,
          SPACING_TOKENS.p.md,
          LAYOUT_CONFIG.flexBetween,
        ]"
      >
        <div :class="CALENDAR_CONFIG.eventItemWrapper">
          <UAvatar
            :src="targetMember.users.profile_image_url || undefined"
            :alt="targetMember.users.username"
            size="md"
            icon="i-heroicons-user"
            :class="CALENDAR_CONFIG.participantAvatar"
          />
          <div :class="LAYOUT_CONFIG.listCardInfo">
            <span :class="TYPOGRAPHY_CONFIG.cardTitleSm">
              {{ targetMember.users.username }}
            </span>
            <p :class="TYPOGRAPHY_CONFIG.captionMuted">
              {{ ROLES_UI_TEXT.currentRoleLabel }}:
              <span :class="TYPOGRAPHY_CONFIG.metaHighlightCap">
                {{ getGroupRoleLabel(targetMember.system_role, targetMember.custom_role) }}
              </span>
            </p>
          </div>
        </div>
      </div>

      <!-- Role select -->
      <div :class="LAYOUT_CONFIG.modalFormGroup">
        <label :class="TYPOGRAPHY_CONFIG.inputLabel">
          {{ ROLES_UI_TEXT.newRoleLabel }}
        </label>
        <USelect
          v-model="selectedRoleId"
          :items="roleOptions"
          value-key="value"
          label-key="label"
          :placeholder="ROLES_UI_TEXT.selectRolePlaceholder"
          :disabled="isSaving || isLoadingRoles"
          :popper="{ strategy: 'fixed', placement: 'bottom-start' }"
          :ui="{ content: Z_INDEX_TOKENS.modal }"
          class="w-full"
        />
      </div>

      <p v-if="apiError" :class="TYPOGRAPHY_CONFIG.modalErrorBox">
        {{ apiError }}
      </p>
    </div>
  </FormModal>
</template>

<script setup lang="ts">
import { computed, ref, watch } from 'vue';
import { useRoute } from 'vue-router';
import { useGroupPermission } from '~/composables/useGroupPermission';
import { useUpdateMemberRoleMutation } from '~/queries/roles.mutation';
import { useGroupRolesQuery } from '~/queries/roles.query';
import { useGroupRolesStore } from '~/stores/groupRoles.modals.store';
import { SYSTEM_ROLES } from '~/utils/constants/permissions.constants';
import {
  ROLES_UI_TEXT,
  buildMemberRoleOptions,
  getMemberCurrentRoleValue,
} from '~/utils/constants/roles.constants';
import { getErrorMessage } from '~/utils/error.utils';
import { getGroupRoleLabel } from '~/utils/groups.utils';

const route = useRoute();
const groupRolesStore = useGroupRolesStore();

const groupUuid = computed(() => route.params.uuid as string | undefined);
const { systemRole, canEditMemberRole } = useGroupPermission(groupUuid);
const { data: rolesData, isLoading: isLoadingRoles } = useGroupRolesQuery(groupUuid);

const targetMember = computed(() => groupRolesStore.selectedMemberToEditRole);
const selectedRoleId = ref('');

const initialRoleId = computed(() =>
  targetMember.value ? getMemberCurrentRoleValue(targetMember.value) : '',
);

const roleOptions = computed(() =>
  buildMemberRoleOptions(rolesData.value ?? [], systemRole.value),
);

const updateMemberRoleMutation = useUpdateMemberRoleMutation({
  onSuccess: () => {
    groupRolesStore.closeChangeMemberRoleModal();
  },
});

const isSaving = computed(() => updateMemberRoleMutation.isLoading.value);
const apiError = computed(() =>
  updateMemberRoleMutation.error.value ? getErrorMessage(updateMemberRoleMutation.error.value) : '',
);

const canSubmit = computed(() => {
  if (!targetMember.value || !groupUuid.value) return false;
  if (!canEditMemberRole(targetMember.value)) return false;
  if (!selectedRoleId.value || selectedRoleId.value === initialRoleId.value) return false;
  return true;
});

watch(
  () => groupRolesStore.isChangeMemberRoleModalOpen,
  (isOpen) => {
    updateMemberRoleMutation.reset();
    if (isOpen && targetMember.value) {
      selectedRoleId.value = getMemberCurrentRoleValue(targetMember.value);
    } else {
      selectedRoleId.value = '';
    }
  },
);

const handleSubmit = () => {
  if (!canSubmit.value || !groupUuid.value || !targetMember.value) return;

  const isSystemAssignment =
    selectedRoleId.value === SYSTEM_ROLES.ADMIN || selectedRoleId.value === SYSTEM_ROLES.MEMBER;

  updateMemberRoleMutation.reset();
  updateMemberRoleMutation.mutate({
    groupUuid: groupUuid.value,
    userUuid: targetMember.value.users.uuid,
    data: isSystemAssignment
      ? { systemRole: selectedRoleId.value as 'ADMIN' | 'MEMBER' }
      : { systemRole: SYSTEM_ROLES.CUSTOM, customRoleUuid: selectedRoleId.value },
  });
};
</script>