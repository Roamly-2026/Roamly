// frontend/app/utils/constants/roles.constants.ts
import {
  PERMISSIONS,
  SYSTEM_ROLES,
  type Permission,
  type SystemRole,
} from '~/utils/constants/permissions.constants';
import type {
  PermissionCategoryGroup,
  PermissionCategoryId,
  PermissionDefinition,
  GroupRoleDto, 
  RoleSelectOption,
} from '~/types/roles.type';
import type { 
  GroupProfileDto 
} from '~/types/groups.type';

export const ROLES_UI_TEXT = {
  manageRolesTitle: 'Manage roles',
  viewRolesTitle: 'Group roles',
  manageRolesTooltip: 'Manage roles',
  viewRolesTooltip: 'View roles',
  createRoleTitle: 'New custom role',
  editRoleTitle: 'Edit role',
  deleteRoleTitle: 'Delete role',
  deleteRoleConfirmation: 'Are you sure you want to delete the following custom role:',
  deleteRoleWarning:
    'Members and pending invitations assigned to this role will automatically revert to the default Member role.',
  createRoleButton: 'New role',
  editRoleTooltip: 'Edit role',
  deleteRoleTooltip: 'Delete role',
  expandPermissionsTooltip: 'Show permissions',
  collapsePermissionsTooltip: 'Hide permissions',
  searchRolesPlaceholder: 'Search roles...',
  systemRolesSectionTitle: 'Default roles',
  customRolesSectionTitle: 'Custom roles',
  systemRoleBadge: 'System',
  customRoleBadge: 'Custom',
  systemRoleReadOnlyHint: 'Default system role permissions cannot be modified.',
  noCustomRoles: 'No custom roles have been created in this group yet.',
  noRolesSearchResult: 'No roles match your search.',
  roleNameLabel: 'Role name',
  roleNamePlaceholder: 'e.g. Organizer, Photographer, Moderator',
  permissionsSectionLabel: 'Select permissions',
  permissionsSectionHint:
    'Choose which actions members with this role can perform.',
  selectCategoryAll: 'Select all',
  clearCategoryAll: 'Clear selection',
  changeMemberRoleTitle: 'Change member role',
  changeMemberRoleTooltip: 'Change role',
  memberLabel: 'Member',
  currentRoleLabel: 'Current role',
  newRoleLabel: 'New role',
  selectRolePlaceholder: 'Select a role...',
  selectedPermissionsCount: (count: number) =>
    `${count} ${count === 1 ? 'permission' : 'permissions'} selected`,
  rolePermissionsCount: (count: number) =>
    `${count} ${count === 1 ? 'permission' : 'permissions'}`,
  notGrantableHint: 'Missing permission',
  toasts: {
    created: 'Custom role created successfully!',
    updated: 'Role updated successfully!',
    deleted: 'Role deleted successfully!',
    memberRoleUpdated: 'Member role updated successfully!',
  },
  validation: {
    roleNameRequired: 'Role name is required!',
    roleNameMin: 'Role name must be at least 2 characters long!',
    roleNameMax: 'Role name must be at most 64 characters long!',
    invalidPermission: 'The list contains an invalid permission!',
    duplicatePermissions: 'The permissions list cannot contain duplicates!',
    roleUpdateRequired: 'You must update at least the role name or its permissions!',
  },
  errors: {
    duplicateName: 'A role with this name already exists in this group.',
    cannotGrantPermission: 'You cannot grant permissions that you do not hold yourself.',
    systemRoleImmutable: 'Default system roles cannot be modified or deleted.',
    roleNotFound: 'The requested custom role was not found in this group.',
    concurrentModification: 'Concurrent role modifications occurred. Please try again!',
    forbidden: 'You do not have permission to modify roles.',
    cannotChangeOwnRole: 'You cannot change your own role.',
    cannotChangeOwnerRole: 'The group owner role cannot be modified.',
    adminRoleOwnerOnly: 'Only the group owner can assign or modify Admin roles.',
    customRoleOwnerOrAdminOnly: 'Only group owners and admins can assign custom roles.',
  },
} as const;

export const SYSTEM_ROLE_LABELS: Record<SystemRole, string> = {
  [SYSTEM_ROLES.OWNER]: 'Owner',
  [SYSTEM_ROLES.ADMIN]: 'Admin',
  [SYSTEM_ROLES.MEMBER]: 'Member',
  [SYSTEM_ROLES.CUSTOM]: 'Custom role',
};

export const getSystemRoleLabel = (role?: SystemRole | string | null): string => {
  if (!role) return UI_TEXT.common.unknown;
  return SYSTEM_ROLE_LABELS[role as SystemRole] ?? role;
};

export const PERMISSION_VALUES = [
  PERMISSIONS.GROUP_MANAGE,
  PERMISSIONS.GROUP_MANAGE_ROLES,
  PERMISSIONS.MEMBERS_MANAGE,
  PERMISSIONS.EVENTS_READ,
  PERMISSIONS.EVENTS_CONTRIBUTE,
  PERMISSIONS.EVENTS_MANAGE,
  PERMISSIONS.DOCUMENTS_READ,
  PERMISSIONS.DOCUMENTS_CONTRIBUTE,
  PERMISSIONS.DOCUMENTS_MANAGE,
  PERMISSIONS.MEDIA_READ,
  PERMISSIONS.MEDIA_CONTRIBUTE,
  PERMISSIONS.MEDIA_MANAGE,
  PERMISSIONS.PERSONAL_DOCUMENTS_READ_RESTRICTED,
] as const;

export const PERMISSION_IMPLICATIONS: Partial<Record<Permission, readonly Permission[]>> = {
  [PERMISSIONS.EVENTS_CONTRIBUTE]: [PERMISSIONS.EVENTS_READ],
  [PERMISSIONS.EVENTS_MANAGE]: [PERMISSIONS.EVENTS_READ, PERMISSIONS.EVENTS_CONTRIBUTE],
  [PERMISSIONS.DOCUMENTS_CONTRIBUTE]: [PERMISSIONS.DOCUMENTS_READ],
  [PERMISSIONS.DOCUMENTS_MANAGE]: [PERMISSIONS.DOCUMENTS_READ, PERMISSIONS.DOCUMENTS_CONTRIBUTE],
  [PERMISSIONS.MEDIA_CONTRIBUTE]: [PERMISSIONS.MEDIA_READ],
  [PERMISSIONS.MEDIA_MANAGE]: [PERMISSIONS.MEDIA_READ, PERMISSIONS.MEDIA_CONTRIBUTE],
};

export const PERMISSION_DEFINITIONS: Record<Permission, PermissionDefinition> = {
  [PERMISSIONS.GROUP_MANAGE]: {
    key: PERMISSIONS.GROUP_MANAGE,
    category: 'group',
    label: 'Edit group details',
    description: 'Modify the group name and basic settings.',
  },
  [PERMISSIONS.GROUP_MANAGE_ROLES]: {
    key: PERMISSIONS.GROUP_MANAGE_ROLES,
    category: 'group',
    label: 'Manage roles',
    description: 'Create, edit, and delete custom roles.',
  },
  [PERMISSIONS.MEMBERS_MANAGE]: {
    key: PERMISSIONS.MEMBERS_MANAGE,
    category: 'group',
    label: 'Manage members',
    description: 'Invite new members to the group and remove existing members.',
  },
  [PERMISSIONS.EVENTS_READ]: {
    key: PERMISSIONS.EVENTS_READ,
    category: 'events',
    label: 'View events',
    description: 'View group events and map locations.',
  },
  [PERMISSIONS.EVENTS_CONTRIBUTE]: {
    key: PERMISSIONS.EVENTS_CONTRIBUTE,
    category: 'events',
    label: 'Create events and manage own',
    description: 'Create new events, and edit or delete your own events.',
    implies: PERMISSION_IMPLICATIONS[PERMISSIONS.EVENTS_CONTRIBUTE],
  },
  [PERMISSIONS.EVENTS_MANAGE]: {
    key: PERMISSIONS.EVENTS_MANAGE,
    category: 'events',
    label: 'Manage all events',
    description: 'Edit, delete, and manage participants for any event in the group.',
    implies: PERMISSION_IMPLICATIONS[PERMISSIONS.EVENTS_MANAGE],
  },
  [PERMISSIONS.DOCUMENTS_READ]: {
    key: PERMISSIONS.DOCUMENTS_READ,
    category: 'documents',
    label: 'View group documents',
    description: 'View and download group documents.',
  },
  [PERMISSIONS.DOCUMENTS_CONTRIBUTE]: {
    key: PERMISSIONS.DOCUMENTS_CONTRIBUTE,
    category: 'documents',
    label: 'Upload documents and manage own',
    description: 'Upload documents, and edit or delete your own uploads.',
    implies: PERMISSION_IMPLICATIONS[PERMISSIONS.DOCUMENTS_CONTRIBUTE],
  },
  [PERMISSIONS.DOCUMENTS_MANAGE]: {
    key: PERMISSIONS.DOCUMENTS_MANAGE,
    category: 'documents',
    label: 'Manage all documents',
    description: 'Edit and delete any document in the group.',
    implies: PERMISSION_IMPLICATIONS[PERMISSIONS.DOCUMENTS_MANAGE],
  },
  [PERMISSIONS.PERSONAL_DOCUMENTS_READ_RESTRICTED]: {
    key: PERMISSIONS.PERSONAL_DOCUMENTS_READ_RESTRICTED,
    category: 'documents',
    label: 'View restricted personal documents',
    description: 'View personal documents shared by members with document reviewers.',
  },
  [PERMISSIONS.MEDIA_READ]: {
    key: PERMISSIONS.MEDIA_READ,
    category: 'media',
    label: 'View media files',
    description: 'View group photos, videos, and comments.',
  },
  [PERMISSIONS.MEDIA_CONTRIBUTE]: {
    key: PERMISSIONS.MEDIA_CONTRIBUTE,
    category: 'media',
    label: 'Upload media and manage own',
    description: 'Upload photos and videos, post comments, and manage your own content.',
    implies: PERMISSION_IMPLICATIONS[PERMISSIONS.MEDIA_CONTRIBUTE],
  },
  [PERMISSIONS.MEDIA_MANAGE]: {
    key: PERMISSIONS.MEDIA_MANAGE,
    category: 'media',
    label: 'Manage all media and comments',
    description: 'Edit or delete any media file and comment in the group.',
    implies: PERMISSION_IMPLICATIONS[PERMISSIONS.MEDIA_MANAGE],
  },
};

export const PERMISSION_CATEGORY_GROUPS: PermissionCategoryGroup[] = [
  {
    id: 'group',
    label: 'Group and members',
    description: 'Group settings, member management, and role administration.',
    icon: 'i-heroicons-user-group',
    permissions: [
      PERMISSION_DEFINITIONS[PERMISSIONS.GROUP_MANAGE],
      PERMISSION_DEFINITIONS[PERMISSIONS.GROUP_MANAGE_ROLES],
      PERMISSION_DEFINITIONS[PERMISSIONS.MEMBERS_MANAGE],
    ],
  },
  {
    id: 'events',
    label: 'Events and map',
    description: 'View, create, and moderate group events.',
    icon: 'i-heroicons-calendar',
    permissions: [
      PERMISSION_DEFINITIONS[PERMISSIONS.EVENTS_READ],
      PERMISSION_DEFINITIONS[PERMISSIONS.EVENTS_CONTRIBUTE],
      PERMISSION_DEFINITIONS[PERMISSIONS.EVENTS_MANAGE],
    ],
  },
  {
    id: 'documents',
    label: 'Documents',
    description: 'Manage group documents and shared personal records.',
    icon: 'i-heroicons-document-text',
    permissions: [
      PERMISSION_DEFINITIONS[PERMISSIONS.DOCUMENTS_READ],
      PERMISSION_DEFINITIONS[PERMISSIONS.DOCUMENTS_CONTRIBUTE],
      PERMISSION_DEFINITIONS[PERMISSIONS.DOCUMENTS_MANAGE],
      PERMISSION_DEFINITIONS[PERMISSIONS.PERSONAL_DOCUMENTS_READ_RESTRICTED],
    ],
  },
  {
    id: 'media',
    label: 'Media and memories',
    description: 'Manage photos, videos, reactions, and comments.',
    icon: 'i-heroicons-photo',
    permissions: [
      PERMISSION_DEFINITIONS[PERMISSIONS.MEDIA_READ],
      PERMISSION_DEFINITIONS[PERMISSIONS.MEDIA_CONTRIBUTE],
      PERMISSION_DEFINITIONS[PERMISSIONS.MEDIA_MANAGE],
    ],
  },
];

export const getPermissionDefinition = (permission: Permission): PermissionDefinition =>
  PERMISSION_DEFINITIONS[permission];

export const getCategoryLabel = (categoryId: PermissionCategoryId): string =>
  PERMISSION_CATEGORY_GROUPS.find((c) => c.id === categoryId)?.label ?? categoryId;

/**
 * Adds implied lower-level permissions when a higher-level permission is enabled.
 */
export const expandImpliedPermissions = (
  current: Permission[],
  added: Permission,
  allowedSet?: Set<Permission>,
): Permission[] => {
  const next = new Set<Permission>(current);
  next.add(added);

  const implied = PERMISSION_IMPLICATIONS[added] ?? [];
  for (const perm of implied) {
    if (!allowedSet || allowedSet.has(perm)) {
      next.add(perm);
    }
  }

  return PERMISSION_VALUES.filter((perm) => next.has(perm));
};

/**
 * Removes higher-level permissions that depend on a removed lower-level permission.
 */
export const collapseDependentPermissions = (
  current: Permission[],
  removed: Permission,
): Permission[] => {
  const next = new Set<Permission>(current);
  next.delete(removed);

  for (const perm of PERMISSION_VALUES) {
    const implied = PERMISSION_IMPLICATIONS[perm];
    if (implied?.includes(removed)) {
      next.delete(perm);
    }
  }

  return PERMISSION_VALUES.filter((perm) => next.has(perm));
};

/**
 * Checks whether the current user is allowed to change the target member's role:
 * - Only OWNER and ADMIN can modify member roles.
 * - Nobody can modify their own role or the OWNER's role.
 * - Only OWNER can modify another ADMIN's role.
 */
export const canChangeMemberRole = (
  targetProfile: Pick<GroupProfileDto, 'system_role' | 'users'>,
  currentUserSystemRole?: SystemRole | string | null,
  currentUserUuid?: string,
): boolean => {
  if (!currentUserSystemRole || !currentUserUuid) return false;
  if (targetProfile.users.uuid === currentUserUuid) return false;
  if (targetProfile.system_role === SYSTEM_ROLES.OWNER) return false;

  if (currentUserSystemRole === SYSTEM_ROLES.OWNER) {
    return true;
  }

  if (currentUserSystemRole === SYSTEM_ROLES.ADMIN) {
    return targetProfile.system_role !== SYSTEM_ROLES.ADMIN;
  }

  return false;
};

/**
 * Returns the role identifier matching the member's current assignment
 * ('ADMIN', 'MEMBER', or the custom role's UUID).
 */
export const getMemberCurrentRoleValue = (
  profile: Pick<GroupProfileDto, 'system_role' | 'custom_role'>,
): string => {
  if (profile.system_role === SYSTEM_ROLES.CUSTOM && profile.custom_role?.uuid) {
    return profile.custom_role.uuid;
  }
  return profile.system_role;
};

/**
 * Builds selectable role options for changing a member's role:
 * - OWNER sees Admin, Member, and all custom roles.
 * - ADMIN sees Member and all custom roles.
 */
export const buildMemberRoleOptions = (
  roles: GroupRoleDto[],
  currentUserSystemRole?: SystemRole | string | null,
): RoleSelectOption[] => {
  const options: RoleSelectOption[] = [];

  if (currentUserSystemRole === SYSTEM_ROLES.OWNER) {
    options.push({
      label: SYSTEM_ROLE_LABELS[SYSTEM_ROLES.ADMIN],
      value: SYSTEM_ROLES.ADMIN,
      isSystem: true,
    });
  }

  options.push({
    label: SYSTEM_ROLE_LABELS[SYSTEM_ROLES.MEMBER],
    value: SYSTEM_ROLES.MEMBER,
    isSystem: true,
  });

  for (const role of roles) {
    if (!role.isSystem) {
      options.push({
        label: role.name,
        value: role.id,
        isSystem: false,
      });
    }
  }

  return options;
};

/**
 * Builds selectable role options for the group invite modal:
 * - Always includes Member.
 * - Custom roles are only available to OWNER and ADMIN.
 */
export const buildInviteRoleOptions = (
  roles: GroupRoleDto[],
  currentUserSystemRole?: SystemRole | string | null,
): RoleSelectOption[] => {
  const options: RoleSelectOption[] = [
    {
      label: SYSTEM_ROLE_LABELS[SYSTEM_ROLES.MEMBER],
      value: SYSTEM_ROLES.MEMBER,
      isSystem: true,
    },
  ];

  const canSelectCustomRoles =
    currentUserSystemRole === SYSTEM_ROLES.OWNER || currentUserSystemRole === SYSTEM_ROLES.ADMIN;

  if (canSelectCustomRoles) {
    for (const role of roles) {
      if (!role.isSystem) {
        options.push({
          label: role.name,
          value: role.id,
          isSystem: false,
        });
      }
    }
  }

  return options;
};