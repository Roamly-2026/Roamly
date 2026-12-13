<!-- frontend/app/components/groups/modals/GroupRolesModals.vue -->
<template>
  <div>
    <!-- ROLES LIST & MANAGEMENT MODAL -->
    <UModal
      v-model:open="groupRolesStore.isRolesListModalOpen"
      :title="rolesListModalTitle"
      :close="{ variant: 'ghostDangerIconButton' }"
      :ui="{ content: LAYOUT_CONFIG.modalSizeMd }"
    >
      <template #body>
        <div :class="LAYOUT_CONFIG.modalForm">
          <!-- Search & Create Toolbar -->
          <div :class="LAYOUT_CONFIG.flexBetween">
            <div :class="LAYOUT_CONFIG.listCardInfo">
              <BaseSearchInput
                v-model="roleSearchQuery"
                :placeholder="UI_TEXT.roles.searchRolesPlaceholder"
              />
            </div>

            <BaseButton
              v-if="canManageRoles"
              icon="i-heroicons-plus"
              variant="smallPrimaryActionButton"
              :class="SPACING_TOKENS.ml.sm"
              @click="groupRolesStore.openCreateRoleModal()"
            >
              {{ UI_TEXT.roles.createRoleButton }}
            </BaseButton>
          </div>

          <!-- Loading / Error States -->
          <div v-if="isLoadingRoles" :class="TYPOGRAPHY_CONFIG.emptyStateText">
            {{ UI_TEXT.common.loading }}
          </div>
          <div v-else-if="rolesError" :class="TYPOGRAPHY_CONFIG.formStatusError">
            {{ UI_TEXT.errors.fetch }}
          </div>

          <!-- Roles List -->
          <div v-else :class="LAYOUT_CONFIG.listModalScroll">
            <div
              v-if="filteredSystemRoles.length === 0 && filteredCustomRoles.length === 0"
              :class="TYPOGRAPHY_CONFIG.emptyStateText"
            >
              {{ UI_TEXT.roles.noRolesSearchResult }}
            </div>

            <!-- SYSTEM ROLES -->
            <template v-if="filteredSystemRoles.length > 0">
              <p :class="TYPOGRAPHY_CONFIG.captionUppercase">
                {{ UI_TEXT.roles.systemRolesSectionTitle }}
              </p>

              <div
                v-for="role in filteredSystemRoles"
                :key="role.id"
                :class="[
                  LAYOUT_CONFIG.listCard,
                  `flex-col items-stretch! ${SPACING_TOKENS.gap.sm}`,
                ]"
              >
                <div :class="LAYOUT_CONFIG.flexBetween">
                  <div :class="LAYOUT_CONFIG.listCardInfo">
                    <div :class="CALENDAR_CONFIG.eventItemWrapper">
                      <UIcon
                        name="i-heroicons-lock-closed"
                        :class="TYPOGRAPHY_CONFIG.iconMutedSm"
                      />
                      <span :class="TYPOGRAPHY_CONFIG.cardTitleSm">{{ role.displayName }}</span>
                      <span :class="TYPOGRAPHY_CONFIG.badgeRole">
                        {{ UI_TEXT.roles.systemRoleBadge }}
                      </span>
                    </div>
                    <p :class="TYPOGRAPHY_CONFIG.captionMuted">
                      {{ UI_TEXT.roles.rolePermissionsCount(role.permissions.length) }} ·
                      {{ UI_TEXT.roles.systemRoleReadOnlyHint }}
                    </p>
                  </div>

                  <BaseButton
                    :icon="
                      expandedRoleIds.has(role.id)
                        ? 'i-heroicons-chevron-up'
                        : 'i-heroicons-chevron-down'
                    "
                    variant="ghostBrandIconButton"
                    :tooltip="
                      expandedRoleIds.has(role.id)
                        ? UI_TEXT.roles.collapsePermissionsTooltip
                        : UI_TEXT.roles.expandPermissionsTooltip
                    "
                    @click="toggleExpandRole(role.id)"
                  />
                </div>

                <div
                  v-if="expandedRoleIds.has(role.id)"
                  :class="[
                    BORDER_TOKENS.dividerTop,
                    SPACING_TOKENS.pt.sm,
                    `flex flex-wrap ${SPACING_TOKENS.gap.xs}`,
                  ]"
                >
                  <span
                    v-for="perm in role.permissions"
                    :key="perm"
                    :class="TYPOGRAPHY_CONFIG.badgeRole"
                  >
                    {{ getPermissionDefinition(perm)?.label ?? perm }}
                  </span>
                </div>
              </div>
            </template>

            <!-- CUSTOM ROLES -->
            <template v-if="filteredCustomRoles.length > 0 || customRoles.length === 0">
              <p :class="[TYPOGRAPHY_CONFIG.captionUppercase, SPACING_TOKENS.mt.sm]">
                {{ UI_TEXT.roles.customRolesSectionTitle }}
              </p>

              <div v-if="customRoles.length === 0" :class="TYPOGRAPHY_CONFIG.emptyStateText">
                {{ UI_TEXT.roles.noCustomRoles }}
              </div>

              <div
                v-for="role in filteredCustomRoles"
                :key="role.id"
                :class="[
                  LAYOUT_CONFIG.listCard,
                  `flex-col items-stretch! ${SPACING_TOKENS.gap.sm}`,
                ]"
              >
                <div :class="LAYOUT_CONFIG.flexBetween">
                  <div :class="LAYOUT_CONFIG.listCardInfo">
                    <div :class="CALENDAR_CONFIG.eventItemWrapper">
                      <UIcon
                        name="i-heroicons-shield-check"
                        :class="TYPOGRAPHY_CONFIG.iconBrandSm"
                      />
                      <span :class="TYPOGRAPHY_CONFIG.cardTitleSm">{{ role.name }}</span>
                      <span :class="TYPOGRAPHY_CONFIG.badgeRole">
                        {{ UI_TEXT.roles.customRoleBadge }}
                      </span>
                    </div>
                    <p :class="TYPOGRAPHY_CONFIG.captionMuted">
                      {{ UI_TEXT.roles.rolePermissionsCount(role.permissions.length) }}
                    </p>
                  </div>

                  <div :class="LAYOUT_CONFIG.headerTitleRow">
                    <BaseButton
                      :icon="
                        expandedRoleIds.has(role.id)
                          ? 'i-heroicons-chevron-up'
                          : 'i-heroicons-chevron-down'
                      "
                      variant="ghostBrandIconButton"
                      :tooltip="
                        expandedRoleIds.has(role.id)
                          ? UI_TEXT.roles.collapsePermissionsTooltip
                          : UI_TEXT.roles.expandPermissionsTooltip
                      "
                      @click="toggleExpandRole(role.id)"
                    />
                    <BaseButton
                      v-if="canManageRoles"
                      icon="i-heroicons-pencil"
                      variant="ghostBrandIconButton"
                      :tooltip="UI_TEXT.roles.editRoleTooltip"
                      @click="groupRolesStore.openEditRoleModal(role)"
                    />
                    <BaseButton
                      v-if="canManageRoles"
                      icon="i-heroicons-trash"
                      variant="ghostDangerIconButton"
                      :tooltip="UI_TEXT.roles.deleteRoleTooltip"
                      @click="groupRolesStore.openDeleteRoleModal(role)"
                    />
                  </div>
                </div>

                <div
                  v-if="expandedRoleIds.has(role.id) && role.permissions.length > 0"
                  :class="[
                    BORDER_TOKENS.dividerTop,
                    SPACING_TOKENS.pt.sm,
                    `flex flex-wrap ${SPACING_TOKENS.gap.xs}`,
                  ]"
                >
                  <span
                    v-for="perm in role.permissions"
                    :key="perm"
                    :class="TYPOGRAPHY_CONFIG.badgeRole"
                  >
                    {{ getPermissionDefinition(perm)?.label ?? perm }}
                  </span>
                </div>
              </div>
            </template>
          </div>
        </div>
      </template>

      <template #footer>
        <div :class="LAYOUT_CONFIG.flexBetween">
          <span />
          <BaseButton
            variant="smallHollowActionButton"
            @click="groupRolesStore.closeRolesListModal()"
          >
            {{ UI_TEXT.common.cancel }}
          </BaseButton>
        </div>
      </template>
    </UModal>

    <!-- CREATE / EDIT CUSTOM ROLE MODAL -->
    <FormModal
      v-model:open="groupRolesStore.isRoleFormModalOpen"
      :title="roleFormTitle"
      form-id="group-role-form"
      :cancel-text="UI_TEXT.common.cancel"
      :submit-text="roleFormSubmitText"
      :loading="isSavingRole"
      :disable-submit="!canManageRoles"
      :ui-size="LAYOUT_CONFIG.modalSizeLg"
      @cancel="groupRolesStore.closeRoleFormModal()"
      @submit="handleSaveRole"
    >
      <div :class="LAYOUT_CONFIG.modalScrollBody">
        <div>
          <BaseInput
            v-model="roleNameInput"
            :label="UI_TEXT.roles.roleNameLabel"
            :placeholder="UI_TEXT.roles.roleNamePlaceholder"
            variant="glass"
            :disabled="isSavingRole"
          />
          <p v-if="formValidationError" :class="TYPOGRAPHY_CONFIG.inputError">
            {{ formValidationError }}
          </p>
        </div>

        <RolePermissionSelector
          v-model="selectedPermissions"
          :allowed-permissions="effectivePermissions"
          :disabled="isSavingRole"
        />

        <p v-if="formApiError" :class="TYPOGRAPHY_CONFIG.modalErrorBox">
          {{ formApiError }}
        </p>
      </div>
    </FormModal>

    <!-- DELETE CUSTOM ROLE MODAL -->
    <ConfirmModal
      v-model:open="groupRolesStore.isDeleteRoleModalOpen"
      :title="UI_TEXT.roles.deleteRoleTitle"
      :error-text="deleteRoleErrorText"
      :cancel-text="UI_TEXT.common.cancel"
      :confirm-text="UI_TEXT.common.delete"
      :loading="isDeletingRole"
      :ui-size="LAYOUT_CONFIG.modalSizeSm"
      @cancel="groupRolesStore.closeDeleteRoleModal()"
      @confirm="confirmDeleteRole"
    >
      <template #body>
        <div :class="LAYOUT_CONFIG.modalForm">
          <p :class="TYPOGRAPHY_CONFIG.modalText">
            {{ UI_TEXT.roles.deleteRoleConfirmation }}
            <span
              v-if="groupRolesStore.selectedRoleToDelete"
              :class="TYPOGRAPHY_CONFIG.modalHighlight"
            >
              „{{ groupRolesStore.selectedRoleToDelete.name }}”
            </span>
          </p>
          <p :class="TYPOGRAPHY_CONFIG.modalErrorBox">
            {{ UI_TEXT.roles.deleteRoleWarning }}
          </p>
        </div>
      </template>
    </ConfirmModal>

    <!-- CHANGE MEMBER ROLE MODAL -->
    <ChangeMemberRoleModal />
  </div>
</template>

<script setup lang="ts">
import { computed, ref, watch } from 'vue';
import { useRoute } from 'vue-router';
import { useGroupPermission } from '~/composables/useGroupPermission';
import {
  useCreateGroupRoleMutation,
  useDeleteGroupRoleMutation,
  useUpdateGroupRoleMutation,
} from '~/queries/roles.mutation';
import { useGroupRolesQuery } from '~/queries/roles.query';
import { useGroupRolesStore } from '~/stores/groupRoles.modals.store';
import type { Permission } from '~/utils/constants/permissions.constants';
import { PERMISSION_VALUES, getPermissionDefinition } from '~/utils/constants/roles.constants';
import { getErrorMessage } from '~/utils/error.utils';
import { createRoleSchema, updateRoleSchema } from '~/utils/schemas/roles.schema';

const route = useRoute();
const groupRolesStore = useGroupRolesStore();

const groupUuid = computed(() => route.params.uuid as string | undefined);
const { canManageRoles, effectivePermissions } = useGroupPermission(groupUuid);

/* --- ROLES LIST QUERY & FILTERING --- */
const {
  data: rolesData,
  isLoading: isLoadingRoles,
  error: rolesError,
} = useGroupRolesQuery(groupUuid);

const roleSearchQuery = ref('');
const expandedRoleIds = ref<Set<string>>(new Set());

const toggleExpandRole = (roleId: string) => {
  const next = new Set(expandedRoleIds.value);
  if (next.has(roleId)) {
    next.delete(roleId);
  } else {
    next.add(roleId);
  }
  expandedRoleIds.value = next;
};

const systemRoles = computed(() => (rolesData.value ?? []).filter((role) => role.isSystem));
const customRoles = computed(() => (rolesData.value ?? []).filter((role) => !role.isSystem));

const matchesSearch = (
  roleName: string,
  displayName: string,
  permissions: Permission[],
): boolean => {
  const query = roleSearchQuery.value.toLowerCase().trim();
  if (!query) return true;

  if (roleName.toLowerCase().includes(query) || displayName.toLowerCase().includes(query)) {
    return true;
  }

  return permissions.some((perm) =>
    (getPermissionDefinition(perm)?.label ?? perm).toLowerCase().includes(query),
  );
};

const filteredSystemRoles = computed(() =>
  systemRoles.value.filter((role) => matchesSearch(role.name, role.displayName, role.permissions)),
);

const filteredCustomRoles = computed(() =>
  customRoles.value.filter((role) => matchesSearch(role.name, role.displayName, role.permissions)),
);

const rolesListModalTitle = computed(() =>
  canManageRoles.value ? UI_TEXT.roles.manageRolesTitle : UI_TEXT.roles.viewRolesTitle,
);

/* --- CREATE / EDIT FORM STATE & MUTATIONS --- */
const roleNameInput = ref('');
const selectedPermissions = ref<Permission[]>([]);
const formValidationError = ref('');

const createRoleMutation = useCreateGroupRoleMutation({
  onSuccess: () => {
    groupRolesStore.closeRoleFormModal();
  },
});

const updateRoleMutation = useUpdateGroupRoleMutation({
  onSuccess: () => {
    groupRolesStore.closeRoleFormModal();
  },
});

const isSavingRole = computed(
  () => createRoleMutation.isLoading.value || updateRoleMutation.isLoading.value,
);

const roleFormTitle = computed(() =>
  groupRolesStore.roleFormMode === 'create'
    ? UI_TEXT.roles.createRoleTitle
    : UI_TEXT.roles.editRoleTitle,
);

const roleFormSubmitText = computed(() =>
  groupRolesStore.roleFormMode === 'create' ? UI_TEXT.common.create : UI_TEXT.common.save,
);

const formApiError = computed(() => {
  const err = createRoleMutation.error.value || updateRoleMutation.error.value;
  return err ? getErrorMessage(err) : '';
});

watch(
  () => groupRolesStore.isRoleFormModalOpen,
  (isOpen) => {
    formValidationError.value = '';
    createRoleMutation.reset();
    updateRoleMutation.reset();

    if (!isOpen) {
      roleNameInput.value = '';
      selectedPermissions.value = [];
      return;
    }

    if (groupRolesStore.roleFormMode === 'edit' && groupRolesStore.selectedRoleToEdit) {
      roleNameInput.value = groupRolesStore.selectedRoleToEdit.name;
      const existing = new Set(groupRolesStore.selectedRoleToEdit.permissions);
      selectedPermissions.value = PERMISSION_VALUES.filter((perm) => existing.has(perm));
    } else {
      roleNameInput.value = '';
      selectedPermissions.value = [];
    }
  },
);

const handleSaveRole = () => {
  const currentGroupUuid = groupUuid.value;
  if (!currentGroupUuid || !canManageRoles.value) return;

  formValidationError.value = '';
  createRoleMutation.reset();
  updateRoleMutation.reset();

  if (groupRolesStore.roleFormMode === 'create') {
    const parsed = createRoleSchema.safeParse({
      name: roleNameInput.value,
      permissions: selectedPermissions.value,
    });

    if (!parsed.success) {
      formValidationError.value = parsed.error.issues[0]?.message ?? UI_TEXT.errors.invalidData;
      return;
    }

    createRoleMutation.mutate({
      groupUuid: currentGroupUuid,
      data: parsed.data,
    });
    return;
  }

  const targetRole = groupRolesStore.selectedRoleToEdit;
  if (!targetRole || targetRole.isSystem) return;

  const parsed = updateRoleSchema.safeParse({
    name: roleNameInput.value,
    permissions: selectedPermissions.value,
  });

  if (!parsed.success) {
    formValidationError.value = parsed.error.issues[0]?.message ?? UI_TEXT.errors.invalidData;
    return;
  }

  updateRoleMutation.mutate({
    groupUuid: currentGroupUuid,
    roleId: targetRole.id,
    data: parsed.data,
  });
};

/* --- DELETE ROLE MUTATION --- */
const deleteRoleMutation = useDeleteGroupRoleMutation({
  onSuccess: () => {
    groupRolesStore.closeDeleteRoleModal();
  },
});

const isDeletingRole = computed(() => deleteRoleMutation.isLoading.value);
const deleteRoleErrorText = computed(() =>
  deleteRoleMutation.error.value ? getErrorMessage(deleteRoleMutation.error.value) : '',
);

watch(
  () => groupRolesStore.isDeleteRoleModalOpen,
  (isOpen) => {
    if (!isOpen) {
      deleteRoleMutation.reset();
    }
  },
);

const confirmDeleteRole = () => {
  const currentGroupUuid = groupUuid.value;
  const targetRole = groupRolesStore.selectedRoleToDelete;
  if (!currentGroupUuid || !targetRole || targetRole.isSystem || !canManageRoles.value) return;

  deleteRoleMutation.reset();
  deleteRoleMutation.mutate({
    groupUuid: currentGroupUuid,
    roleId: targetRole.id,
  });
};

watch(groupUuid, () => {
  roleSearchQuery.value = '';
  expandedRoleIds.value = new Set();
  groupRolesStore.resetAllModals();
});
</script>
