import { Router } from 'express';
import { body } from 'express-validator';
import {
  getActiveShift,
  startShift,
  endShift,
  getHistory,
  getStats,
} from '../controllers/shiftController.js';
import { protect } from '../middleware/auth.js';
import { handleValidation } from '../middleware/validate.js';

const router = Router();

// All shift routes require authentication.
router.use(protect);

router.get('/active', getActiveShift);
router.post('/start', startShift);

router.post(
  '/end',
  [
    body('revenue')
      .isFloat({ min: 0 })
      .withMessage('Revenue must be a number >= 0'),
  ],
  handleValidation,
  endShift
);

router.get('/history', getHistory);
router.get('/stats', getStats);

export default router;
