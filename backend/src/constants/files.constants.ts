import { DocumentAudience } from '@prisma/client';

export const OWNERSHIP = {
  PRIVATE: 'PRIVATE',
  GROUP: 'GROUP',
} as const;

export type Ownership = (typeof OWNERSHIP)[keyof typeof OWNERSHIP];

export const BUCKET_FOLDER_NAME = {
  DOCUMENT: 'document',
  GROUP_FILES: 'group_files',
  PROFILES: 'profiles',
  BACKGROUNDS: 'backgrounds',
} as const;

export type BucketFolderName = (typeof BUCKET_FOLDER_NAME)[keyof typeof BUCKET_FOLDER_NAME];

export const PRIVATE_DOCUMENT_TYPES = {
  ID: 'ID',
  PASSPORT: 'PASSPORT',
  DRIVING_LICENSE: 'DRIVING_LICENSE',
  OTHER: 'OTHER',
} as const;

export type PrivateDocumentType =
  (typeof PRIVATE_DOCUMENT_TYPES)[keyof typeof PRIVATE_DOCUMENT_TYPES];

export const GROUP_FILE_TYPE = {
  DOCUMENT: 'document',
  MEDIA_FILE: 'media',
} as const;

export type GroupFileType = (typeof GROUP_FILE_TYPE)[keyof typeof GROUP_FILE_TYPE];

export const URL_TYPE = {
  VIEW: 'view',
  DOWNLOAD: 'download',
} as const;

export type urlType = (typeof URL_TYPE)[keyof typeof URL_TYPE];

export const MAX_DOCUMENTS_PER_TYPE = 3;

export const DOCUMENT_AUDIENCE = DocumentAudience;

export type { DocumentAudience } from '@prisma/client';

export const MAX_FILE_NAME_LENGTH = 255;

export const ALLOWED_DOCUMENT_MIME_TYPES = [
  'application/pdf',
  'image/jpeg',
  'image/png',
  'image/webp',
] as const;

export const ALLOWED_MEDIA_MIME_TYPES = [
  'image/jpeg',
  'image/png',
  'image/webp',
  'image/gif',
  'video/mp4',
  'video/quicktime',
] as const;

// 10 MB
export const MAX_DOCUMENT_SIZE = 10 * 1024 * 1024;
// 200 MB
export const MAX_MEDIA_SIZE = 200 * 1024 * 1024;

export const ALLOWED_IMAGE_MIME_TYPES = [
  'image/jpeg',
  'image/png',
  'image/webp',
  'image/gif',
] as const;

// 5 MB
export const MAX_PROFILE_PICTURE_SIZE = 5 * 1024 * 1024;
// 10 MB
export const MAX_BACKGROUND_IMAGE_SIZE = 10 * 1024 * 1024;
