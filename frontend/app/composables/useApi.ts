// frontend/app/composables/useApi.ts
import { useNuxtApp } from '#imports';

/**
 * Provides the shared $api fetch instance configured in plugins/fetch.ts
 * with Bearer token injection and automatic 401 refresh-and-retry handling.
 */
export const useApi = () => {
  const { $api } = useNuxtApp();
  return $api as typeof globalThis.$fetch;
};
