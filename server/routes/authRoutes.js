import { Router } from 'express';
import rateLimit from 'express-rate-limit';
import { body } from 'express-validator';
import { login, me, createEmployee } from '../controllers/authController.js';
import { protect, adminOnly } from '../middleware/auth.js';
import { handleValidation } from '../middleware/validate.js';

const router = Router();

// Limit login attempts: 10 per 15 minutes per IP.
const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 10,
  standardHeaders: true,
  legacyHeaders: false,
  message: { message: 'Too many login attempts. Please try again later.' },
});

router.post(
  '/login',
  loginLimiter,
  [
    body('email').isEmail().withMessage('Valid email required').normalizeEmail(),
    body('password').isString().notEmpty().withMessage('Password required'),
  ],
  handleValidation,
  login
);

router.get('/me', protect, me);

router.post(
  '/employees',
  protect,
  adminOnly,
  [
    body('name').trim().isLength({ min: 2, max: 60 }).withMessage('Name must be 2-60 characters'),
    body('email').isEmail().withMessage('Valid email required').normalizeEmail(),
    body('password')
      .isLength({ min: 8 })
      .withMessage('Password must be at least 8 characters'),
    body('role').optional().isIn(['employee', 'admin']).withMessage('Invalid role'),
  ],
  handleValidation,
  createEmployee
);

export default router;
