import { Server } from 'socket.io';

let ioInstance: Server | null = null;

export const setSocketServer = (io: Server): void => {
    ioInstance = io;
};

export const getGroupRoom = (groupUuid: string): string => `group:${groupUuid}`;
export const getUserRoom = (userUuid: string): string => `user:${userUuid}`;

export const joinUserToGroupRoom = (userUuid: string, groupUuid: string): void => {
    if (!ioInstance) {
        return;
    }

    ioInstance.in(getUserRoom(userUuid)).socketsJoin(getGroupRoom(groupUuid));
};

export const leaveUserFromGroupRooms = (userUuid: string, groupUuids: string[]): void => {
    if (!ioInstance || groupUuids.length === 0) {
        return;
    }

    const userRoom = getUserRoom(userUuid);
    const groupRooms = groupUuids.map((groupUuid: string) => getGroupRoom(groupUuid));

    // user leaves the room so they will not get any more location from there
    ioInstance.in(userRoom).socketsLeave(groupRooms);

    // the rooms other members get notified about the user leaving
    ioInstance.to(groupRooms).except(userRoom).emit('location:offline', {
        user_uuid: userUuid,
        last_seen_at: new Date().toISOString(),
    });
};