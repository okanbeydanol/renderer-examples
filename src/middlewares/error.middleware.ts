import type { NextFunction, Request, Response } from 'express';
import { logger } from '@/utils/logger';
import { fail } from '@/core/envelope';
import type { HttpException } from '@/exceptions/HttpException';

const codeForStatus = (status: number): string => {
  if (status === 404) {
    return 'NOT_FOUND';
  }
  if (status === 400) {
    return 'BAD_REQUEST';
  }
  if (status >= 500) {
    return 'INTERNAL_ERROR';
  }

  return 'ERROR';
};

const errorMiddleware = (
  error: HttpException,
  req: Request,
  res: Response,
  next: NextFunction,
): void => {
  try {
    const status: number = error.status || 500;
    const message: string = error.message || 'Something went wrong';

    logger.info(`[${req.method}] ${req.path} -> ${status}: ${message}`);
    // Errors go out in the same { error: { code, message } } envelope the spec promises.
    res.status(status).json(fail(codeForStatus(status), message));
  } catch (err) {
    next(err);
  }
};

export default errorMiddleware;
