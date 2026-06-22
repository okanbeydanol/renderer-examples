import type { NextFunction, Request, Response } from 'express';
import { logger } from '@/utils/logger';
import type { HttpException } from '@/exceptions/HttpException';

const errorMiddleware = (
  error: HttpException,
  req: Request,
  res: Response,
  next: NextFunction,
): void => {
  try {
    const status: number = error.status || 500;
    const message: string = error.message || 'Something went wrong';

    logger.info(`[${req.method}] ${req.path} Status: ${status}, Message: ${message}`);
    // Use the same { status: 'error', message } body as controllers and the
    // 404 handler. The numeric HTTP code goes in res.status() only.
    res.status(status).json({ message, status: 'error' });
  } catch (err) {
    next(err);
  }
};

export default errorMiddleware;
