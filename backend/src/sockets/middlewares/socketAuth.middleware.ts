import { Socket } from "socket.io";
import { verifyToken } from "../../utils/jwt.utils";

export const socketAuthMiddleware = (
    socket: Socket,
    next: (err?: Error) => void,
): void => {
    // from frontend (socket.io client) it comes in the auth object
    // from postman it comes in the bearer header
    const authToken = socket.handshake.auth?.token as string | undefined;

    const authHeader = socket.handshake.headers.authorization;
    const headerToken = authHeader?.startsWith('Bearer ')
        ? authHeader.split(' ')[1]
        : undefined;

    const token = authToken || headerToken;

    if (!token) {
        next(new Error('Unauthorized'));
        return;
    }

    try {
        const decoded = verifyToken(token);

        if (!decoded?.uuid) {
            next(new Error('Invalid or expired token'));
            return;
        }

        socket.data.user = decoded;

        next();
    } catch {
        next(new Error('Invalid or expired token'));
    }
};