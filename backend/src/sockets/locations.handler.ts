import { Server, Socket } from "socket.io";
import * as locationsService from '../api/locations/locations.service';
import { locationUpdateSchema } from "../api/locations/locations.validation";
import { logger } from '../config/logger.config';
import { getGroupRoom, getUserRoom } from "./locations.rooms";

export const registerLocationHandlers = async (io: Server, socket: Socket): Promise<void> => {
    const userUuid = socket.data.user?.uuid as string | undefined;

    if (!userUuid) {
        socket.disconnect(true);
        return;
    }

    // loading the sharing rules and joining the group-rooms
    try {
        const groupUuids = await locationsService.initUserSession(userUuid);

        const roomsToJoin = [
            getUserRoom(userUuid),
            ...groupUuids.map((groupUuid: string) => getGroupRoom(groupUuid)),
        ];

        await socket.join(roomsToJoin);

        logger.info({ userUuid, groupCount: groupUuids.length }, 'User connected to location socket');
    } catch (err) {
        logger.error({ err, userUuid }, 'Failed to initialize user location session');
        // notifying the user (frontend)
        socket.emit('location:error', { message: 'Failed to initialize user location session' });
        socket.disconnect(true);
        return;
    }

    // getting live location and broadcasting it
    socket.on('location:update', (payload: unknown) => {
        const parsedPayload = locationUpdateSchema.safeParse(payload);

        if (!parsedPayload.success) {
            socket.emit('location:error', {
                message: parsedPayload.error.issues[0]?.message || 'Invalid coordinates',
            });

            return;
        }

        const { latitude, longitude } = parsedPayload.data;
        const { targetGroupUuids, updatedAt } = locationsService.updateLiveLocation(
            userUuid, latitude, longitude,
        );

        // with an empty array [] socket.io would send it to everyone
        if (targetGroupUuids.length > 0) {
            const targetRooms = targetGroupUuids.map((groupUuid: string) => getGroupRoom(groupUuid));

            socket.to(targetRooms).emit('location:updated', {
                user_uuid: userUuid,
                latitude,
                longitude,
                updated_at: new Date(updatedAt).toISOString(),
            });
        }
    });

    const handleUserOffline = async (reason: 'disconnect' | 'location_stop'): Promise<void> => {
        try {
            const clearSession = reason === 'disconnect';
            const notifiedGroupUuids = await locationsService.persistAndCleanSession(userUuid, clearSession);

            if (notifiedGroupUuids.length > 0) {
                const notifiedRooms = notifiedGroupUuids.map((groupUuid: string) => getGroupRoom(groupUuid));

                io.to(notifiedRooms).emit('location:offline', {
                    user_uuid: userUuid,
                    last_seen_at: new Date().toISOString(),
                });
            }

            logger.info({ userUuid, reason }, 'User marked offline on location socket');
        } catch (err) {
            logger.error({ err, userUuid, reason }, 'Error while marking user offline');
        }
    };

    // full socket disconnect -> saving in db, memory cleaning and offline signal
    socket.on('disconnect', (): void => {
        void handleUserOffline('disconnect');
    });

    // client stopped gps tracking - immediately mark user offline
    socket.on('location:stop', (): void => {
        void handleUserOffline('location_stop');
    })
};