<!-- frontend/app/components/groups/modals/GroupInvitesModals.vue -->
<template>
  <div>
    <!-- JOIN MODAL -->
    <ConfirmModal
      v-model:open="groupsStore.isJoinModalOpen"
      :title="UI_TEXT.groups.joinTitle"
      :error-text="joinErrorText"
      :cancel-text="UI_TEXT.common.cancel"
      :confirm-text="UI_TEXT.common.join"
      :loading="isJoining"
      :ui-size="LAYOUT_CONFIG.modalSizeSm"
      @cancel="groupsStore.closeJoinModal"
      @confirm="confirmJoin"
    >
      <template #body>
        <div :class="LAYOUT_CONFIG.modalForm">
          <p :class="TYPOGRAPHY_CONFIG.modalText">
            {{ UI_TEXT.groups.joinConfirmation }}
            <span v-if="groupsStore.selectedGroupToJoin" :class="TYPOGRAPHY_CONFIG.modalHighlight">
              „{{ groupsStore.selectedGroupToJoin.name }}”
            </span>
          </p>
          <p v-if="groupsStore.selectedGroupToJoin" :class="TYPOGRAPHY_CONFIG.bodySmSoft">
            {{ UI_TEXT.groups.roleLabel }}
            <span :class="TYPOGRAPHY_CONFIG.metaHighlightCap">{{
              getGroupRoleLabel(
                groupsStore.selectedGroupToJoin.system_role,
                groupsStore.selectedGroupToJoin.custom_role,
              )
            }}</span>
          </p>
        </div>
      </template>
    </ConfirmModal>
  </div>
</template>

<script setup lang="ts">
/* --- IMPORTS --- */
import { computed } from 'vue';
import { useGroupsStore } from '~/stores/groups.modals.store';
import { useJoinGroupMutation } from '~/queries/groups.mutation';
import { getErrorMessage } from '~/utils/error.utils';
import { getGroupRoleLabel } from '~/utils/groups.utils';
import { groupsService } from '~/services/groupsService';

/* --- COMPOSABLES --- */
const groupsStore = useGroupsStore();
const queryCache = useQueryCache();

const isJoining = computed(() => joinMutation.isLoading.value);

/* --- API MUTATIONS --- */
const joinMutation = useJoinGroupMutation({
  onSuccess: () => {
    const joinedGroupUuid = groupsStore.selectedGroupToJoin?.uuid;
    groupsStore.closeJoinModal();
    if (joinedGroupUuid) void showRequirementsAfterJoin(joinedGroupUuid);
  },
});

/* --- COMPUTED --- */
const joinErrorText = computed(() =>
  joinMutation.error.value ? getErrorMessage(joinMutation.error.value) : '',
);

/* --- HANDLERS --- */
// right after joining, the new member sees the group rules (if there are any)
const showRequirementsAfterJoin = async (groupUuid: string) => {
  try {
    const requirements = await groupsService.getRequirements(groupUuid);
    // fresh data replaces any cached copy from an earlier membership
    queryCache.setQueryData(['groups', 'requirements', groupUuid], requirements);
    if (requirements.rulesText || requirements.requiredDocumentTypes.length > 0) {
      groupsStore.openRequirementsModal(groupUuid);
    }
  } catch {
    // the join already succeeded, the rules stay reachable from the members page
  }
};

const confirmJoin = () => {
  if (!groupsStore.selectedGroupToJoin) return;
  joinMutation.reset();
  joinMutation.mutate(groupsStore.selectedGroupToJoin.uuid);
};
</script>
