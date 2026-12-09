// frontend/app/utils/schemas/roles.schema.ts
import { z } from 'zod';
import { PERMISSION_VALUES } from '~/utils/constants/roles.constants';

export const permissionSchema = z.enum(PERMISSION_VALUES, {
  message: UI_TEXT.roles.validation.invalidPermission,
});

export const permissionListSchema = z
  .array(permissionSchema)
  .refine((permissions) => new Set(permissions).size === permissions.length, {
    message: UI_TEXT.roles.validation.duplicatePermissions,
  });

export const roleNameSchema = z
  .string({ message: UI_TEXT.roles.validation.roleNameRequired })
  .trim()
  .min(2, UI_TEXT.roles.validation.roleNameMin)
  .max(64, UI_TEXT.roles.validation.roleNameMax);

export const createRoleSchema = z.object({
  name: roleNameSchema,
  permissions: permissionListSchema,
});

export type CreateRoleFormState = z.infer<typeof createRoleSchema>;

export const updateRoleSchema = createRoleSchema
  .partial()
  .refine((data) => data.name !== undefined || data.permissions !== undefined, {
    message: UI_TEXT.roles.validation.roleUpdateRequired,
    path: ['name'],
  });

export type UpdateRoleFormState = z.infer<typeof updateRoleSchema>;
