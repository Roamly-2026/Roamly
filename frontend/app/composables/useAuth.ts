// frontend/app/composables/useAuth.ts
import { useCookie, useNuxtApp } from '#imports';
import { storeToRefs } from 'pinia';
import { authService } from '~/services/authService';
import { useAuthStore } from '~/stores/auth.store';
import type { LoginFormState } from '~/utils/schemas/login.schema';

interface FetchPluginProvide {
  $refreshSession?: () => Promise<string | null>;
  $markSessionActive?: () => void;
  $clearSessionState?: () => void;
  $broadcastLogout?: () => void;
}

let isLoggingOut = false;

/**
 * Manages user authentication state via Pinia auth store, session persistence indicator cookie,
 * silent refresh restoration, and query cache cleanup.
 */
export const useAuth = () => {
  const nuxtApp = useNuxtApp() as ReturnType<typeof useNuxtApp> & FetchPluginProvide;
  const authStore = useAuthStore();
  const { accessToken, user, isAuthenticated, isInitialized } = storeToRefs(authStore);

  const hasSessionCookie = useCookie<string | null>('roamly_has_session', {
    path: '/',
    maxAge: 60 * 60 * 24 * 7,
    sameSite: 'lax',
  });

  const login = async (credentials: LoginFormState) => {
    const response = await authService.login(credentials);
    nuxtApp.$clearSessionState?.();
    authStore.setAccessToken(response.accessToken);
    authStore.markInitialized();
    nuxtApp.$markSessionActive?.();
    return response;
  };

  const logout = () => {
    if (isLoggingOut) {
      return;
    }

    isLoggingOut = true;
    const hadSession = !!authStore.accessToken || !!hasSessionCookie.value;

    // Clear client state synchronously so immediate router.push('/login') passes guest middleware
    nuxtApp.$clearSessionState?.();
    nuxtApp.$broadcastLogout?.();

    if (hadSession) {
      void authService
        .logout()
        .catch(() => {
          // Ignore network/token errors during logout; local state is already cleared
        })
        .finally(() => {
          isLoggingOut = false;
        });
    } else {
      isLoggingOut = false;
    }
  };

  const ensureSession = async (): Promise<boolean> => {
    if (authStore.accessToken) {
      authStore.markInitialized();
      return true;
    }

    if (isInitialized.value) {
      return false;
    }

    if (!hasSessionCookie.value) {
      authStore.markInitialized();
      return false;
    }

    await nuxtApp.$refreshSession?.();
    authStore.markInitialized();
    return !!authStore.accessToken;
  };

  return {
    token: accessToken,
    accessToken,
    user,
    isAuthenticated,
    isInitialized,
    login,
    logout,
    ensureSession,
  };
};
