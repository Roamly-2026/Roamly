<!-- frontend/app/pages/reset-password.vue -->
<template>
  <div>
    <ClientOnly>
      <template #fallback>
        <div class="min-h-screen flex items-center justify-center">
          <span class="opacity-50 font-medium">{{ UI_TEXT.common.loading }}</span>
        </div>
      </template>

      <ResetPasswordMobile
        v-if="isMobile"
        :email="email"
        :is-loading="resetMutation.isLoading.value"
        :is-resending="resendMutation.isLoading.value"
        :is-reset="isReset"
        :resend-cooldown="resendCooldown"
        :error="resetMutation.error.value"
        :resend-error="resendMutation.error.value"
        @submit="handleReset"
        @resend="handleResend"
      />
      <ResetPasswordDesktop
        v-else
        :email="email"
        :is-loading="resetMutation.isLoading.value"
        :is-resending="resendMutation.isLoading.value"
        :is-reset="isReset"
        :resend-cooldown="resendCooldown"
        :error="resetMutation.error.value"
        :resend-error="resendMutation.error.value"
        @submit="handleReset"
        @resend="handleResend"
      />
    </ClientOnly>
  </div>
</template>

<script setup lang="ts">
/* --- IMPORTS --- */
import { ref, onMounted, onUnmounted } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { useScreenSize } from '~/composables/useScreenSize';
import { useForgotPasswordMutation, useResetPasswordMutation } from '~/queries/auth.mutation';
import type { ResetPasswordFormState } from '~/utils/schemas/passwordReset.schema';

/* --- PAGE CONFIGURATION ---
 * Without an email there is nothing to reset, so the user is sent to request a code first.
 */
definePageMeta({
  layout: 'auth',
  middleware: [
    'guest',
    (to) => {
      if (!to.query.email) return navigateTo('/forgot-password');
    },
  ],
});

/* --- COMPOSABLES --- */
const { isMobile } = useScreenSize();
const route = useRoute();
const router = useRouter();

/* --- EMAIL FROM QUERY PARAM ---
 * forgot-password.vue passes ?email=... when it redirects here.
 */
const email = route.query.email as string;

/* --- STATE --- */
const isReset = ref(false);

/* --- RESEND COOLDOWN (30 s) ---
 * Starts on load as well, because the forgot password page has just sent a code.
 */
const RESEND_COOLDOWN_SECONDS = 30;
const resendCooldown = ref(0);
let cooldownInterval: ReturnType<typeof setInterval> | null = null;

const startCooldown = () => {
  resendCooldown.value = RESEND_COOLDOWN_SECONDS;
  cooldownInterval = setInterval(() => {
    resendCooldown.value -= 1;
    if (resendCooldown.value <= 0) {
      clearInterval(cooldownInterval!);
      cooldownInterval = null;
    }
  }, 1000);
};

onMounted(startCooldown);

onUnmounted(() => {
  if (cooldownInterval) clearInterval(cooldownInterval);
});

/* --- MUTATIONS ---
 * Keep the full mutation objects — never destructure isLoading/error,
 * as they are reactive Refs that lose their reference when unboxed.
 */
const resetMutation = useResetPasswordMutation({
  onSuccess: () => {
    isReset.value = true;
    // Give the user a moment to see the success message before navigating
    setTimeout(() => router.push('/login'), 1500);
  },
});

const resendMutation = useForgotPasswordMutation({
  onSuccess: () => startCooldown(),
});

/* --- HANDLERS --- */
const handleReset = (data: ResetPasswordFormState) => {
  resetMutation.mutate({ email, otp: data.otp, newPassword: data.newPassword });
};

const handleResend = () => {
  if (resendCooldown.value > 0 || resendMutation.isLoading.value) return;
  resendMutation.mutate(email);
};
</script>
