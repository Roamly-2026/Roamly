// frontend/app/plugins/fetch.ts
import { defineNuxtPlugin, navigateTo, useCookie, useRoute, useRuntimeConfig } from '#imports';
import { useQueryCache } from '@pinia/colada';
import { useAuthStore } from '~/stores/auth.store';

type GlobalFetch = typeof globalThis.$fetch;
type FetchRequestArg = Parameters<GlobalFetch>[0];
type FetchOptionsArg = NonNullable<Parameters<GlobalFetch>[1]>;

interface RefreshResponse {
  status: string;
  accessToken: string;
}

interface HttpErrorLike {
  statusCode?: number;
  response?: {
    status?: number;
  };
}

interface AuthBroadcastMessage {
  type: 'TOKEN_REFRESHED' | 'LOGOUT';
  accessToken?: string;
}

const SESSION_COOKIE_NAME = 'roamly_has_session';
const SESSION_COOKIE_MAX_AGE = 60 * 60 * 24 * 7; // 7 days
const AUTH_CHANNEL_NAME = 'roamly_auth';
const AUTH_LOCK_NAME = 'roamly_auth_refresh';

const AUTH_NO_RETRY_PATHS = [
  '/auth/login',
  '/auth/refresh',
  '/auth/logout',
  '/auth/register',
  '/auth/verify-email',
  '/auth/resend-verification',
  '/auth/forgot-password',
  '/auth/reset-password',
];

export default defineNuxtPlugin(async (nuxtApp) => {
  const config = useRuntimeConfig();
  const apiBaseUrl = (config.public.apiBaseUrl as string).replace(/\/+$/, '');
  const originalFetch = globalThis.$fetch;

  const apiBaseFetch = originalFetch.create({
    baseURL: apiBaseUrl,
    credentials: 'include',
  });

  const getAuthStore = () => useAuthStore(nuxtApp.$pinia as Parameters<typeof useAuthStore>[0]);

  const sessionCookie = useCookie<string | null>(SESSION_COOKIE_NAME, {
    path: '/',
    maxAge: SESSION_COOKIE_MAX_AGE,
    sameSite: 'lax',
  });

  const setSessionCookieValue = (value: string | null) => {
    if (import.meta.client) {
      document.cookie = value
        ? `${SESSION_COOKIE_NAME}=${encodeURIComponent(value)}; Path=/; Max-Age=${SESSION_COOKIE_MAX_AGE}; SameSite=Lax`
        : `${SESSION_COOKIE_NAME}=; Path=/; Max-Age=0; SameSite=Lax`;
    }
    sessionCookie.value = value;
  };

  const markSessionActive = () => {
    nuxtApp.runWithContext(() => {
      // Always assign a fresh timestamp so useCookie renews Max-Age on every refresh
      setSessionCookieValue(String(Date.now()));
    });
  };

  const clearSessionState = () => {
    nuxtApp.runWithContext(() => {
      const authStore = useAuthStore();
      const queryCache = useQueryCache();

      queryCache.cancelQueries();
      for (const entry of queryCache.getEntries({ active: false })) {
        queryCache.remove(entry);
      }
      queryCache.invalidateQueries(undefined, false);

      authStore.clearAuth();
      setSessionCookieValue(null);
    });
  };

  const redirectToLogin = async () => {
    await nuxtApp.runWithContext(async () => {
      const route = useRoute();
      if (route.path !== '/login') {
        await navigateTo('/login');
      }
    });
  };

  const authChannel =
    import.meta.client && typeof BroadcastChannel !== 'undefined'
      ? new BroadcastChannel(AUTH_CHANNEL_NAME)
      : null;

  if (authChannel) {
    authChannel.onmessage = (event: MessageEvent<AuthBroadcastMessage>) => {
      const payload = event.data;
      if (!payload) return;

      if (payload.type === 'TOKEN_REFRESHED' && payload.accessToken) {
        getAuthStore().setAccessToken(payload.accessToken ?? null);
        markSessionActive();
      } else if (payload.type === 'LOGOUT') {
        clearSessionState();
        void redirectToLogin();
      }
    };
  }

  const broadcastAuthEvent = (message: AuthBroadcastMessage) => {
    authChannel?.postMessage(message);
  };

  const getErrorStatus = (error: unknown): number | undefined => {
    const err = error as HttpErrorLike | null | undefined;
    return err?.response?.status ?? err?.statusCode;
  };

  const getRequestUrlString = (request: FetchRequestArg): string => {
    if (typeof request === 'string') return request;
    if (request instanceof Request) return request.url;
    return String(request);
  };

  const isApiRequest = (request: FetchRequestArg): boolean => {
    const url = getRequestUrlString(request);
    if (url.startsWith(apiBaseUrl)) return true;
    if (url.startsWith('http://') || url.startsWith('https://')) return false;
    if (url.startsWith('/_')) return false;
    return true;
  };

  const isAuthNoRetryPath = (request: FetchRequestArg): boolean => {
    const rawUrl = getRequestUrlString(request);
    const withoutBase = rawUrl.startsWith(apiBaseUrl) ? rawUrl.slice(apiBaseUrl.length) : rawUrl;
    const pathOnly = withoutBase.split('?')[0] ?? '';
    return AUTH_NO_RETRY_PATHS.some((authPath) => pathOnly === authPath);
  };

  interface RefreshResult {
    token: string | null;
    authFailed: boolean;
  }

  let refreshPromise: Promise<RefreshResult> | null = null;

  const executeRefresh = async (): Promise<RefreshResult> => {
    const tokenBeforeLock = getAuthStore().accessToken;

    const runRefreshCall = async (): Promise<RefreshResult> => {
      // Another tab may have updated the access token via BroadcastChannel while waiting for the lock
      const currentToken = getAuthStore().accessToken;
      if (currentToken && currentToken !== tokenBeforeLock) {
        return { token: currentToken, authFailed: false };
      }

      try {
        const response = await apiBaseFetch<RefreshResponse>('/auth/refresh', {
          method: 'POST',
        });

        getAuthStore().setAccessToken(response.accessToken);
        markSessionActive();
        broadcastAuthEvent({ type: 'TOKEN_REFRESHED', accessToken: response.accessToken });

        return { token: response.accessToken, authFailed: false };
      } catch (error: unknown) {
        const status = getErrorStatus(error);
        if (status === 401 || status === 403) {
          clearSessionState();
          broadcastAuthEvent({ type: 'LOGOUT' });
          return { token: null, authFailed: true };
        }
        return { token: null, authFailed: false };
      }
    };

    if (import.meta.client && typeof navigator !== 'undefined' && navigator.locks) {
      return navigator.locks.request(AUTH_LOCK_NAME, runRefreshCall);
    }

    return runRefreshCall();
  };

  const refreshAccessToken = async (options?: {
    redirectOnFailure?: boolean;
  }): Promise<string | null> => {
    const redirectOnFailure = options?.redirectOnFailure ?? true;

    if (!refreshPromise) {
      refreshPromise = executeRefresh().finally(() => {
        refreshPromise = null;
      });
    }

    const result = await refreshPromise;
    if (!result.token && result.authFailed && redirectOnFailure) {
      await redirectToLogin();
    }

    return result.token;
  };

  const buildHeadersWithToken = (
    existingHeaders: FetchOptionsArg['headers'],
    token: string | null,
    overwriteAuth = false,
  ): Headers => {
    const headers = new Headers(existingHeaders);
    if (token && (overwriteAuth || !headers.has('Authorization'))) {
      headers.set('Authorization', `Bearer ${token}`);
    }
    return headers;
  };

  const apiFetchImpl = async <T = unknown>(
    request: FetchRequestArg,
    options?: FetchOptionsArg,
  ): Promise<T> => {
    const currentToken = getAuthStore().accessToken;
    const headers = buildHeadersWithToken(options?.headers, currentToken);

    try {
      return (await apiBaseFetch<T>(request, {
        ...options,
        headers,
      })) as T;
    } catch (error: unknown) {
      const status = getErrorStatus(error);

      if (import.meta.client && status === 401 && !isAuthNoRetryPath(request)) {
        const refreshedToken = await refreshAccessToken({ redirectOnFailure: true });

        if (refreshedToken) {
          const retryHeaders = buildHeadersWithToken(options?.headers, refreshedToken, true);
          return (await apiBaseFetch<T>(request, {
            ...options,
            headers: retryHeaders,
          })) as T;
        }
      }

      throw error;
    }
  };

  const apiFetch = Object.assign(apiFetchImpl, {
    raw: apiBaseFetch.raw,
    create: apiBaseFetch.create,
  }) as unknown as GlobalFetch;

  // Only override the global $fetch in the browser:
  // on the server this plugin runs per request,
  if (import.meta.client) {
    const globalFetchImpl = async <T = unknown>(
      request: FetchRequestArg,
      options?: FetchOptionsArg,
    ): Promise<T> => {
      if (isApiRequest(request)) {
        return apiFetch<T>(request, options) as Promise<T>;
      }
      return originalFetch<T>(request, options) as Promise<T>;
    };

    globalThis.$fetch = Object.assign(globalFetchImpl, {
      raw: originalFetch.raw,
      create: originalFetch.create,
    }) as unknown as GlobalFetch;
  }

  // Restore access token on initial client boot (F5) before protected pages mount
  if (import.meta.client) {
    const authStore = getAuthStore();
    const hasSession = Boolean(sessionCookie.value);
    if (!authStore.accessToken && hasSession) {
      await refreshAccessToken({ redirectOnFailure: false });
    }
    authStore.markInitialized();
  }

  return {
    provide: {
      api: apiFetch,
      refreshSession: () => refreshAccessToken({ redirectOnFailure: false }),
      markSessionActive,
      clearSessionState,
      broadcastLogout: () => broadcastAuthEvent({ type: 'LOGOUT' }),
    },
  };
});
