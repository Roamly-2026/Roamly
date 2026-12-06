import { z } from 'zod';
import { coordinatesSchema, groupUuidSchema } from '../shared/common.validation';

// incoming coordinates
export const locationUpdateSchema = coordinatesSchema;

export const groupUuidParamSchema = groupUuidSchema;

// location sharing on/off
export const toggleLocationSharingSchema = z
    .object({
        share_location: z.boolean({ error: 'share_location must be a boolean!' }),
        location_shared_until: z.iso
            .datetime('location_shared_until must be a valid date, use ISO format (YYYY-MM-DDTHH:MM:SS.MSZ)')
            .nullable()
            .optional(),
    })
    .refine(
        (data: { share_location: boolean; location_shared_until?: string | null }) => {
            if (data.share_location && data.location_shared_until) {
                return new Date(data.location_shared_until) > new Date();
            }
            return true;
        },
        {
            message: 'location_shared_until must be in the future!',
            path: ['location_shared_until'],
        },
    );

export const disableAllLocationSharingSchema = z
    .object({
        share_location: z.literal(false),
    });

export type LocationUpdateInput = z.infer<typeof locationUpdateSchema>;
export type ToggleLocationSharingSchema = z.infer<typeof toggleLocationSharingSchema>;
export type DisableAllLocationSharingSchema = z.infer<typeof disableAllLocationSharingSchema>;