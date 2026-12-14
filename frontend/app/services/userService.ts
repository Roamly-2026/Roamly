// frontend/app/services/userService.ts
import { useApi } from '~/composables/useApi';
import type { UserOutDto, UserInDto, UpdateThemePreferencesDto } from '~/types/user.type';
import type { ApiResponse } from '~/types/api.type';
import { presignAndUploadFile } from '~/services/files.service';
import type { PresignUploadRequest, PresignUploadResponse } from '~/types/files.type';

export const userService = {
  createUser(userData: UserInDto) {
    const api = useApi();
    return api<UserOutDto>('/auth/register', {
      method: 'POST',
      body: {
        username: userData.username,
        email: userData.email,
        phone_number: userData.phone_number,
        password: userData.password,
      },
    });
  },

  getCurrentUser() {
    const api = useApi();
    return api<ApiResponse<UserOutDto>>('/users/me');
  },

  updateProfile(data: { username?: string; email?: string; phone_number?: string }) {
    const api = useApi();
    return api<ApiResponse<UserOutDto>>('/users/me', {
      method: 'PATCH',
      body: data,
    });
  },

  deleteProfile() {
    const api = useApi();
    return api<ApiResponse<void>>('/users/me', {
      method: 'DELETE',
    });
  },

  changePassword(data: { oldPassword: string; newPassword: string }) {
    const api = useApi();
    return api<ApiResponse<void>>('/users/me/password', {
      method: 'PATCH',
      body: data,
    });
  },

  presignProfilePictureUpload(
    payload: PresignUploadRequest,
  ): Promise<ApiResponse<PresignUploadResponse>> {
    const api = useApi();

    return api('/users/profile-picture/presign', {
      method: 'POST',
      body: payload,
    });
  },

  async uploadProfilePicture(file: File): Promise<ApiResponse<UserOutDto>> {
    const api = useApi();
    const { file_key } = await presignAndUploadFile(
      () =>
        userService.presignProfilePictureUpload({
          file_name: file.name,
          mime_type: file.type,
          file_size: file.size,
        }),
      file,
    );

    return api<ApiResponse<UserOutDto>>('/users/profile-picture', {
      method: 'POST',
      body: { file_key },
    });
  },

  updateThemePreferences(data: UpdateThemePreferencesDto) {
    const api = useApi();
    return api<ApiResponse<UserOutDto>>('/users/me/themePreferences', {
      method: 'PATCH',
      body: data,
    });
  },

  presignBackgroundImageUpload(
    payload: PresignUploadRequest,
  ): Promise<ApiResponse<PresignUploadResponse>> {
    const api = useApi();

    return api('/users/me/themePreferences/background/presign', {
      method: 'POST',
      body: payload,
    });
  },

  async uploadBackgroundImage(file: File): Promise<ApiResponse<UserOutDto>> {
    const api = useApi();

    const { file_key } = await presignAndUploadFile(
      () =>
        userService.presignBackgroundImageUpload({
          file_name: file.name,
          mime_type: file.type,
          file_size: file.size,
        }),
      file,
    );

    return api<ApiResponse<UserOutDto>>('/users/me/themePreferences/background', {
      method: 'POST',
      body: { file_key },
    });
  },
};
