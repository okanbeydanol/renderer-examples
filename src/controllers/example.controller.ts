import { type Result, type ValidationError, validationResult } from 'express-validator';

import type { Request, Response } from 'express';
import type {
  ICreateExampleRequestBody,
  IExample,
  IExampleResponse,
  IListExamplesResponse,
} from '@/types/IControllers/ExampleController/IExample';
import { HttpException } from '@/exceptions/HttpException';

// In-memory store standing in for a database. Swap this for a real provider
// (Mongo, SQLite, Postgres, ...) when you wire up persistence.
const examples: IExample[] = [
  { createdAt: new Date().toISOString(), id: '1', name: 'first', value: 42 },
];
let nextId = 2;

// GET /examples — list every example.
const getExamples = (_req: Request, res: Response<IListExamplesResponse>): void => {
  res.status(200).json({ data: examples, status: 'success' });
};

// GET /examples/:id — fetch one, or 404 via HttpException -> error middleware.
const getExampleById = (req: Request, res: Response<IExampleResponse>): void => {
  const found = examples.find((e) => e.id === req.params.id);
  if (!found) {
    // Thrown errors are caught by asyncHandler and forwarded to errorMiddleware.
    // It converts the status + message into the JSON response.
    throw new HttpException(404, `Example '${req.params.id}' not found`);
  }
  res.status(200).json({ data: found, status: 'success' });
};

// POST /examples — validate the body, then create.
const createExample = (
  req: Request<Record<never, never>, unknown, ICreateExampleRequestBody>,
  res: Response<IExampleResponse>,
): void => {
  const errors: Result<ValidationError> = validationResult(req);
  if (!errors.isEmpty()) {
    res.status(400).json({ errors: errors.array(), message: 'Validation failed', status: 'error' });

    return;
  }

  const { name, value } = req.body;
  const created: IExample = {
    createdAt: new Date().toISOString(),
    id: String(nextId),
    name,
    value: Number(value),
  };
  nextId += 1;
  examples.push(created);

  res.status(201).json({ data: created, status: 'success' });
};

const ExampleController = {
  createExample,
  getExampleById,
  getExamples,
};

export { ExampleController };
