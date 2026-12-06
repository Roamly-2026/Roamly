// frontend/app/stores/groupRoles.modals.store.ts
import { defineStore } from 'pinia';
import { ref } from 'vue';
import type { GroupProfileDto } from '~/types/groups.type';
import type { GroupRoleDto, RoleFormMode } from '~/types/roles.type';

/**
 * Manages modal visibility and target payloads for group role management.
 */
export const useGroupRolesStore = defineStore('groupRolesModals', () => {
  const isRolesListModalOpen = ref(false);
  const isRoleFormModalOpen = ref(false);
  const isDeleteRoleModalOpen = ref(false);
  const isChangeMemberRoleModalOpen = ref(false);

  const roleFormMode = ref<RoleFormMode>('create');
  const selectedRoleToEdit = ref<GroupRoleDto | null>(null);
  const selectedRoleToDelete = ref<GroupRoleDto | null>(null);
  const selectedMemberToEditRole = ref<GroupProfileDto | null>(null);

  const openRolesListModal = () => {
    isRolesListModalOpen.value = true;
  };

  const closeRolesListModal = () => {
    isRolesListModalOpen.value = false;
  };

  const openCreateRoleModal = () => {
    roleFormMode.value = 'create';
    selectedRoleToEdit.value = null;
    isRoleFormModalOpen.value = true;
  };

  const openEditRoleModal = (role: GroupRoleDto) => {
    if (role.isSystem) return;
    roleFormMode.value = 'edit';
    selectedRoleToEdit.value = role;
    isRoleFormModalOpen.value = true;
  };

  const closeRoleFormModal = () => {
    isRoleFormModalOpen.value = false;
    selectedRoleToEdit.value = null;
    roleFormMode.value = 'create';
  };

  const openDeleteRoleModal = (role: GroupRoleDto) => {
    if (role.isSystem) return;
    selectedRoleToDelete.value = role;
    isDeleteRoleModalOpen.value = true;
  };

  const closeDeleteRoleModal = () => {
    isDeleteRoleModalOpen.value = false;
    selectedRoleToDelete.value = null;
  };

  const openChangeMemberRoleModal = (member: GroupProfileDto) => {
    selectedMemberToEditRole.value = member;
    isChangeMemberRoleModalOpen.value = true;
  };

  const closeChangeMemberRoleModal = () => {
    isChangeMemberRoleModalOpen.value = false;
    selectedMemberToEditRole.value = null;
  };

  const resetAllModals = () => {
    closeChangeMemberRoleModal();
    closeDeleteRoleModal();
    closeRoleFormModal();
    closeRolesListModal();
  };

  return {
    isRolesListModalOpen,
    isRoleFormModalOpen,
    isDeleteRoleModalOpen,
    isChangeMemberRoleModalOpen,
    roleFormMode,
    selectedRoleToEdit,
    selectedRoleToDelete,
    selectedMemberToEditRole,
    openRolesListModal,
    closeRolesListModal,
    openCreateRoleModal,
    openEditRoleModal,
    closeRoleFormModal,
    openDeleteRoleModal,
    closeDeleteRoleModal,
    openChangeMemberRoleModal,
    closeChangeMemberRoleModal,
    resetAllModals,
  };
});
