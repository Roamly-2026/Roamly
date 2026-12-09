// frontend/app/stores/auth.store.ts
import { defineStore } from 'pinia';
import { computed, ref } from 'vue';
import type { UserOutDto } from '~/types/user.type';

/**
 * Manages authentication state (short-lived access token and current user profile) in Pinia.
 */
export const useAuthStore = defineStore('auth', () => {
  const accessToken = ref<string | null>(null);
  const user = ref<UserOutDto | null>(null);
  const isInitialized = ref(false);

  const isAuthenticated = computed(() => !!accessToken.value);

  const setAccessToken = (token: string | null) => {
    accessToken.value = token;
  };

  const setUser = (newUser: UserOutDto | null) => {
    user.value = newUser;
  };

  const markInitialized = () => {
    isInitialized.value = true;
  };

  const clearAuth = () => {
    accessToken.value = null;
    user.value = null;
  };

  return {
    accessToken,
    user,
    isInitialized,
    isAuthenticated,
    setAccessToken,
    setUser,
    markInitialized,
    clearAuth,
  };
});
