import { type Socket, Server as SocketIoServer } from 'socket.io';
import { createServer } from 'http';

import type express from 'express';
import { ORIGIN } from '@/config/index';
import { logger } from '@/utils/logger';

// Event name constants — keep client and server in sync by importing from here.
export const listeners = {
  echo: 'echo',
  ping: 'ping',
} as const;

export interface IAcknowledgementResponse<T = null> {
  status: 'success' | 'error';
  message: string;
  error: boolean;
  data?: T;
}

export interface ISocketProviderType {
  httpServer: ReturnType<typeof createServer>;
  io: SocketIoServer;
}

/**
 * Creates the HTTP server (shared with Express) and attaches a Socket.IO server
 * with a couple of example events. Extend `io.on('connection', ...)` to add more.
 * @param {express.Application} app - The Express application to wrap.
 * @returns {ISocketProviderType} The HTTP server and Socket.IO server.
 */
export const CoreSocketProvider = (app: express.Application): ISocketProviderType => {
  const httpServer = createServer(app);
  const io = new SocketIoServer(httpServer, {
    cors: {
      credentials: true,
      methods: ['GET', 'POST'],
      origin: ORIGIN ?? '*',
    },
  });

  io.on('connection', (socket: Socket): void => {
    logger.info(`[socket] connected: ${socket.id}`);

    // Example request/response: client emits 'ping' with an ack callback.
    socket.on(listeners.ping, (ack?: (response: IAcknowledgementResponse) => void) => {
      ack?.({ error: false, message: 'pong', status: 'success' });
    });

    // Example payload echo: client emits 'echo' with data + ack callback.
    socket.on(
      listeners.echo,
      (payload: unknown, ack?: (response: IAcknowledgementResponse<unknown>) => void) => {
        ack?.({ data: payload, error: false, message: 'echo', status: 'success' });
      },
    );

    socket.on('disconnect', () => {
      logger.info(`[socket] disconnected: ${socket.id}`);
    });
  });

  return { httpServer, io };
};
