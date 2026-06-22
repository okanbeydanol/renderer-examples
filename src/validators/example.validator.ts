import { type ValidationChain, body } from 'express-validator';

// Validation chains run before the controller.
// The controller reads the outcome via validationResult(req) and returns 400 on failure.
export const createExampleValidator: ValidationChain[] = [
  body('name').isString().trim().notEmpty().withMessage('name is required'),
  body('value').isNumeric().withMessage('value must be a number'),
];

const exampleValidators = {
  createExampleValidator,
};

export default exampleValidators;
