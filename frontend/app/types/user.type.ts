// frontend/app/types/user.type.ts
import type { GroupMembershipRole } from './groups.type';
import type { CustomPermissionOverridesDto } from '~/types/roles.type';
import type { Permission } from '~/utils/constants/permissions.constants';
import type { BackgroundType, ColorMode, ThemePaletteId } from '~/utils/constants/theme.constants';

export interface UserOutDto {
  theme_palette?: ThemePaletteId;
  background_type?: BackgroundType;
  background_value?: string | null;
  uuid: string;
  username: string;
  email: string;
  phone_number: string;
  created_at: string | Date;
  updated_at: string | Date;
  profile_image_url?: string | null;
  color_mode?: ColorMode;
}

export interface UserInDto {
  username?: string;
  email: string;
  phone_number: string;
  password?: string;
}

export interface UserProfileModalDto {
  userUuid: string;
  username: string;
  email: string;
  profile_image_url?: string | null;
  system_role: GroupMembershipRole['system_role'] | null;
  custom_role: GroupMembershipRole['custom_role'];
  custom_permissions?: CustomPermissionOverridesDto;
  effective_permissions?: Permission[];
  nickname?: string | null;
  description?: string | null;
  joinedAt: string;
}

export interface UpdateThemePreferencesDto {
  theme_palette?: ThemePaletteId;
  color_mode?: ColorMode;
  background_type?: BackgroundType;
  background_value?: string | null;
}
