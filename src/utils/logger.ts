import winston from 'winston';
import type { TransformableInfo } from 'logform';

const logFormat = winston.format.printf(
  (info: TransformableInfo) =>
    `[${String(info.timestamp)}] ${String(info.level)}: ${String(info.message)}`,
);

const logger = winston.createLogger({
  format: winston.format.combine(
    winston.format.timestamp({ format: 'YYYY-MM-DD HH:mm:ss' }),
    logFormat,
  ),
  transports: [
    new winston.transports.Console({
      format: winston.format.combine(
        winston.format.timestamp({ format: 'YYYY-MM-DD HH:mm:ss' }),
        winston.format.splat(),
        winston.format.colorize(),
        logFormat,
      ),
    }),
  ],
});

// Adapter so morgan can stream HTTP logs through winston.
const stream = {
  write: (message: string): void => {
    logger.info(message.substring(0, message.lastIndexOf('\n')));
  },
};

export { logger, stream };
