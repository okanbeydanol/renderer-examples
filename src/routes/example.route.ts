import { Router } from 'express';
import { asyncHandler } from '@/utils/async-handler';
import { ExampleController } from '@/controllers/example.controller';
import { createExampleValidator } from '@/validators/example.validator';

const Example = Router();

Example.get('/examples', asyncHandler(ExampleController.getExamples));
Example.get('/examples/:id', asyncHandler(ExampleController.getExampleById));
Example.post('/examples', createExampleValidator, asyncHandler(ExampleController.createExample));

export const exampleRoute = {
  path: '/',
  route: Example,
};
