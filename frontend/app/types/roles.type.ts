// frontend/app/types/roles.type.ts
import type { Permission, SystemRole } from '~/utils/constants/permissions.constants';

/* --- RAW BACKEND DTO TYPES --- */
export interface RawGroupRoleDto {
  id: string;
  name: string;
  permissions: Permission[];
  isSystem: boolean;
}

export interface CreateGroupRoleInDto {
  name: string;
  permissions: Permission[];
}

export interface UpdateGroupRoleInDto {
  name?: string;
  permissions?: Permission[];
}

export interface UpdateMemberRoleInDto {
  systemRole: Exclude<SystemRole, 'OWNER'>;
  customRoleUuid?: string;
}

export interface CustomPermissionOverridesDto {
  allow: Permission[];
  deny: Permission[];
}

/* --- FRONTEND / UI TYPES --- */
export interface GroupRoleDto {
  id: string;
  name: string;
  displayName: string;
  permissions: Permission[];
  isSystem: boolean;
  systemRole: SystemRole | null;
}

export interface RoleSelectOption {
  label: string;
  value: string;
  isSystem: boolean;
}

export type PermissionCategoryId = 'group' | 'events' | 'documents' | 'media';

export interface PermissionDefinition {
  key: Permission;
  category: PermissionCategoryId;
  label: string;
  description: string;
  implies?: readonly Permission[];
}

export interface PermissionCategoryGroup {
  id: PermissionCategoryId;
  label: string;
  description: string;
  icon: string;
  permissions: PermissionDefinition[];
}

export type RoleFormMode = 'create' | 'edit';
