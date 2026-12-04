<!-- frontend/app/components/auth/views/ForgotPasswordMobile.vue -->
<template>
  <div :class="LAYOUT_CONFIG.mobileAuthWrapper">
    <BaseCard>
      <div :class="TYPOGRAPHY_CONFIG.authTitleWrapper">
        <h1 :class="TYPOGRAPHY_CONFIG.authTitle">
          {{ UI_TEXT.auth.forgotPasswordHeading }}
        </h1>
        <p :class="TYPOGRAPHY_CONFIG.modalText">
          {{ UI_TEXT.auth.forgotPasswordDescription }}
        </p>
      </div>

      <UForm
        :schema="forgotPasswordSchema"
        :state="form"
        :class="LAYOUT_CONFIG.formWrapper"
        @submit="onSubmit"
      >
        <BaseInput
          v-model="form.email"
          name="email"
          :label="UI_TEXT.auth.emailLabel"
          type="email"
          :placeholder="UI_TEXT.auth.emailPlaceholder"
          :ui="{ base: SPACING_TOKENS.pxImportant.md }"
        />

        <div v-if="error" :class="TYPOGRAPHY_CONFIG.formStatusError">
          {{ getErrorMessage(error) }}
        </div>

        <div :class="[LAYOUT_CONFIG.modalActions, SPACING_TOKENS.mt.md, SPACING_TOKENS.pt.md]">
          <BaseButton
            :label="UI_TEXT.common.cancel"
            variant="actionCancelButton"
            :disabled="isLoading"
            :class="LAYOUT_CONFIG.fullWidth"
            @click="clearForm"
          />
          <BaseButton
            type="submit"
            :label="UI_TEXT.auth.sendCode"
            variant="actionOkButton"
            :class="LAYOUT_CONFIG.fullWidth"
            :loading="isLoading"
          />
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
import { reactive } from 'vue';
import type { FormSubmitEvent } from '#ui/types';
import {
  forgotPasswordSchema,
  type ForgotPasswordFormState,
} from '~/utils/schemas/passwordReset.schema';
import { getErrorMessage } from '~/utils/error.utils';
import type { ApiError } from '~/types/apiError.type';

const props = defineProps<{
  initialEmail: string;
  isLoading: boolean;
  error: ApiError | Error | null | undefined;
}>();

const emit = defineEmits<{
  (e: 'submit', data: ForgotPasswordFormState): void;
}>();

const form = reactive<ForgotPasswordFormState>({
  email: props.initialEmail,
});

const clearForm = () => {
  Object.assign(form, { email: '' });
};

const onSubmit = (event: FormSubmitEvent<ForgotPasswordFormState>) => {
  emit('submit', event.data);
};
</script>
