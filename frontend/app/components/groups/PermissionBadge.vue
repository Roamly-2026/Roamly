<!-- frontend/app/components/groups/PermissionBadge.vue -->
<template>
  <UTooltip
    :disabled="!showTooltip || !permissionDefinition"
    :delay-duration="150"
    :content="{ side: 'top', align: 'start', sideOffset: 6 }"
    :ui="{
      content:
        'p-0 bg-transparent shadow-none ring-0 border-0 max-w-none pointer-events-auto',
    }"
  >
    <span
      :class="[
        'inline-flex items-center shrink-0 border select-none',
        showTooltip ? 'cursor-help' : 'cursor-default',
        RADIUS_TOKENS.full,
        SPACING_TOKENS.px.sm,
        SPACING_TOKENS.py['2xs'],
        SPACING_TOKENS.gap.xs,
        TEXT_SIZES.xs,
        FONT_WEIGHTS.medium,
        INTERACTION_TOKENS.base,
        categoryAppearance.badgeClass,
      ]"
      @click.stop
    >
      <UIcon :name="categoryAppearance.icon" :class="SIZE_TOKENS.icon.sm" />
      <span>{{ permissionLabel }}</span>
    </span>

    <template #content>
      <div
        v-if="permissionDefinition"
        :class="[
          'w-64 text-left',
          COLOR_TOKENS.surface.card,
          BORDER_TOKENS.ringCard,
          RADIUS_TOKENS.lg,
          SHADOW_TOKENS.modal,
          SPACING_TOKENS.p.sm,
          `flex flex-col ${SPACING_TOKENS.gap.xs}`,
        ]"
        @click.stop
      >
        <div :class="CALENDAR_CONFIG.eventItemWrapper">
          <UIcon :name="categoryAppearance.icon" :class="SIZE_TOKENS.icon.sm" />
          <span :class="TYPOGRAPHY_CONFIG.cardTitleSm">
            {{ permissionDefinition.label }}
          </span>
        </div>
        <p :class="TYPOGRAPHY_CONFIG.captionMuted">
          {{ permissionDefinition.description }}
        </p>
      </div>
    </template>
  </UTooltip>
</template>

<script lang="ts">
import { PERMISSIONS, type Permission } from '~/utils/constants/permissions.constants';
import { computed } from 'vue';
import { getPermissionDefinition } from '~/utils/constants/roles.constants';

export const HIGHLIGHTED_PERMISSIONS: readonly Permission[] = [
  PERMISSIONS.GROUP_MANAGE,
  PERMISSIONS.GROUP_MANAGE_ROLES,
  PERMISSIONS.MEMBERS_MANAGE,
  PERMISSIONS.EVENTS_MANAGE,
  PERMISSIONS.DOCUMENTS_MANAGE,
  PERMISSIONS.MEDIA_MANAGE,
  PERMISSIONS.PERSONAL_DOCUMENTS_READ_RESTRICTED,
];
</script>

<script setup lang="ts">

const props = withDefaults(
  defineProps<{
    permission: Permission;
    showTooltip?: boolean;
  }>(),
  {
    showTooltip: true,
  },
);

const permissionDefinition = computed(() => getPermissionDefinition(props.permission));
const permissionLabel = computed(() => permissionDefinition.value?.label ?? props.permission);

const categoryAppearance = computed(() => {
  switch (permissionDefinition.value?.category) {
    case 'group':
      return {
        icon: 'i-heroicons-cog-6-tooth',
        badgeClass:
          'bg-purple-500/15 text-purple-800 dark:text-purple-300 border-purple-500/30',
      };
    case 'events':
      return {
        icon: 'i-heroicons-calendar',
        badgeClass:
          'bg-blue-500/15 text-blue-800 dark:text-blue-300 border-blue-500/30',
      };
    case 'documents':
      return {
        icon: 'i-heroicons-document-text',
        badgeClass:
          'bg-orange-500/15 text-orange-800 dark:text-orange-300 border-orange-500/30',
      };
    case 'media':
    default:
      return {
        icon: 'i-heroicons-photo',
        badgeClass:
          'bg-rose-500/15 text-rose-800 dark:text-rose-300 border-rose-500/30',
      };
  }
});
</script>