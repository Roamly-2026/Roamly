<!-- frontend/app/components/base/BaseInput.vue -->
<template>
  <UFormField :name="name" :label="label" :class="fieldClass">
    <template #default="{ error: fieldError }">
      <UInput
        v-model="model"
        v-bind="$attrs"
        :variant="fieldError && variant === 'glass' ? 'glassError' : variant"
        :ui="inputUi"
      />
    </template>
  </UFormField>
</template>

<script setup lang="ts">
import { computed, useAttrs } from 'vue';
import type { InputProps } from '@nuxt/ui';

defineOptions({ inheritAttrs: false });

withDefaults(
  defineProps<{
    name?: string;
    label?: string;
    variant?: InputProps['variant'];
    // Classes for the outer UFormField (layout); plain `class` goes to the inner input
    fieldClass?: string;
  }>(),
  {
    name: undefined,
    label: undefined,
    variant: 'glass',
    fieldClass: undefined,
  },
);

const model = defineModel<string>();

const attrs = useAttrs();
const isFileInput = computed(() => attrs.type === 'file');

// Merge the file input styling with any :ui passed from outside, so the caller's ui is not overwritten
const inputUi = computed(() => {
  const externalUi = attrs.ui as InputProps['ui'] | undefined;
  const ui = isFileInput.value ? { ...FILE_INPUT_UI, ...externalUi } : { ...externalUi };
  // A field error must not add Nuxt UI's highlight ring (see withoutHighlightRing)
  const base = typeof ui.base === 'string' ? ui.base : '';
  return { ...ui, base: (resolved: string) => `${withoutHighlightRing(resolved)} ${base}` };
});
</script>
