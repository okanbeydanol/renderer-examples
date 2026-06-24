import type { NextFunction, Request, Response } from 'express';
import { fail } from '@/core/envelope';
import { MOCK_LATENCY_MS } from '@/config/index';

const MAX_DELAY_MS = 60000;

const toNumber = (value: unknown): number => {
  const n = Number(value);

  return Number.isFinite(n) ? n : 0;
};

/**
 * Lets Flutter devs simulate slow networks and error responses without any
 * backend code, so loading spinners and error states are testable:
 *   ?_delay=1500   or header X-Mock-Delay: 1500   -> artificial latency
 *   ?_status=500   or header X-Mock-Status: 500   -> forced error response
 * A baseline delay can be set globally via the MOCK_LATENCY_MS env var.
 * (The ?_empty=true list toggle is handled in the CRUD list handler.)
 * @param {Request} req - Express request.
 * @param {Response} res - Express response.
 * @param {NextFunction} next - Express next callback.
 */
export const mockControls = (req: Request, res: Response, next: NextFunction): void => {
  const delay = toNumber(req.header('x-mock-delay') ?? req.query._delay ?? MOCK_LATENCY_MS ?? 0);
  const status = toNumber(req.header('x-mock-status') ?? req.query._status ?? 0);

  const proceed = (): void => {
    if (status >= 400) {
      res
        .status(status)
        .json(fail(`FORCED_${status}`, `Forced ${status} response via mock control`));

      return;
    }
    next();
  };

  if (delay > 0) {
    setTimeout(proceed, Math.min(delay, MAX_DELAY_MS));

    return;
  }
  proceed();
};
