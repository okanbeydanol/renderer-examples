import compression from 'compression';
import hpp from 'hpp';
import morgan from 'morgan';
import cookieParser from 'cookie-parser';
import cors from 'cors';
import helmet from 'helmet';

import express, { json, urlencoded } from 'express';
import errorMiddleware from '@middlewares/error.middleware';
import { JSON_LIMIT, LOG_FORMAT, ORIGIN, PORT } from '@/config/index';
import { logger, stream } from '@/utils/logger';
import type { IRoute } from '@/types/IRoute';
import { CoreSocketProvider, type ISocketProviderType } from '@/socket';

const app = express();

// Socket.IO is attached to the same HTTP server Express runs on.
export const socketProvider: ISocketProviderType = CoreSocketProvider(app);

const port = PORT ?? 4000;
const format = LOG_FORMAT ?? 'dev';
const origin = ORIGIN ?? '*';
const jsonLimit = JSON_LIMIT ?? '30';

const initializeMiddlewares = (): void => {
  app.use(hpp());
  app.use(helmet());
  app.use(morgan(format, { stream }));
  app.use(cors({ credentials: true, origin }));
  app.use(compression());
  app.use(json({ limit: `${jsonLimit}mb` }));
  app.use(urlencoded({ extended: true }));
  app.use(cookieParser());
  // Anything dropped into ./public is served as a static asset.
  app.use(express.static('public'));
};

const initializeRoutes = (routes: IRoute[]): void => {
  routes.forEach((route): void => {
    app.use(route.path, route.route);
  });
};

// 404 handler — must come AFTER all routes so it only catches unmatched paths.
const handleNotFound = (): void => {
  app.use((_req, res) => {
    res.status(404).json({ message: 'Not found', status: 'error' });
  });
};

// Error handler — must be registered LAST so it receives anything passed to next(err).
const initializeErrorHandling = (): void => {
  app.use(errorMiddleware);
};

const listenHttpServer = (): Promise<void> =>
  // eslint-disable-next-line promise/avoid-new
  new Promise((resolve, reject) => {
    socketProvider.httpServer
      .listen(port, () => {
        logger.info(`Server listening on :${port}`);
        resolve();
      })
      .on('error', (err) => {
        logger.error(`Server: ${err.name}, Message: ${err.message}`);
        reject(err);
      });
  });

const App = (routes: IRoute[]): { listen: () => Promise<void> } => ({
  listen: async () => {
    try {
      initializeMiddlewares();
      initializeRoutes(routes);
      handleNotFound();
      initializeErrorHandling();
      await listenHttpServer();
    } catch (err) {
      logger.error(`Server: ${(err as Error).name}, Message: ${(err as Error).message}`);
      process.exit(1);
    }
  },
});

const handleExit = (): void => {
  // Use console.warn (synchronous stderr), not the winston logger.
  // Process.exit fires immediately, so async transports may not flush.
  console.warn('Exited cleanly');
  process.exit(0);
};

process.on('SIGINT', handleExit);
process.on('SIGTERM', handleExit);

export { App };
