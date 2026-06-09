import { validationResult } from 'express-validator';

/**
 * Collects express-validator results and returns a 400 with a clean
 * field/message list if any validation rule failed.
 */
export const handleValidation = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      message: 'Validation failed',
      errors: errors.array().map((e) => ({ field: e.path, message: e.msg })),
    });
  }
  next();
};
