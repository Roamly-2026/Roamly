<!-- frontend/app/components/auth/views/VerifyEmailMobile.vue -->
<template>
  <div :class="LAYOUT_CONFIG.mobileAuthWrapper">
    <BaseCard>
      <div :class="TYPOGRAPHY_CONFIG.authTitleWrapper">
        <h1 :class="TYPOGRAPHY_CONFIG.authTitle">{{ UI_TEXT.auth.verifyHeading }}</h1>
        <p :class="TYPOGRAPHY_CONFIG.modalText">
          {{ ' ' + UI_TEXT.auth.verifyBeforeEmail + ' '
          }}<span :class="TYPOGRAPHY_CONFIG.modalInlineHighlight">{{ email }}</span
          >{{ UI_TEXT.auth.verifyAfterEmail + ' ' }}
        </p>
      </div>

      <div :class="LAYOUT_CONFIG.formWrapper">
        <OtpInput
          v-model="otp"
          variant="mobile"
          :error="!!error"
          :success="isVerified"
          :disabled="isVerifying || isVerified"
          @complete="emit('submit', $event)"
        />

        <div v-if="error" :class="TYPOGRAPHY_CONFIG.formStatusError">
          {{ getErrorMessage(error) }}
        </div>

        <div v-if="isVerified" :class="TYPOGRAPHY_CONFIG.formStatusSuccess">
          {{ ' ' + UI_TEXT.auth.verified + ' ' }}
        </div>

        <div :class="LAYOUT_CONFIG.singleButtonWrapper">
          <BaseButton
            :label="UI_TEXT.auth.verify"
            variant="actionOkButton"
            :class="LAYOUT_CONFIG.fullWidth"
            :loading="isVerifying"
            :disabled="otp.length !== OTP_LENGTH || isVerified"
            @click="emit('submit', otp)"
          />
        </div>

        <div :class="LAYOUT_CONFIG.divider" />

        <div :class="LAYOUT_CONFIG.cardContentCenter">
          <p :class="TYPOGRAPHY_CONFIG.captionMuted">{{ UI_TEXT.auth.noCode }}</p>
          <BaseButton
            :label="UI_TEXT.auth.resend"
            variant="plainButton"
            :class="TYPOGRAPHY_CONFIG.authResendBtn"
            :disabled="isResending || resendCooldown > 0 || isVerified"
            :loading="isResending"
            @click="emit('resend')"
          />
          <p v-if="resendCooldown > 0" :class="TYPOGRAPHY_CONFIG.captionMuted">
            {{ ' ' + UI_TEXT.auth.resendAvailable + ' ' }}{{ resendCooldown
            }}{{ UI_TEXT.auth.seconds + ' ' }}
          </p>
          <div v-if="resendSuccess" :class="TYPOGRAPHY_CONFIG.formStatusSuccess">
            {{ ' ' + UI_TEXT.auth.resent + ' ' }}
          </div>
          <div v-if="resendError" :class="TYPOGRAPHY_CONFIG.formStatusError">
            {{ getErrorMessage(resendError) }}
          </div>
        </div>
      </div>
    </BaseCard>

    <div :class="LAYOUT_CONFIG.singleButtonWrapper">
      <BaseButton
        to="/register"
        :label="UI_TEXT.auth.backToRegister"
        variant="actionAccentHeroButton"
        :class="LAYOUT_CONFIG.fullWidth"
      />
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, watch } from 'vue';
import { getErrorMessage } from '~/utils/error.utils';
import type { ApiError } from '~/types/apiError.type';

const props = defineProps<{
  email: string;
  isVerifying: boolean;
  isResending: boolean;
  isVerified: boolean;
  resendCooldown: number;
  resendSuccess: boolean;
  error: ApiError | Error | null | undefined;
  resendError: ApiError | Error | null | undefined;
}>();

const emit = defineEmits<{
  submit: [otp: string];
  resend: [];
}>();

const otp = ref('');

// Clear the code after a failed attempt, OtpInput then refocuses the first cell
watch(
  () => props.error,
  (newErr) => {
    if (newErr) otp.value = '';
  },
);
</script>
