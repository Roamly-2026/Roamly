// frontend/app/composables/useGroupPermission.ts
import { computed, type Ref } from 'vue';
import { useAuth } from '~/composables/useAuth';
import { useMyGroupPermissionsQuery } from '~/queries/groups.query';
import { useCurrentUserQuery } from '~/queries/user.query';
import {
  PERMISSIONS,
  SYSTEM_ROLES,
  type Permission,
} from '~/utils/constants/permissions.constants';

export const useGroupPermission = (groupUuid: Ref<string | undefined>) => {
  const { isAuthenticated } = useAuth();
  const currentUser = useCurrentUserQuery();

  // data is kept during background refetches, the previous session's cache is purged on login
  const currentUserUuid = computed(() =>
    isAuthenticated.value ? currentUser.data.value?.uuid : undefined,
  );

  const query = useMyGroupPermissionsQuery(groupUuid, currentUserUuid);

  // an error (e.g. the user was removed from the group) drops the previous permissions
  const permissions = computed(() =>
    currentUserUuid.value && query.status.value === 'success' ? query.data.value : undefined,
  );

  const isLoadingPermissions = computed(() => query.isLoading.value);
  const systemRole = computed(() => permissions.value?.systemRole);
  const customRole = computed(() => permissions.value?.customRole ?? null);
  const customPermissions = computed(
    () => permissions.value?.customPermissions ?? { allow: [], deny: [] },
  );
  const effectivePermissions = computed<Permission[]>(
    () => permissions.value?.effectivePermissions ?? [],
  );

  const isOwner = computed(() => systemRole.value === SYSTEM_ROLES.OWNER);
  const isAdmin = computed(() => systemRole.value === SYSTEM_ROLES.ADMIN);
  const isOwnerOrAdmin = computed(
    () => systemRole.value === SYSTEM_ROLES.OWNER || systemRole.value === SYSTEM_ROLES.ADMIN,
  );

  const hasPermission = (permission: Permission): boolean =>
    effectivePermissions.value.includes(permission);

  const hasAnyPermission = (requiredPermissions: readonly Permission[]): boolean =>
    requiredPermissions.some((permission) => hasPermission(permission));

  const hasAllPermissions = (requiredPermissions: readonly Permission[]): boolean =>
    requiredPermissions.every((permission) => hasPermission(permission));

  const canGrantPermission = (permission: Permission): boolean => hasPermission(permission);

  const canManageGroup = computed(() => hasPermission(PERMISSIONS.GROUP_MANAGE));
  const canManageRoles = computed(() => hasPermission(PERMISSIONS.GROUP_MANAGE_ROLES));
  const canManageMembers = computed(() => hasPermission(PERMISSIONS.MEMBERS_MANAGE));

  const canReadEvents = computed(() => hasPermission(PERMISSIONS.EVENTS_READ));
  const canContributeEvents = computed(() => hasPermission(PERMISSIONS.EVENTS_CONTRIBUTE));
  const canManageEvents = computed(() => hasPermission(PERMISSIONS.EVENTS_MANAGE));

  const canReadDocuments = computed(() => hasPermission(PERMISSIONS.DOCUMENTS_READ));
  const canContributeDocuments = computed(() => hasPermission(PERMISSIONS.DOCUMENTS_CONTRIBUTE));
  const canManageDocuments = computed(() => hasPermission(PERMISSIONS.DOCUMENTS_MANAGE));
  const canReadRestrictedDocuments = computed(() =>
    hasPermission(PERMISSIONS.DOCUMENTS_READ_RESTRICTED),
  );

  const canReadMedia = computed(() => hasPermission(PERMISSIONS.MEDIA_READ));
  const canContributeMedia = computed(() => hasPermission(PERMISSIONS.MEDIA_CONTRIBUTE));
  const canManageMedia = computed(() => hasPermission(PERMISSIONS.MEDIA_MANAGE));

  const canReadRestrictedPersonalDocuments = computed(() =>
    hasPermission(PERMISSIONS.PERSONAL_DOCUMENTS_READ_RESTRICTED),
  );

  const canEditMemberRole = (
    targetProfile: Pick<GroupProfileDto, 'system_role' | 'users'>,
  ): boolean => canChangeMemberRole(targetProfile, systemRole.value, currentUserUuid.value);

  return {
    currentUserUuid,
    systemRole,
    customRole,
    customPermissions,
    effectivePermissions,
    isLoadingPermissions,
    isOwner,
    isAdmin,
    isOwnerOrAdmin,
    hasPermission,
    hasAnyPermission,
    hasAllPermissions,
    canGrantPermission,
    canManageGroup,
    canManageRoles,
    canManageMembers,
    canReadEvents,
    canContributeEvents,
    canManageEvents,
    canReadDocuments,
    canContributeDocuments,
    canManageDocuments,
    canReadRestrictedDocuments,
    canReadMedia,
    canContributeMedia,
    canManageMedia,
    canReadRestrictedPersonalDocuments,
    canEditMemberRole,
  };
};
