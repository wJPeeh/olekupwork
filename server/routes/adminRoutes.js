import { Router } from 'express';
import { body, param } from 'express-validator';
import {
  getOverview,
  listEmployees,
  getEmployeeDetail,
  getEmployeeShifts,
  updateEmployee,
  updateShiftRevenue,
  deleteEmployee,
} from '../controllers/adminController.js';
import { protect, adminOnly } from '../middleware/auth.js';
import { handleValidation } from '../middleware/validate.js';

const router = Router();

// All admin routes require auth + admin role.
router.use(protect, adminOnly);

router.get('/overview', getOverview);

// Team management
router.get('/employees', listEmployees);

const idParam = [param('id').isMongoId().withMessage('Invalid employee id')];

router.get('/employees/:id', idParam, handleValidation, getEmployeeDetail);

router.get('/employees/:id/shifts', idParam, handleValidation, getEmployeeShifts);

router.put(
  '/employees/:id',
  [
    ...idParam,
    body('name').optional().trim().isLength({ min: 2, max: 60 }).withMessage('Name must be 2-60 characters'),
    body('email').optional().isEmail().withMessage('Valid email required').normalizeEmail(),
  ],
  handleValidation,
  updateEmployee
);

router.patch(
  '/shifts/:shiftId/revenue',
  [
    param('shiftId').isMongoId().withMessage('Invalid shift id'),
    body('revenue')
      .exists({ checkNull: true })
      .withMessage('Revenue is required')
      .bail()
      .isFloat({ min: 0 })
      .withMessage('Revenue must be a non-negative number')
      .toFloat(),
  ],
  handleValidation,
  updateShiftRevenue
);

router.delete('/employees/:id', idParam, handleValidation, deleteEmployee);

export default router;
