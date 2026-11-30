// frontend/app/services/authService.ts
import { useApi } from '~/composables/useApi';
import type { LoginFormState } from '../utils/schemas/login.schema';

export const authService = {
  login(credentials: LoginFormState) {
    const api = useApi();
    return api<{ accessToken: string; message: string }>('/auth/login', {
      method: 'POST',
      body: credentials,
    });
  },

  refresh() {
    const api = useApi();
    return api<{ status: string; accessToken: string }>('/auth/refresh', {
      method: 'POST',
    });
  },

  logout() {
    const api = useApi();
    return api<{ status: string; message: string }>('/auth/logout', {
      method: 'POST',
    });
  },

  verifyEmail(email: string, otp: string) {
    const api = useApi();
    return api<{ message: string }>('/auth/verify-email', {
      method: 'POST',
      body: { email, otp },
    });
  },

  resendVerification(email: string) {
    const api = useApi();
    return api<{ message: string }>('/auth/resend-verification', {
      method: 'POST',
      body: { email },
    });
  },

  forgotPassword(email: string) {
    const api = useApi();
    return api<{ message: string }>('/auth/forgot-password', {
      method: 'POST',
      body: { email },
    });
  },

  resetPassword(email: string, otp: string, newPassword: string) {
    const api = useApi();
    return api<{ message: string }>('/auth/reset-password', {
      method: 'POST',
      body: { email, otp, newPassword },
    });
  },
};
