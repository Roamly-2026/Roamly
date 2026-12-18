<!-- frontend/app/components/base/BaseButton.vue -->
<template>
  <UTooltip :text="tooltip" :disabled="!tooltip || !canHover">
    <span v-if="isDisabled && tooltip" class="inline-flex">
      <UButton v-bind="$attrs" :variant="variant" :aria-label="ariaLabel">
        <template v-for="(_, slotName) in $slots" #[slotName]="slotProps">
          <slot :name="slotName" v-bind="slotProps ?? {}" />
        </template>
      </UButton>
    </span>
    <UButton v-else v-bind="$attrs" :variant="variant" :aria-label="ariaLabel">
      <template v-for="(_, slotName) in $slots" #[slotName]="slotProps">
        <slot :name="slotName" v-bind="slotProps ?? {}" />
      </template>
    </UButton>
  </UTooltip>
</template>

<script setup lang="ts">
import { computed, useAttrs, useSlots } from 'vue';
import type { ButtonProps } from '@nuxt/ui';

defineOptions({ inheritAttrs: false });

const props = withDefaults(
  defineProps<{
    variant?: ButtonProps['variant'];
    tooltip?: string;
  }>(),
  {
    variant: 'actionOkButton',
    tooltip: undefined,
  },
);

const attrs = useAttrs();
const slots = useSlots();
const canHover = useCanHover();

const isDisabled = computed(
  () => attrs.disabled !== undefined && attrs.disabled !== false && attrs.disabled !== 'false',
);

// Icon-only buttons get their tooltip text as accessible name (tooltips don't show on touch)
const ariaLabel = computed(() => {
  if (attrs['aria-label']) return attrs['aria-label'] as string;
  if (attrs.label || slots.default) return undefined;
  return props.tooltip;
});
</script>
