<!-- frontend/app/components/auth/OtpInput.vue -->
<template>
  <div :class="LAYOUT_CONFIG.actionGroupCenter">
    <input
      v-for="(_, i) in otpCells"
      :key="i"
      :ref="(el) => setRef(el, i)"
      v-model="otpCells[i]"
      type="text"
      inputmode="numeric"
      autocomplete="one-time-code"
      :class="[
        OTP_INPUT_CONFIG[variant],
        error ? OTP_INPUT_CONFIG.error : '',
        success ? OTP_INPUT_CONFIG.success : '',
      ]"
      :disabled="disabled"
      @input="onInput(i, $event)"
      @keydown="onKeydown(i, $event)"
      @paste="onPaste"
      @focus="($event.target as HTMLInputElement).select()"
    />
  </div>
</template>

<script setup lang="ts">
import { reactive, ref, computed, watch } from 'vue';

withDefaults(
  defineProps<{
    variant?: 'desktop' | 'mobile';
    disabled?: boolean;
    error?: boolean;
    success?: boolean;
  }>(),
  {
    variant: 'desktop',
    disabled: false,
    error: false,
    success: false,
  },
);

const emit = defineEmits<{
  complete: [otp: string];
}>();

const model = defineModel<string>({ default: '' });

const otpCells = reactive<string[]>(Array(OTP_LENGTH).fill(''));
const inputRefs = ref<(HTMLInputElement | null)[]>(Array(OTP_LENGTH).fill(null));

const setRef = (el: unknown, i: number) => {
  inputRefs.value[i] = el as HTMLInputElement | null;
};

const otpValue = computed(() => otpCells.join(''));
const isOtpComplete = computed(
  () => otpValue.value.length === OTP_LENGTH && otpCells.every((c) => c !== ''),
);

const focusCell = (index: number) => {
  inputRefs.value[index]?.focus();
};

// Pushes the cells to v-model and emits complete once every cell is filled
const syncModel = () => {
  model.value = otpValue.value;

  if (isOtpComplete.value) {
    emit('complete', otpValue.value);
  }
};

// Writes a whole code into the cells (paste or browser OTP autofill)
const fillCode = (digits: string) => {
  digits
    .slice(0, OTP_LENGTH)
    .split('')
    .forEach((char, i) => {
      otpCells[i] = char;
    });
  focusCell(Math.min(digits.length, OTP_LENGTH - 1));

  syncModel();
};

// Sanitizes input to a single digit and auto-advances focus
// A whole code arriving in one cell (browser OTP autofill) is spread across the cells.
const onInput = (index: number, event: Event) => {
  const target = event.target as HTMLInputElement;
  const digits = target.value.replace(/\D/g, '');

  if (digits.length >= OTP_LENGTH) {
    fillCode(digits);
    return;
  }

  const val = digits.slice(-1);
  otpCells[index] = val;

  if (val && index < OTP_LENGTH - 1) {
    focusCell(index + 1);
  }

  syncModel();
};

// Handles keyboard navigation (Arrow keys) and sequential deletion (Backspace) across OTP inputs
const onKeydown = (index: number, event: KeyboardEvent) => {
  if (event.key === 'Backspace') {
    if (otpCells[index]) {
      otpCells[index] = '';
    } else if (index > 0) {
      otpCells[index - 1] = '';
      focusCell(index - 1);
    }
    event.preventDefault();
    syncModel();
  } else if (event.key === 'ArrowLeft' && index > 0) {
    focusCell(index - 1);
    event.preventDefault();
  } else if (event.key === 'ArrowRight' && index < OTP_LENGTH - 1) {
    focusCell(index + 1);
    event.preventDefault();
  }
};

// Extracts numeric characters from clipboard data and distributes them across cells
const onPaste = (event: ClipboardEvent) => {
  event.preventDefault();
  const pasted = event.clipboardData?.getData('text') ?? '';
  const digits = pasted.replace(/\D/g, '');

  fillCode(digits);
};

// The parent can clear the code (e.g. after a failed attempt): reset the cells and refocus the first one
watch(model, (value) => {
  if (value === otpValue.value) return;

  otpCells.forEach((_, i) => {
    otpCells[i] = value[i] ?? '';
  });

  if (!value) focusCell(0);
});
</script>
