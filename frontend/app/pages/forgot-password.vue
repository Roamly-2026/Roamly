<!-- frontend/app/pages/forgot-password.vue -->
<template>
  <div>
    <ClientOnly>
      <template #fallback>
        <div class="min-h-screen flex items-center justify-center">
          <span class="opacity-50 font-medium">{{ UI_TEXT.common.loading }}</span>
        </div>
      </template>

      <ForgotPasswordMobile
        v-if="isMobile"
        :initial-email="initialEmail"
        :is-loading="forgotMutation.isLoading.value"
        :error="forgotMutation.error.value"
        @submit="handleSubmit"
      />
      <ForgotPasswordDesktop
        v-else
        :initial-email="initialEmail"
        :is-loading="forgotMutation.isLoading.value"
        :error="forgotMutation.error.value"
        @submit="handleSubmit"
      />
    </ClientOnly>
  </div>
</template>

<script setup lang="ts">
/* --- IMPORTS --- */
import { useRoute, useRouter } from 'vue-router';
import { useScreenSize } from '~/composables/useScreenSize';
import { useForgotPasswordMutation } from '~/queries/auth.mutation';
import type { ForgotPasswordFormState } from '~/utils/schemas/passwordReset.schema';

/* --- PAGE CONFIGURATION --- */
definePageMeta({ layout: 'auth', middleware: ['guest'] });

/* --- COMPOSABLES --- */
const { isMobile } = useScreenSize();
const route = useRoute();
const router = useRouter();

/* --- EMAIL FROM QUERY PARAM ---
 * The login page passes ?email=... if the user already typed it there.
 */
const initialEmail = (route.query.email as string) ?? '';

/* --- STATE: track the submitted email so we can forward it to the reset page --- */
let pendingEmail = '';

/* --- API MUTATIONS --- */
// Keep the whole mutation object — never destructure isLoading/error out of it
const forgotMutation = useForgotPasswordMutation({
  onSuccess: () => {
    router.push({ path: '/reset-password', query: { email: pendingEmail } });
  },
});

/* --- EVENT HANDLERS --- */
const handleSubmit = (data: ForgotPasswordFormState) => {
  pendingEmail = data.email;
  forgotMutation.mutate(data.email);
};
</script>
