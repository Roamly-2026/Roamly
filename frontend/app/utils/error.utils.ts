// frontend/app/utils/error.utils.ts
import type { ApiError } from '../types/apiError.type';
import { ROLES_UI_TEXT } from '~/utils/constants/roles.constants';

const KNOWN_ROLE_ERROR_MESSAGES: Record<string, string> = {
  'A role with this name already exists in this group!': ROLES_UI_TEXT.errors.duplicateName,
  'You cannot grant permissions you do not effectively have!':
    ROLES_UI_TEXT.errors.cannotGrantPermission,
  'System roles cannot be modified or deleted!': ROLES_UI_TEXT.errors.systemRoleImmutable,
  'Custom role not found in this group!': ROLES_UI_TEXT.errors.roleNotFound,
  'Concurrent role changes prevented the operation. Please retry!':
    ROLES_UI_TEXT.errors.concurrentModification,
  'You cannot change your own role!': ROLES_UI_TEXT.errors.cannotChangeOwnRole,
  'Group owner role cannot be changed!': ROLES_UI_TEXT.errors.cannotChangeOwnerRole,
  'Only the group owner can assign or modify admin roles!':
    ROLES_UI_TEXT.errors.adminRoleOwnerOnly,
  'Only group owners and admins can assign custom roles!':
    ROLES_UI_TEXT.errors.customRoleOwnerOrAdminOnly,
};

export const getErrorMessage = (err: unknown): string => {
  const error = err as ApiError;

  // Extracting error message
  let rawMessage = '';
  if (err instanceof Error) {
    rawMessage = err.message;
  } else if (typeof err === 'string') {
    rawMessage = err;
  } else if (error?.message) {
    rawMessage = error.message;
  }

  // Network and fetch errors
  if (
    rawMessage.includes('NetworkError') ||
    rawMessage.includes('Failed to fetch') ||
    rawMessage.includes('<no response>') ||
    rawMessage.includes('fetch resource')
  ) {
    return UI_TEXT.errors.network;
  }

  // Server side errors
  if (error?.response?.status && error.response.status >= 500) {
    return UI_TEXT.errors.server;
  }

  // Structured errors sent by the backend
  const errData = error?.response?._data?.message;

  // Simple string sent by backend
  if (typeof errData === 'string') {
    return KNOWN_ROLE_ERROR_MESSAGES[errData] ?? errData;
  }

  // Zod validation object sent by backend
  if (errData && typeof errData === 'object') {
    return Object.values(errData).flat().join(' | ');
  }

  if (error?.response?.status === 403) {
    return ROLES_UI_TEXT.errors.forbidden;
  }

  return rawMessage || UI_TEXT.errors.unexpected;
};
