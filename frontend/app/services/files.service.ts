// frontend/services/files.service.ts
import { useApi } from '~/composables/useApi';
import type {
  PrivateDocumentMetadata,
  GroupFile,
  PaginatedGroupFiles,
  FileShareDto,
  PresignUploadRequest,
  PresignPrivateDocumentRequest,
  PresignUploadResponse,
  UploadPrivateDocumentPayload,
  UpdatePrivateDocumentPayload,
  UploadGroupDocumentPayload,
  UpdateGroupDocumentPayload,
  UploadGroupMediaPayload,
  UpdateGroupMediaPayload,
} from '~/types/files.type';
import type { ApiResponse } from '~/types/api.type';
import type { DocumentAudience } from '~/utils/schemas/files.schema';

// helper functions for uploading
const uploadFileToPresignedUrl = async (uploadUrl: string, file: File): Promise<void> => {
  const response = await fetch(uploadUrl, {
    method: 'PUT',
    headers: {
      'Content-Type': file.type,
    },
    body: file,
  });

  if (!response.ok) {
    throw new Error(`Cloud upload failed with status ${response.status}`);
  }
};

export const presignAndUploadFile = async (
  requestPresign: () => Promise<ApiResponse<PresignUploadResponse>>,
  file: File,
): Promise<{ file_key: string; file_name: string }> => {
  const presignRes = await requestPresign();
  const { upload_url, file_key } = presignRes.data;

  await uploadFileToPresignedUrl(upload_url, file);

  return { file_key, file_name: file.name };
};

export const filesService = {
  // --- PRIVATE DOCUMENTS ---
  getPrivateDocumentUrl(
    fileId: number,
  ): Promise<
    ApiResponse<{ url: string; file_name: string; mime_type: string; created_at: string }>
  > {
    const api = useApi();
    return api(`/files/documents/${fileId}`);
  },

  deletePrivateDocument(fileId: number): Promise<ApiResponse<null>> {
    const api = useApi();
    return api(`/files/documents/${fileId}`, { method: 'DELETE' });
  },

  getAllPrivateDocumentsMetadata(): Promise<ApiResponse<PrivateDocumentMetadata[]>> {
    const api = useApi();
    return api('/files/documents');
  },

  presignPrivateDocumentUpload(
    payload: PresignPrivateDocumentRequest,
  ): Promise<ApiResponse<PresignUploadResponse>> {
    const api = useApi();

    return api('/files/documents/presign', {
      method: 'POST',
      body: payload,
    });
  },

  async uploadPrivateDocument(
    payload: UploadPrivateDocumentPayload,
  ): Promise<ApiResponse<PrivateDocumentMetadata>> {
    const api = useApi();
    const { file, ...metadata } = payload;

    const uploadedFile = await presignAndUploadFile(
      () =>
        filesService.presignPrivateDocumentUpload({
          file_name: file.name,
          mime_type: file.type,
          file_size: file.size,
          document_type: metadata.document_type,
        }),
      file,
    );

    return api('/files/documents', {
      method: 'POST',
      body: {
        ...metadata,
        ...uploadedFile,
      },
    });
  },

  async replacePrivateDocument(
    fileId: number,
    payload: UpdatePrivateDocumentPayload,
  ): Promise<ApiResponse<PrivateDocumentMetadata>> {
    const api = useApi();
    const { file, ...metadata } = payload;

    const uploadedFile = file
      ? await presignAndUploadFile(
          () =>
            filesService.presignPrivateDocumentUpload({
              file_name: file.name,
              mime_type: file.type,
              file_size: file.size,
            }),
          file,
        )
      : undefined;

    return api(`/files/documents/${fileId}`, {
      method: 'PATCH',
      body: {
        ...metadata,
        ...(uploadedFile ?? {}),
      },
    });
  },

  // --- SHARING ---
  shareDocument(
    fileId: number,
    groupUuid: string,
    audience: DocumentAudience,
  ): Promise<ApiResponse<Omit<FileShareDto, 'groups'>>> {
    const api = useApi();
    return api(`/files/documents/share/${fileId}`, {
      method: 'POST',
      body: { groupUuid, audience },
    });
  },

  deleteSharing(fileId: number, groupUuid: string): Promise<ApiResponse<null>> {
    const api = useApi();
    return api(`/files/documents/share/${fileId}/${groupUuid}`, { method: 'DELETE' });
  },

  updateSharingConditions(
    fileId: number,
    groupUuid: string,
    audience: DocumentAudience,
  ): Promise<ApiResponse<Omit<FileShareDto, 'groups'>>> {
    const api = useApi();
    return api(`/files/documents/share/${fileId}/${groupUuid}`, {
      method: 'PATCH',
      body: { audience },
    });
  },

  listDocumentShares(fileId: number): Promise<ApiResponse<FileShareDto[]>> {
    const api = useApi();
    return api(`/files/documents/${fileId}/shares`);
  },

  // --- GROUP FILES ---
  deleteGroupFile(groupUuid: string, fileId: number): Promise<ApiResponse<null>> {
    const api = useApi();
    return api(`/files/group/${groupUuid}/${fileId}`, { method: 'DELETE' });
  },

  getGroupFiles(
    groupUuid: string,
    limit: number,
    cursor?: number,
    type?: string,
    query?: string,
    tags?: string[],
  ): Promise<ApiResponse<PaginatedGroupFiles>> {
    const api = useApi();
    const params = new URLSearchParams({ limit: limit.toString() });
    if (cursor) params.append('cursor', cursor.toString());
    if (type) params.append('type', type);
    if (query) params.append('query', query);
    if (tags && tags.length > 0) params.append('tags', JSON.stringify(tags));

    return api(`/files/group/${groupUuid}?${params.toString()}`);
  },

  presignGroupDocumentUpload(
    groupUuid: string,
    payload: PresignUploadRequest,
  ): Promise<ApiResponse<PresignUploadResponse>> {
    const api = useApi();

    return api(`/files/group/${groupUuid}/document/presign`, {
      method: 'POST',
      body: payload,
    });
  },

  presignGroupMediaUpload(
    groupUuid: string,
    payload: PresignUploadRequest,
  ): Promise<ApiResponse<PresignUploadResponse>> {
    const api = useApi();

    return api(`/files/group/${groupUuid}/media/presign`, {
      method: 'POST',
      body: payload,
    });
  },

  async uploadGroupDocument(
    groupUuid: string,
    payload: UploadGroupDocumentPayload,
  ): Promise<ApiResponse<GroupFile>> {
    const api = useApi();
    const { file, ...metadata } = payload;

    const uploadedFile = await presignAndUploadFile(
      () =>
        filesService.presignGroupDocumentUpload(groupUuid, {
          file_name: file.name,
          mime_type: file.type,
          file_size: file.size,
        }),
      file,
    );

    return api(`/files/group/${groupUuid}/document`, {
      method: 'POST',
      body: {
        ...metadata,
        ...uploadedFile,
      },
    });
  },

  async uploadGroupMediaFile(
    groupUuid: string,
    payload: UploadGroupMediaPayload,
  ): Promise<ApiResponse<GroupFile>> {
    const api = useApi();
    const { file, ...metadata } = payload;

    const uploadedFile = await presignAndUploadFile(
      () =>
        filesService.presignGroupMediaUpload(groupUuid, {
          file_name: file.name,
          mime_type: file.type,
          file_size: file.size,
        }),
      file,
    );

    return api(`/files/group/${groupUuid}/media`, {
      method: 'POST',
      body: {
        ...metadata,
        ...uploadedFile,
      },
    });
  },

  async updateGroupDocument(
    groupUuid: string,
    fileId: number,
    payload: UpdateGroupDocumentPayload,
  ): Promise<ApiResponse<GroupFile>> {
    const api = useApi();
    const { file, ...metadata } = payload;

    const uploadedFile = file
      ? await presignAndUploadFile(
          () =>
            filesService.presignGroupDocumentUpload(groupUuid, {
              file_name: file.name,
              mime_type: file.type,
              file_size: file.size,
            }),
          file,
        )
      : undefined;

    return api(`/files/group/${groupUuid}/document/${fileId}`, {
      method: 'PATCH',
      body: {
        ...metadata,
        ...(uploadedFile ?? {}),
      },
    });
  },

  async updateGroupMediaFile(
    groupUuid: string,
    fileId: number,
    payload: UpdateGroupMediaPayload,
  ): Promise<ApiResponse<GroupFile>> {
    const api = useApi();
    const { file, ...metadata } = payload;

    const uploadedFile = file
      ? await presignAndUploadFile(
          () =>
            filesService.presignGroupMediaUpload(groupUuid, {
              file_name: file.name,
              mime_type: file.type,
              file_size: file.size,
            }),
          file,
        )
      : undefined;

    return api(`/files/group/${groupUuid}/media/${fileId}`, {
      method: 'PATCH',
      body: {
        ...metadata,
        ...(uploadedFile ?? {}),
      },
    });
  },

  // --- MEMBER DOCUMENTS ---
  // Backend route: GET /files/documents/group/:groupUuid?targetUserUuid=&documentType=
  getGroupMemberDocuments(
    groupUuid: string,
    targetUserUuid?: string,
    documentType?: string,
  ): Promise<ApiResponse<PrivateDocumentMetadata[]>> {
    const api = useApi();
    const params = new URLSearchParams();
    if (targetUserUuid) params.append('targetUserUuid', targetUserUuid);
    if (documentType) params.append('documentType', documentType);
    const qs = params.toString() ? `?${params.toString()}` : '';
    return api(`/files/documents/group/${groupUuid}${qs}`);
  },
};
