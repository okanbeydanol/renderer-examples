import type { ValidationError } from 'express-validator';

/**
 * The example resource entity. Replace these fields with your real model.
 */
export interface IExample {
  id: string;
  name: string;
  value: number;
  createdAt: string;
}

/** Body accepted by POST /examples. */
export interface ICreateExampleRequestBody {
  name: string;
  value: number;
}

// --- Response shapes -------------------------------------------------------
// Discriminated union on `status` keeps the frontend type-safe.
// A 'success' response always has data; an 'error' response always has a message.

export interface IListExamplesSuccessResponse {
  status: 'success';
  data: IExample[];
}

export interface IExampleSuccessResponse {
  status: 'success';
  data: IExample;
}

export interface IExampleErrorResponse {
  status: 'error';
  message: string;
  errors?: ValidationError[];
}

export type IListExamplesResponse = IListExamplesSuccessResponse | IExampleErrorResponse;
export type IExampleResponse = IExampleSuccessResponse | IExampleErrorResponse;
