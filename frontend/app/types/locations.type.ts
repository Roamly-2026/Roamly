// frontend/app/types/locations.type.ts

export interface GroupMemberLocationDto {
    user_uuid: string;
    username: string;
    profile_image_url?: string | null;
    latitude: number | null;
    longitude: number | null;
    is_online: boolean;
    last_seen_at: string | null;
    share_location?: boolean;
    location_shared_until?: string | null;
}

export interface UpdateLocationSharingRuleDto {
    share_location: boolean;
    location_shared_until?: string | null;
}

// Socket.io payloads
export interface LocationUpdatedPayload {
  user_uuid: string;
  latitude: number;
  longitude: number;
  updated_at: string;
}

export interface LocationOfflinePayload {
  user_uuid: string;
  last_seen_at: string;
}

export interface LocationErrorPayload {
  message: string;
}

export interface MapUserLocation {
  user_uuid: string;
  username: string;
  lat: number;
  lng: number;
  is_online: boolean;
  is_self: boolean;
  last_seen_at: string | null;
}

export interface GlobalLocationSharingDto {
  sharing: boolean;
  group_count: number,
}

export interface DisableAllLocationSharingDto {
  share_location: false;
}