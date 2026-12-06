// frontend/app/composables/useLocationsSocket.ts

import { useRuntimeConfig, useState, useToast } from '#imports';
import { io, type Socket } from 'socket.io-client';
import type {
  LocationErrorPayload,
  LocationOfflinePayload,
  LocationUpdatedPayload,
} from '~/types/locations.type';

export interface LiveLocationState {
    latitude: number | null;
    longitude: number | null;
    is_online: boolean;
    updated_at: string | null;
    last_seen_at: string | null;
}

export interface MyLocationState {
    latitude: number;
    longitude: number;
    updated_at: string;
}

// we send coordinates to the backend every 3 seconds
const EMIT_THROTTLE_MS = 3000;

// singleton variables, they aren't reactive, Vues proxy won't touch them
let socket: Socket | null = null;
let watchId: number | null = null;
let lastSentAt = 0;

// global Socket.io connection, live group member location
// and browser geolocation tracking
export const useLocationsSocket = () => {
    const toast = useToast();
    
    const isConnected = useState<boolean>('location_socket_connected', () => false);
    const isTracking = useState<boolean>('location_gps_tracking', () => false);
    const gpsError = useState<string | null>('location_gps_error', () => null);
    const liveLocations = useState<Record<string, LiveLocationState>>('location_live_members', () => ({}),);
    const myLocation = useState<MyLocationState | null>('location_my_coords', () => null);

    const connect = (token: string) => {
        if (!import.meta.client) {
            return;
        }
        if (socket?.connected) {
            return;
        }

        if (socket) {
            socket.disconnect();
            socket = null;
        }

        const config = useRuntimeConfig();

        socket = io(config.public.socketUrl as string, {
            auth: { token },
            withCredentials: true,
            transports: ['websocket', 'polling'],
        });

        socket.on('connect', () => {
            isConnected.value = true;

            if (isTracking.value && myLocation.value) {
                socket?.emit('location:update', {
                    latitude: myLocation.value.latitude,
                    longitude: myLocation.value.longitude,
                });
            }
        });

        socket.on('disconnect', () => {
            isConnected.value = false;
        });

        socket.on('location:updated', (payload: LocationUpdatedPayload) => {
            liveLocations.value[payload.user_uuid] = {
                latitude: payload.latitude,
                longitude: payload.longitude,
                is_online: true,
                updated_at: payload.updated_at,
                last_seen_at: null,
            };
        });

        socket.on('location:offline', (payload: LocationOfflinePayload) => {
            const existing = liveLocations.value[payload.user_uuid];

            liveLocations.value[payload.user_uuid] = {
                latitude: existing?.latitude ?? null,
                longitude: existing?.longitude ?? null,
                is_online: false,
                updated_at: existing?.updated_at ?? null,
                last_seen_at: payload.last_seen_at,
            };
        });

        socket.on('location:error', (payload: LocationErrorPayload) => {
            toast.add({
                title: UI_TEXT.common.error,
                description: payload.message,
                class: 'toast-error',
            });
        });
    };

    const startTracking = () => {
        if (!import.meta.client) {
            return;
        }
        if (watchId !== null) {
            return;
        }
        if (!('geolocation' in navigator)) {
            gpsError.value = 'Geolocation is not supported by this browser';
            return;
        }

        gpsError.value = null;
        isTracking.value = true;

        // browsers built in location tracker
        watchId = navigator.geolocation.watchPosition(
            (position) => {
                const { latitude, longitude } = position.coords;
                const now = Date.now();

                myLocation.value = {
                    latitude,
                    longitude,
                    updated_at: new Date(now).toISOString(),
                };

                if (socket?.connected && now - lastSentAt >= EMIT_THROTTLE_MS) {
                    lastSentAt = now;
                    socket.emit('location:update', { latitude, longitude });
                }
            },
            (error) => {
                gpsError.value = error.message;
                stopTracking();

                toast.add({
                    title: UI_TEXT.common.error,
                    description: error.message,
                    class: 'toast-error',
                });
            },
            {
                enableHighAccuracy: true,
                maximumAge: 5000,
                timeout: 15000,
            },
        );
    };

    const stopTracking = (notifyServer = true) => {
        const wasTracking = isTracking.value;

        if (import.meta.client && watchId !== null) {
            navigator.geolocation.clearWatch(watchId);
            watchId = null;
        }

        isTracking.value = false;

        if (notifyServer && wasTracking && socket?.connected) {
            socket.emit('location:stop');
        }
    };

    const disconnect = () => {
        stopTracking(false);

        if (socket) {
            socket.disconnect();
            socket = null;
        }

        isConnected.value = false;
        liveLocations.value = {};
        myLocation.value = null;
        gpsError.value = null;
        lastSentAt = 0;
    };

    return {
        isConnected,
        isTracking,
        gpsError,
        liveLocations,
        myLocation,
        connect,
        disconnect,
        startTracking,
        stopTracking,
    };
};