import { Server as HttpServer } from 'http';
import { Server, Socket } from 'socket.io';
import { config } from '../config/env.config';
import { registerLocationHandlers } from './locations.handler';
import { socketAuthMiddleware } from './middlewares/socketAuth.middleware';
import { setSocketServer } from './locations.rooms';
import { logger } from '../config/logger.config';

export const initSocketServer = (httpServer: HttpServer): Server => {
    const isDev = config.nodeEnv !== 'production';

    const io = new Server(httpServer, {
        cors: {
            origin: isDev ? true : config.frontendUrl,
            credentials: true,
        },
    });

    setSocketServer(io);

    // global jwt auth for every new websocket connection
    io.use(socketAuthMiddleware);

    io.on('connection', (socket: Socket) => {
        void registerLocationHandlers(io, socket);
    });

    logger.info('Socket.io server initialized');

    return io;
};