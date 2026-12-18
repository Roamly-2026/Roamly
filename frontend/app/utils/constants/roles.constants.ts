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
import type { GroupProfileDto } from '~/types/groups.type';

export const SYSTEM_ROLE_LABELS: Record<SystemRole, string> = {
  [SYSTEM_ROLES.OWNER]: UI_TEXT.roles.systemRoleLabels.owner,
  [SYSTEM_ROLES.ADMIN]: UI_TEXT.roles.systemRoleLabels.admin,
  [SYSTEM_ROLES.MEMBER]: UI_TEXT.roles.systemRoleLabels.member,
  [SYSTEM_ROLES.CUSTOM]: UI_TEXT.roles.systemRoleLabels.custom,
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
  PERMISSIONS.DOCUMENTS_READ_RESTRICTED,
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
  [PERMISSIONS.DOCUMENTS_READ_RESTRICTED]: [PERMISSIONS.DOCUMENTS_READ],
  [PERMISSIONS.MEDIA_CONTRIBUTE]: [PERMISSIONS.MEDIA_READ],
  [PERMISSIONS.MEDIA_MANAGE]: [PERMISSIONS.MEDIA_READ, PERMISSIONS.MEDIA_CONTRIBUTE],
};

export const PERMISSION_DEFINITIONS: Record<Permission, PermissionDefinition> = {
  [PERMISSIONS.GROUP_MANAGE]: {
    key: PERMISSIONS.GROUP_MANAGE,
    category: 'group',
    label: UI_TEXT.roles.permissions.groupManage.label,
    description: UI_TEXT.roles.permissions.groupManage.description,
  },
  [PERMISSIONS.GROUP_MANAGE_ROLES]: {
    key: PERMISSIONS.GROUP_MANAGE_ROLES,
    category: 'group',
    label: UI_TEXT.roles.permissions.groupManageRoles.label,
    description: UI_TEXT.roles.permissions.groupManageRoles.description,
  },
  [PERMISSIONS.MEMBERS_MANAGE]: {
    key: PERMISSIONS.MEMBERS_MANAGE,
    category: 'group',
    label: UI_TEXT.roles.permissions.membersManage.label,
    description: UI_TEXT.roles.permissions.membersManage.description,
  },
  [PERMISSIONS.EVENTS_READ]: {
    key: PERMISSIONS.EVENTS_READ,
    category: 'events',
    label: UI_TEXT.roles.permissions.eventsRead.label,
    description: UI_TEXT.roles.permissions.eventsRead.description,
  },
  [PERMISSIONS.EVENTS_CONTRIBUTE]: {
    key: PERMISSIONS.EVENTS_CONTRIBUTE,
    category: 'events',
    label: UI_TEXT.roles.permissions.eventsContribute.label,
    description: UI_TEXT.roles.permissions.eventsContribute.description,
    implies: PERMISSION_IMPLICATIONS[PERMISSIONS.EVENTS_CONTRIBUTE],
  },
  [PERMISSIONS.EVENTS_MANAGE]: {
    key: PERMISSIONS.EVENTS_MANAGE,
    category: 'events',
    label: UI_TEXT.roles.permissions.eventsManage.label,
    description: UI_TEXT.roles.permissions.eventsManage.description,
    implies: PERMISSION_IMPLICATIONS[PERMISSIONS.EVENTS_MANAGE],
  },
  [PERMISSIONS.DOCUMENTS_READ]: {
    key: PERMISSIONS.DOCUMENTS_READ,
    category: 'documents',
    label: UI_TEXT.roles.permissions.documentsRead.label,
    description: UI_TEXT.roles.permissions.documentsRead.description,
  },
  [PERMISSIONS.DOCUMENTS_CONTRIBUTE]: {
    key: PERMISSIONS.DOCUMENTS_CONTRIBUTE,
    category: 'documents',
    label: UI_TEXT.roles.permissions.documentsContribute.label,
    description: UI_TEXT.roles.permissions.documentsContribute.description,
    implies: PERMISSION_IMPLICATIONS[PERMISSIONS.DOCUMENTS_CONTRIBUTE],
  },
  [PERMISSIONS.DOCUMENTS_MANAGE]: {
    key: PERMISSIONS.DOCUMENTS_MANAGE,
    category: 'documents',
    label: UI_TEXT.roles.permissions.documentsManage.label,
    description: UI_TEXT.roles.permissions.documentsManage.description,
    implies: PERMISSION_IMPLICATIONS[PERMISSIONS.DOCUMENTS_MANAGE],
  },
  [PERMISSIONS.DOCUMENTS_READ_RESTRICTED]: {
    key: PERMISSIONS.DOCUMENTS_READ_RESTRICTED,
    category: 'documents',
    label: UI_TEXT.roles.permissions.documentsReadRestricted.label,
    description: UI_TEXT.roles.permissions.documentsReadRestricted.description,
    implies: PERMISSION_IMPLICATIONS[PERMISSIONS.DOCUMENTS_READ_RESTRICTED],
  },
  [PERMISSIONS.PERSONAL_DOCUMENTS_READ_RESTRICTED]: {
    key: PERMISSIONS.PERSONAL_DOCUMENTS_READ_RESTRICTED,
    category: 'documents',
    label: UI_TEXT.roles.permissions.personalDocumentsReadRestricted.label,
    description: UI_TEXT.roles.permissions.personalDocumentsReadRestricted.description,
  },
  [PERMISSIONS.MEDIA_READ]: {
    key: PERMISSIONS.MEDIA_READ,
    category: 'media',
    label: UI_TEXT.roles.permissions.mediaRead.label,
    description: UI_TEXT.roles.permissions.mediaRead.description,
  },
  [PERMISSIONS.MEDIA_CONTRIBUTE]: {
    key: PERMISSIONS.MEDIA_CONTRIBUTE,
    category: 'media',
    label: UI_TEXT.roles.permissions.mediaContribute.label,
    description: UI_TEXT.roles.permissions.mediaContribute.description,
    implies: PERMISSION_IMPLICATIONS[PERMISSIONS.MEDIA_CONTRIBUTE],
  },
  [PERMISSIONS.MEDIA_MANAGE]: {
    key: PERMISSIONS.MEDIA_MANAGE,
    category: 'media',
    label: UI_TEXT.roles.permissions.mediaManage.label,
    description: UI_TEXT.roles.permissions.mediaManage.description,
    implies: PERMISSION_IMPLICATIONS[PERMISSIONS.MEDIA_MANAGE],
  },
};

export const PERMISSION_CATEGORY_GROUPS: PermissionCategoryGroup[] = [
  {
    id: 'group',
    label: UI_TEXT.roles.permissionCategories.group.label,
    description: UI_TEXT.roles.permissionCategories.group.description,
    icon: 'i-heroicons-user-group',
    permissions: [
      PERMISSION_DEFINITIONS[PERMISSIONS.GROUP_MANAGE],
      PERMISSION_DEFINITIONS[PERMISSIONS.GROUP_MANAGE_ROLES],
      PERMISSION_DEFINITIONS[PERMISSIONS.MEMBERS_MANAGE],
    ],
  },
  {
    id: 'events',
    label: UI_TEXT.roles.permissionCategories.events.label,
    description: UI_TEXT.roles.permissionCategories.events.description,
    icon: 'i-heroicons-calendar',
    permissions: [
      PERMISSION_DEFINITIONS[PERMISSIONS.EVENTS_READ],
      PERMISSION_DEFINITIONS[PERMISSIONS.EVENTS_CONTRIBUTE],
      PERMISSION_DEFINITIONS[PERMISSIONS.EVENTS_MANAGE],
    ],
  },
  {
    id: 'documents',
    label: UI_TEXT.roles.permissionCategories.documents.label,
    description: UI_TEXT.roles.permissionCategories.documents.description,
    icon: 'i-heroicons-document-text',
    permissions: [
      PERMISSION_DEFINITIONS[PERMISSIONS.DOCUMENTS_READ],
      PERMISSION_DEFINITIONS[PERMISSIONS.DOCUMENTS_CONTRIBUTE],
      PERMISSION_DEFINITIONS[PERMISSIONS.DOCUMENTS_MANAGE],
      PERMISSION_DEFINITIONS[PERMISSIONS.DOCUMENTS_READ_RESTRICTED],
      PERMISSION_DEFINITIONS[PERMISSIONS.PERSONAL_DOCUMENTS_READ_RESTRICTED],
    ],
  },
  {
    id: 'media',
    label: UI_TEXT.roles.permissionCategories.media.label,
    description: UI_TEXT.roles.permissionCategories.media.description,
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
