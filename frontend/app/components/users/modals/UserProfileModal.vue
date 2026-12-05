<!-- frontend/app/components/users/modals/UserProfileModal.vue -->
<template>
  <BaseModal
    v-model:open="groupsStore.isUserProfileModalOpen"
    :dismissible="true"
    :ui-size="LAYOUT_CONFIG.modalSizeMd"
  >
    <template #body>
      <div :class="LAYOUT_CONFIG.modalScrollBody">
        <div :class="LAYOUT_CONFIG.modalFormGroup">
          <div :class="LAYOUT_CONFIG.profileDetailRow">
            <p :class="TYPOGRAPHY_CONFIG.profileLabel">{{ UI_TEXT.auth.emailLabel }}</p>
            <p :class="TYPOGRAPHY_CONFIG.profileValue">{{ userProfile?.email ?? '—' }}</p>
          </div>
          <div :class="LAYOUT_CONFIG.profileDetailRow">
            <p :class="TYPOGRAPHY_CONFIG.profileLabel">
              {{ UI_TEXT.groups.roleSelectionLabel }}
            </p>
            <p :class="[TYPOGRAPHY_CONFIG.profileValue, 'capitalize']">
              {{ getGroupRoleLabel(userProfile?.system_role, userProfile?.custom_role) }}
            </p>
          </div>
          <div :class="LAYOUT_CONFIG.profileDetailRow">
            <p :class="TYPOGRAPHY_CONFIG.profileLabel">{{ UI_TEXT.common.joined }}</p>
            <p :class="TYPOGRAPHY_CONFIG.profileValue">
              {{ userProfile?.joinedAt.slice(0, 10) ?? '—' }}
            </p>
          </div>

          <div :class="LAYOUT_CONFIG.profileDetailRow">
            <p :class="TYPOGRAPHY_CONFIG.profileLabel">
              {{ permissionsLabel }}
            </p>

            <p v-if="rolesQuery.isLoading.value" :class="TYPOGRAPHY_CONFIG.bodySmMuted">
              {{ UI_TEXT.common.loading }}
            </p>

            <div v-else-if="resolvedPermissions.length" class="flex flex-wrap gap-1.5 pt-1">
              <UBadge
                v-for="perm in resolvedPermissions"
                :key="perm.key"
                variant="subtle"
                color="primary"
              >
                {{ perm.label }}
              </UBadge>
            </div>

            <p v-else :class="TYPOGRAPHY_CONFIG.bodySmMuted">
              {{ noPermissionsLabel }}
            </p>
          </div>
        </div>
      </div>
    </template>

    <template #footer>
      <div :class="LAYOUT_CONFIG.rightButtonWrapper">
        <BaseButton
          :label="UI_TEXT.common.close"
          variant="actionCancelButton"
          @click="groupsStore.closeUserProfileModal()"
        />
      </div>
    </template>
  </BaseModal>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import { useRoute } from 'vue-router';
import { useGroupsStore } from '~/stores/groups.modals.store';
import { useGroupRolesQuery } from '~/queries/roles.query';
import * as permissionsConstants from '~/utils/constants/permissions.constants';
import { ROLES_UI_TEXT } from '~/utils/constants/roles.constants';

const props = defineProps<{
  groupUuid?: string;
}>();

const route = useRoute();
const groupsStore = useGroupsStore();

const userProfile = computed(() => groupsStore.selectedUserProfile);

const effectiveGroupUuid = computed(() => {
  if (props.groupUuid) return props.groupUuid;
  const storeGroupUuid = (groupsStore as { selectedGroupUuid?: string | null }).selectedGroupUuid;
  if (storeGroupUuid) return storeGroupUuid;
  if (typeof route.params.uuid === 'string' && route.params.uuid) return route.params.uuid;
  if (typeof route.query.groupId === 'string' && route.query.groupId) return route.query.groupId;
  return undefined;
});

const rolesQuery = useGroupRolesQuery(effectiveGroupUuid);

const formatPermissionLabel = (permissionKey: string): string => {
  const constants = permissionsConstants as {
    getPermissionDefinition?: (key: string) => { label?: string } | undefined;
    PERMISSION_DEFINITIONS?: Record<string, { label?: string }> | Array<{ key: string; label: string }>;
  };

  if (typeof constants.getPermissionDefinition === 'function') {
    const def = constants.getPermissionDefinition(permissionKey);
    if (def?.label) return def.label;
  }

  const defs = constants.PERMISSION_DEFINITIONS;
  if (Array.isArray(defs)) {
    const found = defs.find((d) => d.key === permissionKey);
    if (found?.label) return found.label;
  } else if (defs && typeof defs === 'object' && defs[permissionKey]?.label) {
    return defs[permissionKey].label!;
  }

  return permissionKey;
};

const resolvedPermissions = computed(() => {
  const profile = userProfile.value as
    | {
        system_role?: string | null;
        custom_role?:
          | {
              id?: string;
              uuid?: string;
              name?: string;
              permissions?: string[];
            }
          | string
          | null;
      }
    | null
    | undefined;

  if (!profile) return [];

  const roles = rolesQuery.data.value ?? [];
  let permissionKeys: string[] = [];

  if (profile.custom_role) {
    if (typeof profile.custom_role === 'object') {
      if (Array.isArray(profile.custom_role.permissions)) {
        permissionKeys = profile.custom_role.permissions;
      } else {
        const customId = profile.custom_role.id ?? profile.custom_role.uuid;
        const customName = profile.custom_role.name;
        const matched = roles.find(
          (r) =>
            (customId && r.id === customId) ||
            (!r.isSystem && customName && r.name === customName),
        );
        permissionKeys = matched?.permissions ?? [];
      }
    } else if (typeof profile.custom_role === 'string') {
      const matched = roles.find(
        (r) => r.id === profile.custom_role || (!r.isSystem && r.name === profile.custom_role),
      );
      permissionKeys = matched?.permissions ?? [];
    }
  } else if (profile.system_role) {
    const matched = roles.find(
      (r) =>
        r.isSystem && (r.systemRole === profile.system_role || r.id === profile.system_role),
    );
    permissionKeys = matched?.permissions ?? [];
  }

  return permissionKeys.map((key) => ({
    key,
    label: formatPermissionLabel(key),
  }));
});

const rolesUiText = ROLES_UI_TEXT as Record<string, unknown>;
const permissionsLabel =
  typeof rolesUiText.permissionsLabel === 'string'
    ? rolesUiText.permissionsLabel
    : 'Permissions';
const noPermissionsLabel =
  typeof rolesUiText.noPermissions === 'string'
    ? rolesUiText.noPermissions
    : 'No permissions assigned';

</script>
