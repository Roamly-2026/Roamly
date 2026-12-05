<!-- frontend/app/components/groups/RolePermissionSelector.vue -->
<template>
  <div :class="LAYOUT_CONFIG.modalFormGroup">
    <div :class="LAYOUT_CONFIG.flexBetween">
      <div>
        <span :class="TYPOGRAPHY_CONFIG.inputLabel">
          {{ ROLES_UI_TEXT.permissionsSectionLabel }}
        </span>
        <p :class="TYPOGRAPHY_CONFIG.captionMuted">
          {{ ROLES_UI_TEXT.permissionsSectionHint }}
        </p>
      </div>
      <span :class="TYPOGRAPHY_CONFIG.badgeRole">
        {{ ROLES_UI_TEXT.selectedPermissionsCount(selectedPermissions.length) }}
      </span>
    </div>

    <div :class="`flex flex-col ${SPACING_TOKENS.gap.md}`">
      <div
        v-for="category in PERMISSION_CATEGORY_GROUPS"
        :key="category.id"
        :class="[
          GLASS_TOKENS.subtle,
          RADIUS_TOKENS.lg,
          BORDER_TOKENS.ringSubtle,
          SPACING_TOKENS.p.md,
          `flex flex-col ${SPACING_TOKENS.gap.sm}`,
        ]"
      >
        <div :class="LAYOUT_CONFIG.flexBetween">
          <div :class="CALENDAR_CONFIG.eventItemWrapper">
            <UIcon :name="category.icon" :class="TYPOGRAPHY_CONFIG.iconBrandMd" />
            <div>
              <h4 :class="TYPOGRAPHY_CONFIG.cardTitleSm">{{ category.label }}</h4>
              <p :class="TYPOGRAPHY_CONFIG.captionMuted">{{ category.description }}</p>
            </div>
          </div>

          <BaseButton
            v-if="getGrantableCategoryPermissions(category).length > 0 && !disabled"
            type="button"
            variant="smallGhostBrandButton"
            @click="toggleCategory(category)"
          >
            {{
              isCategoryFullySelected(category)
                ? ROLES_UI_TEXT.clearCategoryAll
                : ROLES_UI_TEXT.selectCategoryAll
            }}
          </BaseButton>
        </div>

        <div :class="`flex flex-col ${SPACING_TOKENS.gap.xs}`">
          <button
            v-for="perm in category.permissions"
            :key="perm.key"
            type="button"
            :disabled="disabled || !isPermissionGrantable(perm.key)"
            :class="[
              LAYOUT_CONFIG.listCard,
              '!p-3 text-left',
              isSelected(perm.key) ? LAYOUT_CONFIG.listCardSelected : '',
              disabled || !isPermissionGrantable(perm.key)
                ? `${OPACITY_TOKENS.muted} !cursor-not-allowed`
                : '',
            ]"
            @click="togglePermission(perm.key)"
          >
            <div :class="`flex items-start ${SPACING_TOKENS.gap.sm} flex-1 min-w-0`">
              <UIcon
                :name="
                  isSelected(perm.key) ? 'i-heroicons-check-circle' : 'i-heroicons-stop'
                "
                :class="[
                  SIZE_TOKENS.icon.md,
                  'shrink-0 mt-0.5',
                  isSelected(perm.key)
                    ? COLOR_TOKENS.text.brandAccent
                    : COLOR_TOKENS.text.primaryMuted,
                ]"
              />
              <div :class="LAYOUT_CONFIG.listCardInfo">
                <div :class="CALENDAR_CONFIG.eventItemWrapper">
                  <span :class="TYPOGRAPHY_CONFIG.cardTitleSm">{{ perm.label }}</span>
                  <span
                    v-if="!isPermissionGrantable(perm.key)"
                    :class="TYPOGRAPHY_CONFIG.captionMuted"
                  >
                    ({{ ROLES_UI_TEXT.notGrantableHint }})
                  </span>
                </div>
                <p :class="TYPOGRAPHY_CONFIG.captionMuted">{{ perm.description }}</p>
              </div>
            </div>
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import type { Permission } from '~/utils/constants/permissions.constants';
import type { PermissionCategoryGroup } from '~/types/roles.type';
import {
  PERMISSION_CATEGORY_GROUPS,
  PERMISSION_VALUES,
  ROLES_UI_TEXT,
  collapseDependentPermissions,
  expandImpliedPermissions,
} from '~/utils/constants/roles.constants';

const selectedPermissions = defineModel<Permission[]>({ default: () => [] });

const props = defineProps<{
  allowedPermissions?: Permission[];
  disabled?: boolean;
}>();

const allowedSet = computed(() =>
  props.allowedPermissions ? new Set<Permission>(props.allowedPermissions) : undefined,
);

const isSelected = (permission: Permission): boolean =>
  selectedPermissions.value.includes(permission);

const isPermissionGrantable = (permission: Permission): boolean =>
  !allowedSet.value || allowedSet.value.has(permission);

const getGrantableCategoryPermissions = (category: PermissionCategoryGroup): Permission[] =>
  category.permissions
    .map((item) => item.key)
    .filter((key) => isPermissionGrantable(key));

const isCategoryFullySelected = (category: PermissionCategoryGroup): boolean => {
  const grantable = getGrantableCategoryPermissions(category);
  return grantable.length > 0 && grantable.every((key) => isSelected(key));
};

const togglePermission = (permission: Permission) => {
  if (props.disabled || !isPermissionGrantable(permission)) return;

  if (isSelected(permission)) {
    selectedPermissions.value = collapseDependentPermissions(selectedPermissions.value, permission);
  } else {
    selectedPermissions.value = expandImpliedPermissions(
      selectedPermissions.value,
      permission,
      allowedSet.value,
    );
  }
};

const toggleCategory = (category: PermissionCategoryGroup) => {
  if (props.disabled) return;
  const grantable = getGrantableCategoryPermissions(category);
  if (grantable.length === 0) return;

  if (isCategoryFullySelected(category)) {
    let next = [...selectedPermissions.value];
    for (const perm of grantable) {
      next = collapseDependentPermissions(next, perm);
    }
    selectedPermissions.value = next;
  } else {
    let next = [...selectedPermissions.value];
    for (const perm of grantable) {
      next = expandImpliedPermissions(next, perm, allowedSet.value);
    }
    selectedPermissions.value = PERMISSION_VALUES.filter((perm) => next.includes(perm));
  }
};
</script>