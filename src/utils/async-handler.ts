import type { NextFunction, Request, Response } from 'express';

/**
 * Wraps an async route handler so any thrown error / rejected promise is
 * forwarded to Express's error middleware via next(error) instead of crashing
 * the process. Use it on every async controller in a route definition.
 * @param {Function} fn - The async route handler to wrap.
 * @returns {Function} An Express handler that catches and forwards errors.
 */
export const asyncHandler =
  (
    fn: (
      req: Request,
      res: Response,
      next: NextFunction,
    ) => Promise<void | Response | undefined> | void,
  ) =>
  (req: Request, res: Response, next: NextFunction): void => {
    void (async () => {
      try {
        await fn(req, res, next);
      } catch (error) {
        next(error);
      }
    })();
  };
