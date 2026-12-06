import http from 'http';
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import rootRouter from './api/routes';
import { errorHandler } from './middlewares/error.middleware';
import { config } from './config/env.config';
import { startCronJobs } from './api/shared/cron.service';
import { logger } from './config/logger.config';
import { pinoHttp } from 'pino-http';
import { initSocketServer } from './sockets';

const app = express();

const isDev = config.nodeEnv !== 'production';

app.use(pinoHttp({ logger }));

app.use(express.json());

const PORT = Number(config.port) || 3000;

// enabling cross origin resources in helmet
// so the frontend can show files originating from the backend
app.use(
  helmet({
    crossOriginResourcePolicy: { policy: 'cross-origin' },
  }),
);

app.use(
  cors({
    origin: isDev ? true : config.frontendUrl,
    credentials: true,
  }),
);

app.use('/api', rootRouter);

app.use(errorHandler);

// creating a http server and binding the Socket.io on it
// from now on both Express and Socket.io are running on the same port
const httpServer = http.createServer(app);

export const io = initSocketServer(httpServer);

// the httpServer returns an error event instead of returning the error in a callback
httpServer.on('error', (error: Error) => {
  logger.fatal({ err: error }, 'Server startup failed!');
  process.exitCode = 1;
});

httpServer.listen(Number(PORT), '0.0.0.0', () => {
  logger.info({ port: PORT }, 'Server started');

  // starting Cron background processes, only after a succesfull server startup
  startCronJobs();
});
