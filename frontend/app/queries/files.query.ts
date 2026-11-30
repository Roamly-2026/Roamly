// frontend/queries/files.query.ts
import { useQuery } from '@pinia/colada';
import { useAuth } from '~/composables/useAuth';
import { filesService } from '~/services/files.service';

export function usePrivateDocumentsQuery() {
  const { isAuthenticated } = useAuth();
  return useQuery({
    key: () => ['private-documents'],
    query: () => filesService.getAllPrivateDocumentsMetadata().then((res) => res.data),
    enabled: isAuthenticated,
  });
}

export function useDocumentUrlQuery(fileId: () => number | null) {
  const { isAuthenticated } = useAuth();
  return useQuery({
    key: () => ['private-document-url', fileId() ?? -1],
    query: () => {
      const id = fileId();
      if (!id) throw new Error(UI_TEXT.errors.fileIdRequired);
      return filesService.getPrivateDocumentUrl(id).then((res) => res.data);
    },
    enabled: () => isAuthenticated.value && !!fileId(),
  });
}

export function useGroupFilesQuery(
  groupUuid: () => string,
  limit: () => number,
  cursor?: () => number | undefined,
  type?: () => string | undefined,
  query?: () => string | undefined,
  tags?: () => string[] | undefined,
) {
  const { isAuthenticated } = useAuth();
  return useQuery({
    key: () => [
      'group-files',
      groupUuid(),
      type?.() ?? null,
      cursor?.() ?? null,
      query?.() ?? null,
      tags?.()?.join(',') ?? null,
    ],
    query: () =>
      filesService
        .getGroupFiles(groupUuid(), limit(), cursor?.(), type?.(), query?.(), tags?.())
        .then((res) => res.data),
    enabled: () => isAuthenticated.value && !!groupUuid(),
  });
}

/**
 * Fetches private documents shared with a group and visible to the current user.
 * Backend: GET /files/documents/group/:groupUuid?targetUserUuid=&documentType=
 *
 * targetUserUuid scopes the results to a single member (used by the
 * UserProfileModal). When omitted, results include documents from all members
 * (used by the Documents page member section).
 */
export function useGroupMemberDocumentsQuery(
  groupUuid: () => string,
  enabled: () => boolean,
  targetUserUuid?: () => string | undefined,
) {
  const { isAuthenticated } = useAuth();
  return useQuery({
    // Include targetUserUuid in the cache key so that fetching "all members"
    // and fetching "one member" are stored as separate cache entries.
    key: () => ['group-member-documents', groupUuid(), targetUserUuid?.() ?? null],
    query: () =>
      filesService.getGroupMemberDocuments(groupUuid(), targetUserUuid?.()).then((res) => res.data),
    enabled: () => isAuthenticated.value && !!groupUuid() && enabled(),
  });
}

export function useDocumentSharesQuery(fileId: () => number | null) {
  const { isAuthenticated } = useAuth();
  return useQuery({
    key: () => ['document-shares', fileId()],
    query: () => {
      const id = fileId();
      if (!id) throw new Error(UI_TEXT.errors.fileIdRequired);
      return filesService.listDocumentShares(id).then((res) => res.data);
    },
    enabled: () => isAuthenticated.value && !!fileId(),
  });
}
