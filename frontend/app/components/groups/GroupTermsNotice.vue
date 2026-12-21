<!-- frontend/app/components/groups/GroupTermsNotice.vue -->
<template>
  <div
    v-if="missingDocumentLabels.length > 0"
    role="alert"
    :class="[
      'flex flex-wrap items-center border',
      SPACING_TOKENS.gap.sm,
      RADIUS_TOKENS.md,
      SPACING_TOKENS.px.md,
      SPACING_TOKENS.py.sm,
      SPACING_TOKENS.mb.md,
      COLOR_TOKENS.status.errorBox,
    ]"
  >
    <UIcon name="i-heroicons-exclamation-triangle" class="size-5 shrink-0" />

    <p :class="['flex-1 min-w-0', TEXT_SIZES.sm]">
      {{ UI_TEXT.terms.missingDocuments }}
      <span :class="FONT_WEIGHTS.semibold">{{ missingDocumentLabels.join(', ') }}</span>
    </p>

    <div :class="['flex', SPACING_TOKENS.gap.sm]">
      <BaseButton
        variant="smallGhostSecondaryButton"
        @click="groupsStore.openRequirementsModal(groupUuid)"
      >
        {{ UI_TEXT.terms.viewRules }}
      </BaseButton>
      <BaseButton
        variant="smallPrimaryActionButton"
        icon="i-heroicons-document-arrow-up"
        to="/users/profile"
      >
        {{ UI_TEXT.terms.goToDocuments }}
      </BaseButton>
    </div>
  </div>
</template>

<script setup lang="ts">
import { useGroupTermsQuery } from '~/queries/groups.query';

const props = defineProps<{ groupUuid: string }>();

const groupsStore = useGroupsStore();
const { data: terms } = useGroupTermsQuery(toRef(props, 'groupUuid'));

// signal only: the group stays usable, the bar stays until every required document is shared
const missingDocumentLabels = computed(() =>
  (terms.value?.missingDocumentTypes ?? []).map(getPrivateDocumentTypeLabel),
);
</script>
