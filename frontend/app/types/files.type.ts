// frontend/types/files.type.ts

import type { MemoryReactionDto } from '~/types/memories.type';
import type { DocumentAudience } from '~/utils/schemas/files.schema';

export type OwnershipType = 'PRIVATE' | 'GROUP';

export interface FileUserDto {
  uuid: string;
  username: string;
  email: string;
  profile_image_url: string | null;
}

export interface DocumentDto {
  file_id: number;
  document_type?: string | null;
  issue_date: string | null;
  expiry_date: string | null;
}

export interface MediaTagDto {
  users: {
    uuid: string;
    username: string;
    email: string;
    profile_image_url?: string | null;
  };
}

export interface MediaDto {
  file_id: number;
  description: string | null;
  taken_at?: string | null;
  location_name?: string | null;
  latitude?: number | null;
  longitude?: number | null;
  media_tags?: MediaTagDto[];
}

export interface FileDto {
  file_id: number;
  file_name: string;
  file_url: string;
  file_size: number;
  mime_type: string;
  ownership_type: OwnershipType;
  user_id: number;
  group_id: number | null;
  uploaded_by: number;
  created_at: string;
  updated_at: string;
  tags: string[];
}

export interface PrivateDocumentMetadata extends FileDto {
  documents: DocumentDto | null;
  // Present on shared documents returned by the group endpoint.
  creator?: FileUserDto;

  owner?: FileUserDto;
}

export interface GroupFile extends FileDto {
  documents: DocumentDto | null;
  media_files: MediaDto | null;
  creator: FileUserDto | null;
  download_url?: string;
  reactions: MemoryReactionDto[];
}

export interface PaginatedGroupFiles {
  items: GroupFile[];
  meta: {
    next_cursor: number | null;
    has_next_page: boolean;
    limit: number;
    count: number;
  };
}

export interface FileShareDto {
  shared_by: number;
  shared_at: string;
  audience: DocumentAudience;
  groups: {
    uuid: string;
    name: string;
  };
}

// direct cloud upload (presign and payload)
export interface PresignUploadRequest {
  file_name: string;
  mime_type: string;
  file_size: number;
}

export interface PresignPrivateDocumentRequest extends PresignUploadRequest {
  document_type?: string;
}

export interface PresignUploadResponse {
  upload_url: string;
  file_key: string;
}

export interface UploadPrivateDocumentPayload {
  file: File;
  document_type: string;
  issue_date?: string;
  expiry_date?: string;
}

export interface UpdatePrivateDocumentPayload {
  file?: File | null;
  document_type?: string;
  issue_date?: string;
  expiry_date?: string;
}

export interface UploadGroupDocumentPayload {
  file: File;
  tags?: string[];
  issue_date?: string;
  expiry_date?: string;
}

export interface UpdateGroupDocumentPayload {
  file?: File | null;
  tags?: string[];
  issue_date?: string;
  expiry_date?: string;
}

export interface UploadGroupMediaPayload {
  file: File;
  description?: string;
  taken_at?: string;
  location_name?: string;
  latitude?: number;
  longitude?: number;
  tagged_user_uuids?: string[];
  tags?: string[];
}
export interface UpdateGroupMediaPayload {
  file?: File | null;
  description?: string;
  taken_at?: string;
  location_name?: string;
  latitude?: number | null;
  longitude?: number | null;
  tagged_user_uuids?: string[];
  tags?: string[];
}
