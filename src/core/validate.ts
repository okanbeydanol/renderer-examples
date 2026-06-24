import type { ZodType } from 'zod';

import type { NextFunction, Request, Response } from 'express';
import { fail } from '@/core/envelope';

/**
 * Express middleware that validates req.body against a Zod schema. On failure
 * it responds 400 with the error envelope and the list of issues; on success
 * it replaces req.body with the parsed (and stripped) data and continues.
 * @param {ZodType} schema - The Zod schema to validate the body against.
 * @returns {Function} An Express middleware.
 */
export const validateBody =
  (schema: ZodType) =>
  (req: Request, res: Response, next: NextFunction): void => {
    const result = schema.safeParse(req.body);
    if (!result.success) {
      res.status(400).json(
        fail(
          'VALIDATION_ERROR',
          'Request body failed validation',
          result.error.issues.map((issue) => ({
            path: issue.path.join('.'),
            message: issue.message,
          })),
        ),
      );

      return;
    }
    req.body = result.data;
    next();
  };
