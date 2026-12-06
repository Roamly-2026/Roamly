// frontend/app/utils/schemas/roles.schema.ts
import { z } from 'zod';
import { PERMISSION_VALUES, ROLES_UI_TEXT } from '~/utils/constants/roles.constants';

export const permissionSchema = z.enum(PERMISSION_VALUES, {
  message: ROLES_UI_TEXT.validation.invalidPermission,
});

export const permissionListSchema = z
  .array(permissionSchema)
  .refine((permissions) => new Set(permissions).size === permissions.length, {
    message: ROLES_UI_TEXT.validation.duplicatePermissions,
  });

export const roleNameSchema = z
  .string({ message: ROLES_UI_TEXT.validation.roleNameRequired })
  .trim()
  .min(2, ROLES_UI_TEXT.validation.roleNameMin)
  .max(64, ROLES_UI_TEXT.validation.roleNameMax);

export const createRoleSchema = z.object({
  name: roleNameSchema,
  permissions: permissionListSchema,
});

export type CreateRoleFormState = z.infer<typeof createRoleSchema>;

export const updateRoleSchema = createRoleSchema
  .partial()
  .refine((data) => data.name !== undefined || data.permissions !== undefined, {
    message: ROLES_UI_TEXT.validation.roleUpdateRequired,
    path: ['name'],
  });

export type UpdateRoleFormState = z.infer<typeof updateRoleSchema>;
