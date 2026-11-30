import { defineNuxtRouteMiddleware, navigateTo, useCookie } from '#imports';
import { useAuth } from '~/composables/useAuth';

export default defineNuxtRouteMiddleware(async () => {
  const { isAuthenticated, ensureSession } = useAuth();

  if (import.meta.server) {
    const hasSession = useCookie<string | null>('roamly_has_session');
    if (hasSession.value) {
      return navigateTo('/groups');
    }
    return;
  }

  await ensureSession();

  if (isAuthenticated.value) {
    return navigateTo('/groups');
  }
});
