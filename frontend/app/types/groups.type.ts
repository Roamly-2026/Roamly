import type { Permission, SystemRole } from '~/utils/constants/permissions.constants';
import type { CustomPermissionOverridesDto } from '~/types/roles.type';

export interface CustomGroupRole {
  uuid: string;
  name: string;
  permissions?: Permission[];
}

export interface GroupMembershipRole {
  system_role: SystemRole;
  custom_role: CustomGroupRole | null;
}

export interface GroupProfileDto extends GroupMembershipRole {
  users: {
    uuid: string;
    email: string;
    username: string;
    profile_image_url?: string | null;
  };
  custom_permissions?: CustomPermissionOverridesDto;
  effective_permissions?: Permission[];
  nickname: string | null;
  description: string | null;
}

export interface GroupSummary {
  uuid: string;
  name: string;
  current_size: number;
  created_at: string;
}

export type GroupOutDto = GroupSummary & GroupMembershipRole;

export interface RawGroupDto extends GroupSummary {
  group_profiles: GroupMembershipRole[];
}

export interface GroupInfosOutDto {
  name: string;
  current_size: number;
  created_at: string;
  group_profiles: GroupProfileDto[];
}

export interface RawGroupInvitesDto extends GroupSummary {
  groupInvites: GroupMembershipRole[];
}

export type GroupInvitesOutDto = GroupOutDto;

export interface MyGroupPermissionsDto {
  systemRole: SystemRole;
  customRole: CustomGroupRole | null;
  customPermissions?: CustomPermissionOverridesDto;
  effectivePermissions: Permission[];
}

export interface AvailableGroupRoleDto {
  id: string;
  name: string;
  isSystem: boolean;
}

export interface GroupRequirementsDto {
  rulesText: string;
  requiredDocumentTypes: PrivateDocumentType[];
  rulesVersion: number;
  appliesToMe: boolean;
}

export type UpdateGroupRequirementsInput = Pick<
  GroupRequirementsDto,
  'rulesText' | 'requiredDocumentTypes'
>;

export interface GroupTermsDto extends GroupRequirementsDto {
  hasAcceptedLatest: boolean;
  missingDocumentTypes: PrivateDocumentType[];
}
