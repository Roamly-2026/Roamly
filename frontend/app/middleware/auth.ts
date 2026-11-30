// frontend/app/middleware/auth.ts
import { defineNuxtRouteMiddleware, navigateTo, useCookie } from '#imports';
import { useAuth } from '~/composables/useAuth';

export default defineNuxtRouteMiddleware(async (to) => {
  const { isAuthenticated, ensureSession } = useAuth();

  if (import.meta.server) {
    const hasSession = useCookie<string | null>('roamly_has_session');
    if (!hasSession.value && to.path !== '/login') {
      return navigateTo('/login');
    }
    return;
  }

  await ensureSession();

  if (!isAuthenticated.value && to.path !== '/login') {
    return navigateTo('/login');
  }
});
