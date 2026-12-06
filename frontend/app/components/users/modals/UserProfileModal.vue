<!-- frontend/app/components/users/modals/UserProfileModal.vue -->
<template>
  <BaseModal
    v-model:open="groupsStore.isUserProfileModalOpen"
    :dismissible="true"
    :ui-size="LAYOUT_CONFIG.modalSizeMd"
  >
    <template #header>
      <div v-if="userProfile" :class="CALENDAR_CONFIG.eventItemWrapper">
        <UAvatar
          :src="userProfile.profile_image_url || undefined"
          :alt="userProfile.username"
          size="md"
          icon="i-heroicons-user"
        />

        <div :class="`flex flex-wrap items-center ${SPACING_TOKENS.gap.xs}`">
          <h3 :class="TYPOGRAPHY_CONFIG.cardTitle">
            {{ userProfile.username }}
          </h3>

          <RoleBadge
            v-if="userProfile.system_role"
            :system-role="userProfile.system_role"
            :custom-role="userProfile.custom_role"
            :effective-permissions="resolvedPermissions"
            :show-tooltip="false"
          />
        </div>
      </div>
    </template>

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
            <div v-if="userProfile?.system_role">
              <RoleBadge
                v-if="userProfile.system_role"
                :system-role="userProfile.system_role"
                :custom-role="userProfile.custom_role"
                :effective-permissions="resolvedPermissions"
                :show-tooltip="false"
              />
            </div>
            <p v-else :class="TYPOGRAPHY_CONFIG.profileValue">—</p>
          </div>

          <div :class="LAYOUT_CONFIG.profileDetailRow">
            <p :class="TYPOGRAPHY_CONFIG.profileLabel">{{ UI_TEXT.common.joined }}</p>
            <p :class="TYPOGRAPHY_CONFIG.profileValue">
              {{ userProfile?.joinedAt ? userProfile.joinedAt.slice(0, 10) : '—' }}
            </p>
          </div>

          <div :class="LAYOUT_CONFIG.profileDetailRow">
            <p :class="TYPOGRAPHY_CONFIG.profileLabel">
              {{ permissionsLabel }}
            </p>

            <p
              v-if="!userProfile?.effective_permissions && rolesQuery.isLoading.value"
              :class="TYPOGRAPHY_CONFIG.bodySmMuted"
            >
              {{ UI_TEXT.common.loading }}
            </p>

            <div
              v-else-if="resolvedPermissions.length"
              :class="`flex flex-wrap ${SPACING_TOKENS.gap.xs} pt-1`"
            >
              <PermissionBadge
                v-for="perm in resolvedPermissions"
                :key="perm"
                :permission="perm"
              />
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
import RoleBadge from '~/components/groups/RoleBadge.vue';
import PermissionBadge, {
  HIGHLIGHTED_PERMISSIONS,
} from '~/components/groups/PermissionBadge.vue';
import { useGroupsStore } from '~/stores/groups.modals.store';
import { useGroupRolesQuery } from '~/queries/roles.query';
import { SYSTEM_ROLES, type Permission } from '~/utils/constants/permissions.constants';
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

const resolvedPermissions = computed<Permission[]>(() => {
  const profile = userProfile.value;
  if (!profile) return [];

  if (Array.isArray(profile.effective_permissions)) {
    return profile.effective_permissions;
  }

  const roles = rolesQuery.data.value ?? [];

  if (profile.custom_role) {
    if (Array.isArray(profile.custom_role.permissions)) {
      return profile.custom_role.permissions;
    }

    const customUuid = profile.custom_role.uuid;
    const customName = profile.custom_role.name;
    const matched = roles.find(
      (r) =>
        (customUuid && r.id === customUuid) ||
        (!r.isSystem && customName && r.name === customName),
    );
    return matched?.permissions ?? [];
  }

  if (profile.system_role) {
    const matched = roles.find(
      (r) =>
        r.isSystem && (r.systemRole === profile.system_role || r.id === profile.system_role),
    );
    return matched?.permissions ?? [];
  }

  return [];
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
