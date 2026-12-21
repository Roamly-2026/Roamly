// frontend/app/composables/useGroupTermsPrompt.ts
import { watch, type Ref } from 'vue';
import { useQueryCache } from '@pinia/colada';
import { useGroupTermsQuery } from '~/queries/groups.query';
import { useGroupsStore } from '~/stores/groups.modals.store';

// opens the group rules modal once per page load when the rules changed since the user accepted them
export const useGroupTermsPrompt = (groupUuid: Ref<string | null>) => {
  const groupsStore = useGroupsStore();
  const queryCache = useQueryCache();
  const { data: terms } = useGroupTermsQuery(groupUuid);
  const promptedKeys = new Set<string>();

  watch(
    terms,
    (current) => {
      const uuid = groupUuid.value;
      if (!current || current.hasAcceptedLatest || !uuid) return;

      // the terms already carry the latest rules, so the modal always shows the version to accept
      queryCache.setQueryData(['groups', 'requirements', uuid], {
        rulesText: current.rulesText,
        requiredDocumentTypes: current.requiredDocumentTypes,
        rulesVersion: current.rulesVersion,
        appliesToMe: current.appliesToMe,
      });

      const key = `${uuid}:${current.rulesVersion}`;
      if (promptedKeys.has(key)) return;
      promptedKeys.add(key);

      if (!groupsStore.isRequirementsModalOpen) groupsStore.openRequirementsModal(uuid);
    },
    { immediate: true },
  );
};
