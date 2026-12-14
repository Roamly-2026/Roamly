import { z } from 'zod';
import * as FILE_CONSTANTS from '../../constants/files.constants';
import { groupUuidSchema } from '../shared/common.validation';

const parseTagsArray = (val: unknown): unknown => {
  if (Array.isArray(val)) return val;
  if (typeof val === 'string') {
    const trimmed = val.trim();
    if (trimmed === '') return [];
    if (trimmed.startsWith('[')) {
      try {
        return JSON.parse(trimmed);
      } catch {
        return val;
      }
    }
    return trimmed
      .split(',')
      .map((t: string) => t.trim())
      .filter(Boolean);
  }
  return val;
};

const tagsValidation = z.preprocess(
  parseTagsArray,
  z
    .array(
      z.string().trim().min(1, 'Tag cannot be empty!').max(32, 'Tag cannot exceed 32 characters!'),
    )
    .optional(),
);

const privateDocumentTypesArray = Object.values(FILE_CONSTANTS.PRIVATE_DOCUMENT_TYPES) as [
  string,
  ...string[],
];

const uploadedFileFields = {
  file_key: z.string().trim().min(1, 'File key is required!'),
  file_name: z
    .string()
    .trim()
    .min(1, 'File name is required!')
    .max(FILE_CONSTANTS.MAX_FILE_NAME_LENGTH, 'File name can not be longer than 255 characters!'),
};

const optionalUploadedFileFields = {
  file_key: z.string().trim().min(1).optional(),
  file_name: z.string().trim().min(1).max(FILE_CONSTANTS.MAX_FILE_NAME_LENGTH).optional(),
};

const validateOptionalFilePair = (data: { file_key?: string; file_name?: string }): boolean =>
  Boolean(data.file_key) === Boolean(data.file_name);

export const privateDocumentDataSchema = z
  .object({
    ...uploadedFileFields,

    document_type: z.enum(privateDocumentTypesArray, {
      message: `Document type is required and must be one of: ${privateDocumentTypesArray.join(', ')}!`,
    }),

    issue_date: z.iso.date('Invalid date format! Use ISO format (YYYY-MM-DD)').optional(),

    expiry_date: z.iso.date('Invalid date format! Use ISO format (YYYY-MM-DD)').optional(),
  })
  .refine(
    (data: { issue_date?: string; expiry_date?: string }) => {
      if (data.issue_date && data.expiry_date) {
        return new Date(data.expiry_date) > new Date(data.issue_date);
      }

      return true;
    },
    {
      message: 'Expiry date must be after the issue date!',
      path: ['expiry_date'],
    },
  );

export const privateDocumentUpdateSchema = z
  .object({
    ...optionalUploadedFileFields,

    document_type: z
      .enum(privateDocumentTypesArray, {
        message: `Document type must be one of: ${privateDocumentTypesArray.join(', ')}!`,
      })
      .optional(),

    issue_date: z.iso.date('Invalid date format! Use ISO format (YYYY-MM-DD)').optional(),

    expiry_date: z.iso.date('Invalid date format! Use ISO format (YYYY-MM-DD)').optional(),
  })
  .refine(
    (data: { issue_date?: string; expiry_date?: string }) => {
      if (data.issue_date && data.expiry_date) {
        return new Date(data.expiry_date) > new Date(data.issue_date);
      }

      return true;
    },
    {
      message: 'Expiry date must be after the issue date!',
      path: ['expiry_date'],
    },
  )
  .refine(validateOptionalFilePair, {
    message: 'file_key and file_name must be provided together!',
    path: ['file_key'],
  });

export const fileIdValidationSchema = z.object({
  fileId: z.string().regex(/^\d+$/, 'File ID must be a valid number!'),
});

export const groupUuidValidationSchema = groupUuidSchema;

export const sharingUpdateSchema = z.object({
  audience: z.enum(FILE_CONSTANTS.DOCUMENT_AUDIENCE),
});

export const groupDocumentDataSchema = z
  .object({
    ...uploadedFileFields,

    tags: tagsValidation,

    issue_date: z.iso.date('Invalid date format! Use ISO format (YYYY-MM-DD)').optional(),

    expiry_date: z.iso.date('Invalid date format! Use ISO format (YYYY-MM-DD)').optional(),
  })
  .refine(
    (data: { issue_date?: string; expiry_date?: string }) => {
      if (data.issue_date && data.expiry_date) {
        return new Date(data.expiry_date) > new Date(data.issue_date);
      }

      return true;
    },
    {
      message: 'Expiry date must be after the issue date!',
      path: ['expiry_date'],
    },
  );

const parseJsonArray = (val: unknown): unknown => {
  if (typeof val === 'string') {
    if (val.trim() === '') return [];
    try {
      return JSON.parse(val);
    } catch {
      // Return original malformed string so Zod rejects it as non-array
      return val;
    }
  }
  return val;
};

const groupMediaUploadFields = {
  description: z.preprocess(
    (val: unknown): unknown => (val === '' ? undefined : val),
    z.string().trim().max(512, 'Description can not be longer than 512 characters!').optional(),
  ),

  taken_at: z.preprocess(
    (val: unknown): unknown => (val === '' ? undefined : val),
    z.iso.datetime('Invalid date format! Use ISO format (YYYY-MM-DDTHH:MM:SS.MSZ)').optional(),
  ),

  location_name: z.preprocess(
    (val: unknown): unknown => (val === '' ? undefined : val),
    z.string().trim().max(255).optional(),
  ),

  latitude: z.preprocess(
    (val: unknown): unknown =>
      val === undefined || val === '' || val === null ? undefined : Number(val),
    z
      .number()
      .min(-90, 'Latitude must be between -90 and 90')
      .max(90, 'Latitude must be between -90 and 90')
      .optional(),
  ),

  longitude: z.preprocess(
    (val: unknown): unknown =>
      val === undefined || val === '' || val === null ? undefined : Number(val),
    z
      .number()
      .min(-180, 'Longitude must be between -180 and 180')
      .max(180, 'Longitude must be between -180 and 180')
      .optional(),
  ),

  tagged_user_uuids: z.preprocess(
    parseJsonArray,
    z.array(z.string().uuid('Invalid user UUID format!')).optional(),
  ),
  tags: tagsValidation,
};

const groupMediaUpdateFields = {
  description: z
    .string()
    .trim()
    .max(512, 'Description can not be longer than 512 characters!')
    .optional(),

  taken_at: z
    .union([
      z.literal(''),
      z.iso.datetime('Invalid date format! Use ISO format (YYYY-MM-DDTHH:MM:SS.MSZ)'),
    ])
    .optional(),

  location_name: z.string().trim().max(255).optional(),

  latitude: z.preprocess(
    (val: unknown): unknown =>
      val === undefined ? undefined : val === '' || val === null ? null : Number(val),
    z
      .number()
      .min(-90, 'Latitude must be between -90 and 90')
      .max(90, 'Latitude must be between -90 and 90')
      .nullable()
      .optional(),
  ),

  longitude: z.preprocess(
    (val: unknown): unknown =>
      val === undefined ? undefined : val === '' || val === null ? null : Number(val),
    z
      .number()
      .min(-180, 'Longitude must be between -180 and 180')
      .max(180, 'Longitude must be between -180 and 180')
      .nullable()
      .optional(),
  ),

  tagged_user_uuids: z.preprocess(
    parseJsonArray,
    z.array(z.string().uuid('Invalid user UUID format!')).optional(),
  ),
  tags: tagsValidation,
};

const validateCoordinates = (data: {
  latitude?: number | null;
  longitude?: number | null;
}): boolean => {
  const hasLat = data.latitude !== undefined && data.latitude !== null;
  const hasLng = data.longitude !== undefined && data.longitude !== null;
  return hasLat === hasLng;
};

export const groupMediaDataSchema = z
  .object({
    ...groupMediaUploadFields,
    ...uploadedFileFields,
  })
  .refine(validateCoordinates, {
    message: 'Latitude and longitude must be provided together!',
    path: ['latitude'],
  });

export const groupMediaUpdateSchema = z
  .object({
    ...groupMediaUpdateFields,
    ...optionalUploadedFileFields,
  })
  .partial()
  .refine(validateCoordinates, {
    message: 'Latitude and longitude must be provided together!',
    path: ['latitude'],
  })
  .refine(validateOptionalFilePair, {
    message: 'file_key and file_name must be provided together!',
    path: ['file_key'],
  });

export const groupDocumentUpdateSchema = z
  .object({
    ...optionalUploadedFileFields,

    tags: tagsValidation,

    issue_date: z.iso.date('Invalid date format! Use ISO format (YYYY-MM-DD)').optional(),

    expiry_date: z.iso.date('Invalid date format! Use ISO format (YYYY-MM-DD)').optional(),
  })
  .refine(
    (data: { issue_date?: string; expiry_date?: string }) => {
      if (data.issue_date && data.expiry_date) {
        return new Date(data.expiry_date) > new Date(data.issue_date);
      }

      return true;
    },
    {
      message: 'Expiry date must be after the issue date!',
      path: ['expiry_date'],
    },
  )
  .refine(validateOptionalFilePair, {
    message: 'file_key and file_name must be provided together!',
    path: ['file_key'],
  });

export const paginatedQuerySchema = z.object({
  limit: z.coerce
    .number({ message: 'limit parameter must be a number!' })
    .int('limit parameter must be an integer!')
    .min(1, 'limit parameter must be greater than or equal to 1!')
    .max(50, 'limit parameter must be less than or equal to 50!')
    .default(15),

  cursor: z.preprocess(
    (val: unknown) => (val === undefined || val === '' ? undefined : Number(val)),
    z
      .number({ message: 'Invalid cursor format! Cursor must be a valid number!' })
      .int('cursor parameter must be an integer!')
      .min(1, 'cursor parameter must be greater than or equal to 1!')
      .optional(),
  ),

  type: z
    .enum([FILE_CONSTANTS.GROUP_FILE_TYPE.DOCUMENT, FILE_CONSTANTS.GROUP_FILE_TYPE.MEDIA_FILE])
    .optional(),

  query: z.string().trim().min(1).optional(),

  tags: tagsValidation,
});

export const documentUrlQuerySchema = z.object({
  type: z
    .enum([FILE_CONSTANTS.URL_TYPE.VIEW, FILE_CONSTANTS.URL_TYPE.DOWNLOAD], {
      message: 'Url type must be either view or download!',
    })
    .default(FILE_CONSTANTS.URL_TYPE.VIEW),
});

export const getAllFilterQuerySchema = z.object({
  documentType: z.enum(privateDocumentTypesArray).optional(),

  targetUserUuid: z.uuid('Target user query param must be a valid uuid!').optional(),
});

const fileNameField = z
  .string()
  .trim()
  .min(1, 'File name is required!')
  .max(
    FILE_CONSTANTS.MAX_FILE_NAME_LENGTH,
    `File name can not be longer than ${FILE_CONSTANTS.MAX_FILE_NAME_LENGTH} characters!`,
  );

const createFileSizeField = (maxSizeBytes: number): z.ZodNumber =>
  z
    .number({ message: 'File size must be a number!' })
    .int('File size must be an integer!')
    .positive('File size must be greater than 0!')
    .max(maxSizeBytes, `File size cannot exceed ${maxSizeBytes / (1024 * 1024)}MB!`);

export const presignPrivateDocumentSchema = z.object({
  file_name: fileNameField,
  mime_type: z.enum(FILE_CONSTANTS.ALLOWED_DOCUMENT_MIME_TYPES, {
    message: `Invalid document type! Allowed: ${FILE_CONSTANTS.ALLOWED_DOCUMENT_MIME_TYPES.join(', ')}`,
  }),
  file_size: createFileSizeField(FILE_CONSTANTS.MAX_DOCUMENT_SIZE),
  document_type: z.enum(privateDocumentTypesArray).optional(),
});

export const presignGroupDocumentSchema = z.object({
  file_name: fileNameField,
  mime_type: z.enum(FILE_CONSTANTS.ALLOWED_DOCUMENT_MIME_TYPES, {
    message: `Invalid document type! Allowed: ${FILE_CONSTANTS.ALLOWED_DOCUMENT_MIME_TYPES.join(', ')}`,
  }),
  file_size: createFileSizeField(FILE_CONSTANTS.MAX_DOCUMENT_SIZE),
});

export const presignGroupMediaSchema = z.object({
  file_name: fileNameField,
  mime_type: z.enum(FILE_CONSTANTS.ALLOWED_MEDIA_MIME_TYPES, {
    message: `Invalid media file type! Allowed: ${FILE_CONSTANTS.ALLOWED_MEDIA_MIME_TYPES.join(', ')}`,
  }),
  file_size: createFileSizeField(FILE_CONSTANTS.MAX_MEDIA_SIZE),
});

export type PaginatedFilesQuery = z.infer<typeof paginatedQuerySchema>;
export type SharedDocumentsFilter = z.infer<typeof getAllFilterQuerySchema>;
