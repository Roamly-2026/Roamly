// frontend/app/utils/schemas/passwordReset.schema.ts
import { z } from 'zod';
import { emailSchema, newPasswordSchema } from './common.schema';

export const forgotPasswordSchema = z.object({
  email: emailSchema,
});

export const resetPasswordSchema = z
  .object({
    otp: z
      .string({ message: UI_TEXT.validation.otpFormat })
      .regex(/^\d{6}$/, UI_TEXT.validation.otpFormat),
    newPassword: newPasswordSchema,
    repeatPassword: z.string({ message: UI_TEXT.validation.passwordsMismatch }).trim(),
  })
  .refine((data) => data.newPassword === data.repeatPassword, {
    message: UI_TEXT.validation.passwordsMismatch,
    path: ['repeatPassword'],
  });

export type ForgotPasswordFormState = z.infer<typeof forgotPasswordSchema>;
export type ResetPasswordFormState = z.infer<typeof resetPasswordSchema>;
