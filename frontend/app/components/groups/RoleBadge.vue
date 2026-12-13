<!-- frontend/app/components/groups/RoleBadge.vue -->
<template>
  <UTooltip
    :disabled="!showTooltip"
    :delay-duration="150"
    :content="{ side: 'top', align: 'start', sideOffset: 6 }"
    :ui="{
      content: 'p-0 bg-transparent shadow-none ring-0 border-0 max-w-none pointer-events-auto',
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
        FONT_WEIGHTS.semibold,
        // INTERACTION_TOKENS.base adds cursor-pointer, which would override cursor-help in tier mode
        tooltipMode === 'tier' ? 'transition-colors' : INTERACTION_TOKENS.base,
        roleAppearance.badgeClass,
      ]"
      @click.stop
    >
      <UIcon :name="roleAppearance.icon" :class="SIZE_TOKENS.icon.sm" />
      <span>{{ roleLabel }}</span>
    </span>

    <template #content>
      <!-- Short tooltip: only tells whether this is a system or a custom role -->
      <span
        v-if="tooltipMode === 'tier'"
        :class="[
          COLOR_TOKENS.surface.card,
          BORDER_TOKENS.ringCard,
          RADIUS_TOKENS.md,
          SHADOW_TOKENS.modal,
          SPACING_TOKENS.px.sm,
          SPACING_TOKENS.py.xs,
          TEXT_SIZES.xs,
          'block',
        ]"
      >
        {{ roleTierLabel }}
      </span>

      <div
        v-else
        :class="[
          'w-72 text-left',
          COLOR_TOKENS.surface.card,
          BORDER_TOKENS.ringCard,
          RADIUS_TOKENS.lg,
          SHADOW_TOKENS.modal,
          SPACING_TOKENS.p.md,
          `flex flex-col ${SPACING_TOKENS.gap.sm}`,
        ]"
        @click.stop
      >
        <div :class="LAYOUT_CONFIG.flexBetween">
          <div :class="CALENDAR_CONFIG.eventItemWrapper">
            <UIcon :name="roleAppearance.icon" :class="SIZE_TOKENS.icon.sm" />
            <span :class="TYPOGRAPHY_CONFIG.cardTitleSm">{{ roleLabel }}</span>
          </div>
          <span :class="TYPOGRAPHY_CONFIG.captionMuted">
            {{ roleTierLabel }}
          </span>
        </div>

        <div :class="BORDER_TOKENS.dividerTop" />

        <div :class="`flex flex-col ${SPACING_TOKENS.gap.xs}`">
          <span :class="TYPOGRAPHY_CONFIG.captionUppercase">
            {{ UI_TEXT.groups.effectivePermissionsTitle }} ({{ resolvedPermissions.length }})
          </span>

          <div
            v-if="resolvedPermissions.length > 0"
            :class="`max-h-48 overflow-y-auto custom-scrollbar flex flex-col ${SPACING_TOKENS.gap.xs}`"
          >
            <div
              v-for="perm in resolvedPermissions"
              :key="perm"
              :class="`flex items-center ${SPACING_TOKENS.gap.xs}`"
            >
              <UIcon
                name="i-heroicons-check-circle"
                :class="[SIZE_TOKENS.icon.sm, COLOR_TOKENS.text.brandAccent, 'shrink-0']"
              />
              <span :class="TYPOGRAPHY_CONFIG.captionMuted">
                {{ getPermissionDefinition(perm)?.label ?? perm }}
              </span>
            </div>
          </div>

          <p v-else :class="TYPOGRAPHY_CONFIG.captionMuted">
            {{ UI_TEXT.groups.noEffectivePermissions }}
          </p>
        </div>
      </div>
    </template>
  </UTooltip>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import type { CustomGroupRole } from '~/types/groups.type';
import {
  PERMISSIONS,
  SYSTEM_ROLES,
  type Permission,
  type SystemRole,
} from '~/utils/constants/permissions.constants';
import { PERMISSION_VALUES, getPermissionDefinition } from '~/utils/constants/roles.constants';
import { getGroupRoleLabel } from '~/utils/groups.utils';

const props = withDefaults(
  defineProps<{
    systemRole: SystemRole;
    customRole?: CustomGroupRole | null;
    effectivePermissions?: Permission[];
    showTooltip?: boolean;
    // 'details': role card with effective permissions; 'tier': only "System role" / "Custom role"
    tooltipMode?: 'details' | 'tier';
  }>(),
  {
    customRole: null,
    effectivePermissions: undefined,
    showTooltip: true,
    tooltipMode: 'details',
  },
);

const roleTierLabel = computed(() =>
  props.systemRole === SYSTEM_ROLES.CUSTOM
    ? UI_TEXT.groups.customRoleTier
    : UI_TEXT.groups.systemRoleTier,
);

const roleLabel = computed(() => getGroupRoleLabel(props.systemRole, props.customRole));

const isLeaderRole = computed(
  () =>
    props.systemRole === SYSTEM_ROLES.CUSTOM &&
    props.customRole?.name.trim().toLowerCase() === 'leader',
);

const roleAppearance = computed(() => {
  if (props.systemRole === SYSTEM_ROLES.OWNER) {
    return {
      icon: 'i-heroicons-star-solid',
      badgeClass: 'bg-amber-500/15 text-amber-800 dark:text-amber-300 border-amber-500/35',
    };
  }

  if (props.systemRole === SYSTEM_ROLES.ADMIN) {
    return {
      icon: 'i-heroicons-shield-check-solid',
      badgeClass: 'bg-indigo-500/15 text-indigo-800 dark:text-indigo-300 border-indigo-500/35',
    };
  }

  if (isLeaderRole.value) {
    return {
      icon: 'i-heroicons-sparkles-solid',
      badgeClass: 'bg-emerald-500/15 text-emerald-800 dark:text-emerald-300 border-emerald-500/35',
    };
  }

  if (props.systemRole === SYSTEM_ROLES.CUSTOM) {
    return {
      icon: 'i-heroicons-tag-solid',
      badgeClass: 'bg-sky-500/15 text-sky-800 dark:text-sky-300 border-sky-500/35',
    };
  }

  return {
    icon: 'i-heroicons-user',
    badgeClass: 'bg-content-primary/10 text-content-secondary border-content-primary/20',
  };
});

const resolvedPermissions = computed<Permission[]>(() => {
  if (props.effectivePermissions) {
    return props.effectivePermissions;
  }

  if (props.systemRole === SYSTEM_ROLES.OWNER) {
    return [...PERMISSION_VALUES];
  }

  if (props.systemRole === SYSTEM_ROLES.ADMIN) {
    return PERMISSION_VALUES.filter((perm) => perm !== PERMISSIONS.GROUP_MANAGE_ROLES);
  }

  if (props.systemRole === SYSTEM_ROLES.CUSTOM) {
    return props.customRole?.permissions ?? [];
  }

  return PERMISSION_VALUES.filter((perm) => perm.endsWith(':read'));
});
</script>
