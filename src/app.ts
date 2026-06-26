import compression from 'compression';
import hpp from 'hpp';
import morgan from 'morgan';
import cookieParser from 'cookie-parser';
import cors from 'cors';
import helmet from 'helmet';
import swaggerUi from 'swagger-ui-express';
import { faker } from '@faker-js/faker';

import express, { json, urlencoded } from 'express';
import errorMiddleware from '@middlewares/error.middleware';
import { CREDENTIALS, FAKER_SEED, JSON_LIMIT, LOG_FORMAT, ORIGIN, PORT } from '@/config/index';
import { logger, stream } from '@/utils/logger';
import type { IRoute } from '@/types/IRoute';
import { CoreSocketProvider, type ISocketProviderType } from '@/socket';
import { mockControls } from '@/core/mock-controls';
import { resetAllCollections, seedAllCollections } from '@/core/store';
import { resourceIndex } from '@/core/registry-index';
import { buildOpenApiDocument } from '@/openapi/document';
import { fail, ok } from '@/core/envelope';

const app = express();

// Socket.IO is attached to the same HTTP server Express runs on.
export const socketProvider: ISocketProviderType = CoreSocketProvider(app);

const port = Number.parseInt(PORT ?? '4000', 10);
const format = LOG_FORMAT ?? 'dev';
const origin = ORIGIN ?? '*';
const jsonLimit = JSON_LIMIT ?? '30';

const initializeMiddlewares = (): void => {
  app.use(hpp());
  // CSP disabled so Swagger UI's inline assets render.
  app.use(helmet({ contentSecurityPolicy: false }));
  app.use(morgan(format, { stream }));
  app.use(cors({ credentials: CREDENTIALS, origin }));
  app.use(compression());
  app.use(json({ limit: `${jsonLimit}mb` }));
  app.use(urlencoded({ extended: true }));
  app.use(cookieParser());
  app.use(express.static('public'));
  // Latency / forced-error simulation for every route registered after this.
  app.use(mockControls);
};

// Self-listing index + health + reset, so a dev can orient instantly.
const initializeMeta = (): void => {
  app.get('/', (_req, res) => {
    res.json(
      ok({ name: 'Mock API', docs: '/docs', openapi: '/openapi.json', resources: resourceIndex }),
    );
  });
  app.get('/health', (_req, res) => {
    res.json(ok({ status: 'ok', uptime: process.uptime() }));
  });
  app.post('/__reset', (_req, res) => {
    resetAllCollections();
    res.json(ok({ reset: true }));
  });
};

const initializeRoutes = (routes: IRoute[]): void => {
  routes.forEach((route): void => {
    app.use(route.path, route.route);
  });
};

// Swagger UI + the raw spec. The spec is built here, after all resource modules
// Have been imported (by server.ts), so the registry is fully populated.
const initializeDocs = (): void => {
  const document = buildOpenApiDocument();
  app.get('/openapi.json', (_req, res) => {
    res.json(document);
  });
  app.use(
    '/docs',
    swaggerUi.serve,
    swaggerUi.setup(document, { customSiteTitle: 'Mock API docs' }),
  );
};

// 404 — must come AFTER all routes so it only catches unmatched paths.
const handleNotFound = (): void => {
  app.use((_req, res) => {
    res.status(404).json(fail('NOT_FOUND', 'Route not found'));
  });
};

// Error handler — registered LAST so it receives anything passed to next(err).
const initializeErrorHandling = (): void => {
  app.use(errorMiddleware);
};

const listenHttpServer = (): Promise<void> =>
  // eslint-disable-next-line promise/avoid-new
  new Promise((resolve, reject) => {
    socketProvider.httpServer
      .listen(port, () => {
        logger.info(`Mock API listening on :${port}  (docs: /docs)`);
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
      // Deterministic dummy data when FAKER_SEED is set (reproducible across runs).
      if (FAKER_SEED) {
        faker.seed(Number(FAKER_SEED));
      }
      seedAllCollections();

      initializeMiddlewares();
      initializeMeta();
      initializeRoutes(routes);
      initializeDocs();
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
