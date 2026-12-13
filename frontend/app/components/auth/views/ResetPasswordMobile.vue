<!-- frontend/app/components/auth/views/ResetPasswordMobile.vue -->
<template>
  <div :class="LAYOUT_CONFIG.mobileAuthWrapper">
    <BaseCard>
      <div :class="TYPOGRAPHY_CONFIG.authTitleWrapper">
        <h1 :class="TYPOGRAPHY_CONFIG.authTitle">{{ UI_TEXT.auth.resetPasswordHeading }}</h1>
        <p :class="TYPOGRAPHY_CONFIG.modalText">
          {{ ' ' + UI_TEXT.auth.resetBeforeEmail + ' '
          }}<span :class="TYPOGRAPHY_CONFIG.modalInlineHighlight">{{ email }}</span
          >{{ UI_TEXT.auth.resetAfterEmail + ' ' }}
        </p>
      </div>

      <UForm
        :schema="resetPasswordSchema"
        :state="form"
        :class="LAYOUT_CONFIG.formWrapper"
        @submit="onSubmit"
      >
        <!-- tells the password manager which account the new password belongs to -->
        <input type="email" :value="email" autocomplete="username" hidden readonly />

        <UFormField name="otp" :label="UI_TEXT.auth.codeLabel">
          <template #default="{ error: fieldError }">
            <OtpInput
              v-model="form.otp"
              variant="mobile"
              :error="!!fieldError || !!error"
              :success="isReset"
              :disabled="isLoading || isReset"
            />
          </template>
        </UFormField>

        <BaseInput
          v-model="form.newPassword"
          name="newPassword"
          :label="UI_TEXT.auth.newPasswordLabel"
          type="password"
          autocomplete="new-password"
          :placeholder="UI_TEXT.auth.passwordPlaceholder"
          :ui="{ base: SPACING_TOKENS.pxImportant.md }"
        />

        <BaseInput
          v-model="form.repeatPassword"
          name="repeatPassword"
          :label="UI_TEXT.auth.repeatNewPasswordLabel"
          type="password"
          autocomplete="new-password"
          :placeholder="UI_TEXT.auth.passwordPlaceholder"
          :ui="{ base: SPACING_TOKENS.pxImportant.md }"
        />

        <div v-if="error" :class="TYPOGRAPHY_CONFIG.formStatusError">
          {{ getErrorMessage(error) }}
        </div>
        <div v-if="isReset" :class="TYPOGRAPHY_CONFIG.formStatusSuccess">
          {{ UI_TEXT.auth.passwordResetSuccess }}
        </div>

        <div :class="[LAYOUT_CONFIG.modalActions, SPACING_TOKENS.mt.md, SPACING_TOKENS.pt.md]">
          <BaseButton
            :label="UI_TEXT.common.cancel"
            variant="actionCancelButton"
            :disabled="isLoading || isReset"
            :class="LAYOUT_CONFIG.fullWidth"
            @click="clearForm"
          />
          <BaseButton
            type="submit"
            :label="UI_TEXT.auth.resetPassword"
            variant="actionOkButton"
            :class="LAYOUT_CONFIG.fullWidth"
            :loading="isLoading"
            :disabled="isReset"
          />
        </div>

        <div :class="LAYOUT_CONFIG.divider" />

        <div :class="LAYOUT_CONFIG.cardContentCenter">
          <p :class="TYPOGRAPHY_CONFIG.captionMuted">{{ UI_TEXT.auth.noCode }}</p>
          <BaseButton
            :label="UI_TEXT.auth.resend"
            variant="plainButton"
            :class="TYPOGRAPHY_CONFIG.authResendBtn"
            :disabled="isResending || resendCooldown > 0 || isReset"
            :loading="isResending"
            @click="emit('resend')"
          />
          <p v-if="resendCooldown > 0" :class="TYPOGRAPHY_CONFIG.captionMuted">
            {{ ' ' + UI_TEXT.auth.resendAvailable + ' ' }}{{ resendCooldown
            }}{{ UI_TEXT.auth.seconds + ' ' }}
          </p>
          <div v-if="resendError" :class="TYPOGRAPHY_CONFIG.formStatusError">
            {{ getErrorMessage(resendError) }}
          </div>
        </div>
      </UForm>
    </BaseCard>

    <div :class="LAYOUT_CONFIG.singleButtonWrapper">
      <BaseButton
        to="/login"
        :label="UI_TEXT.auth.backToLogin"
        variant="actionAccentHeroButton"
        :class="LAYOUT_CONFIG.fullWidth"
      />
    </div>
  </div>
</template>

<script setup lang="ts">
import { reactive, watch } from 'vue';
import type { FormSubmitEvent } from '#ui/types';
import {
  resetPasswordSchema,
  type ResetPasswordFormState,
} from '~/utils/schemas/passwordReset.schema';
import { getErrorMessage } from '~/utils/error.utils';
import type { ApiError } from '~/types/apiError.type';

const props = defineProps<{
  email: string;
  isLoading: boolean;
  isResending: boolean;
  isReset: boolean;
  resendCooldown: number;
  error: ApiError | Error | null | undefined;
  resendError: ApiError | Error | null | undefined;
}>();

const emit = defineEmits<{
  (e: 'submit', data: ResetPasswordFormState): void;
  (e: 'resend'): void;
}>();

const form = reactive<ResetPasswordFormState>({
  otp: '',
  newPassword: '',
  repeatPassword: '',
});

const clearForm = () => {
  Object.assign(form, { otp: '', newPassword: '', repeatPassword: '' });
};

const onSubmit = (event: FormSubmitEvent<ResetPasswordFormState>) => {
  emit('submit', event.data);
};

// Clear only the code after a failed attempt, so the user does not have to retype the passwords
watch(
  () => props.error,
  (newErr) => {
    if (newErr) form.otp = '';
  },
);
</script>
