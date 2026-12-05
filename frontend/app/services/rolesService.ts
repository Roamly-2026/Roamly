// frontend/app/services/rolesService.ts
import { useApi } from '~/composables/useApi';
import type { ApiResponse } from '~/types/api.type';
import type {
  CreateGroupRoleInDto,
  GroupRoleDto,
  RawGroupRoleDto,
  UpdateGroupRoleInDto,
} from '~/types/roles.type';
import { SYSTEM_ROLES, type SystemRole } from '~/utils/constants/permissions.constants';
import { getSystemRoleLabel } from '~/utils/constants/roles.constants';

const SYSTEM_ROLE_IDS = new Set<string>([
  SYSTEM_ROLES.OWNER,
  SYSTEM_ROLES.ADMIN,
  SYSTEM_ROLES.MEMBER,
]);

const mapRawRoleToDto = (raw: RawGroupRoleDto): GroupRoleDto => {
  const systemRole =
    raw.isSystem && SYSTEM_ROLE_IDS.has(raw.id) ? (raw.id as SystemRole) : null;

  return {
    id: raw.id,
    name: raw.name,
    displayName: systemRole ? getSystemRoleLabel(systemRole) : raw.name,
    permissions: raw.permissions ?? [],
    isSystem: raw.isSystem,
    systemRole,
  };
};

export const rolesService = {
  async listRoles(groupUuid: string): Promise<GroupRoleDto[]> {
    const api = useApi();
    const response = await api<ApiResponse<RawGroupRoleDto[]>>(`/groups/${groupUuid}/roles`, {
      method: 'GET',
    });

    return (response.data ?? []).map(mapRawRoleToDto);
  },

  async getRole(groupUuid: string, roleId: string): Promise<GroupRoleDto> {
    const api = useApi();
    const response = await api<ApiResponse<RawGroupRoleDto>>(
      `/groups/${groupUuid}/roles/${roleId}`,
      {
        method: 'GET',
      },
    );

    return mapRawRoleToDto(response.data);
  },

  async createRole(groupUuid: string, payload: CreateGroupRoleInDto): Promise<GroupRoleDto> {
    const api = useApi();
    const response = await api<ApiResponse<RawGroupRoleDto>>(`/groups/${groupUuid}/roles`, {
      method: 'POST',
      body: payload,
    });

    return mapRawRoleToDto(response.data);
  },

  async updateRole(
    groupUuid: string,
    roleId: string,
    payload: UpdateGroupRoleInDto,
  ): Promise<GroupRoleDto> {
    const api = useApi();
    const response = await api<ApiResponse<RawGroupRoleDto>>(
      `/groups/${groupUuid}/roles/${roleId}`,
      {
        method: 'PATCH',
        body: payload,
      },
    );

    return mapRawRoleToDto(response.data);
  },

  async deleteRole(groupUuid: string, roleId: string): Promise<void> {
    const api = useApi();
    await api<ApiResponse<void>>(`/groups/${groupUuid}/roles/${roleId}`, {
      method: 'DELETE',
    });
  },

  async updateMemberRole(
    groupUuid: string,
    userUuid: string,
    payload: UpdateMemberRoleInDto,
  ): Promise<void> {
    const api = useApi();
    await api<ApiResponse<void>>(`/groups/${groupUuid}/users/${userUuid}/role`, {
      method: 'PATCH',
      body: payload,
    });
  },
};