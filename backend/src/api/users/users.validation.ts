import parsePhoneNumberFromString from 'libphonenumber-js';
import { z } from 'zod';
import { emailSchema, newPasswordSchema, usernameSchema } from '../shared/common.validation';
import {
  BACKGROUND_TYPES,
  COLOR_MODES,
  PRESET_BACKGROUNDS,
  THEME_PALETTES,
} from '../../constants/theme.constants';
import { UpdateProfileInput } from '../../types/users.types';
import * as FILE_CONSTANTS from '../../constants/files.constants';

export const updateProfileScheme: z.ZodType<UpdateProfileInput> = z.object({
  username: usernameSchema.optional(),
  email: emailSchema.optional(),

  phone_number: z
    .string()
    .transform((val: string, ctx: z.RefinementCtx) => {
      const phoneNumber = parsePhoneNumberFromString(val);

      if (!phoneNumber || !phoneNumber.isValid()) {
        ctx.addIssue({
          code: 'custom',
          message: 'Invalid phone number! Regional code must be included (e.g. +40)',
        });

        return z.NEVER;
      }

      // returns the value with the regional code included (+40...)
      return phoneNumber.number;
    })
    .optional(),
});

export const changePasswordScheme = z.object({
  oldPassword: z.string({ message: 'Old password is required!' }),
  newPassword: newPasswordSchema,
});

export const updateThemePreferencesSchema = z
  .object({
    theme_palette: z
      .enum([
        THEME_PALETTES.DEFAULT,
        THEME_PALETTES.FOREST,
        THEME_PALETTES.OCEAN,
        THEME_PALETTES.MINIMAL,
      ])
      .optional(),
    color_mode: z.enum([COLOR_MODES.LIGHT, COLOR_MODES.DARK, COLOR_MODES.SYSTEM]).optional(),
    // 'custom' is set only by the upload endpoint, so the stored value is always a key we created.
    background_type: z
      .enum([BACKGROUND_TYPES.SYSTEM, BACKGROUND_TYPES.NONE, BACKGROUND_TYPES.PRESET])
      .optional(),
    background_value: z.string().trim().max(2048).nullable().optional(),
  })
  .refine(
    (data: { background_type?: string; background_value?: string | null }) =>
      data.background_value === undefined || data.background_type !== undefined,
    {
      message: 'background_value can only be sent together with background_type!',
      path: ['background_value'],
    },
  )
  .refine(
    (data: { background_type?: string; background_value?: string | null }) => {
      if (data.background_type === BACKGROUND_TYPES.PRESET) {
        return (
          typeof data.background_value === 'string' &&
          (PRESET_BACKGROUNDS as readonly string[]).includes(data.background_value)
        );
      }
      return true;
    },
    {
      message: `Invalid preset background! Allowed values: ${PRESET_BACKGROUNDS.join(', ')}`,
      path: ['background_value'],
    },
  );

const createImagePresignSchema = (maxSizeBytes: number): z.ZodType =>
  z.object({
    file_name: z
      .string()
      .trim()
      .min(1, 'File name is required!')
      .max(
        FILE_CONSTANTS.MAX_FILE_NAME_LENGTH,
        `File name can not be longer than ${FILE_CONSTANTS.MAX_FILE_NAME_LENGTH} characters!`,
      ),
    mime_type: z.enum(FILE_CONSTANTS.ALLOWED_IMAGE_MIME_TYPES, {
      message: `Invalid image type! Allowed: ${FILE_CONSTANTS.ALLOWED_IMAGE_MIME_TYPES.join(', ')}`,
    }),
    file_size: z
      .number({ message: 'File size must be a number!' })
      .int('File size must be an integer!')
      .positive('File size must be greater than 0!')
      .max(maxSizeBytes, `File size cannot exceed ${maxSizeBytes / (1024 * 1024)}MB!`),
  });

export const presignProfilePictureSchema = createImagePresignSchema(
  FILE_CONSTANTS.MAX_PROFILE_PICTURE_SIZE,
);

export const presignBackgroundImageSchema = createImagePresignSchema(
  FILE_CONSTANTS.MAX_BACKGROUND_IMAGE_SIZE,
);

export const confirmUploadedImageSchema = z.object({
  file_key: z.string().trim().min(1, 'File key is required!'),
});
