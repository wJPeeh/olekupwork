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
import {
  listGroups,
  createGroup,
  updateGroup,
  deleteGroup,
} from '../controllers/groupController.js';
import { protect, adminOnly } from '../middleware/auth.js';
import { handleValidation } from '../middleware/validate.js';

const router = Router();

// All admin routes require auth + admin role.
router.use(protect, adminOnly);

router.get('/overview', getOverview);

// Team management
router.get('/employees', listEmployees);

const GROUP_COLORS = ['gold', 'blue', 'green', 'red', 'purple', 'orange', 'gray'];

// Groups (teams) admins create to organise employees.
router.get('/groups', listGroups);
router.post(
  '/groups',
  [
    body('name').trim().isLength({ min: 2, max: 40 }).withMessage('Group name must be 2-40 characters'),
    body('color').optional().isIn(GROUP_COLORS).withMessage('Invalid colour'),
  ],
  handleValidation,
  createGroup
);
router.put(
  '/groups/:id',
  [
    param('id').isMongoId().withMessage('Invalid group id'),
    body('name').optional().trim().isLength({ min: 2, max: 40 }).withMessage('Group name must be 2-40 characters'),
    body('color').optional().isIn(GROUP_COLORS).withMessage('Invalid colour'),
  ],
  handleValidation,
  updateGroup
);
router.delete(
  '/groups/:id',
  [param('id').isMongoId().withMessage('Invalid group id')],
  handleValidation,
  deleteGroup
);

const idParam = [param('id').isMongoId().withMessage('Invalid employee id')];

router.get('/employees/:id', idParam, handleValidation, getEmployeeDetail);

router.get('/employees/:id/shifts', idParam, handleValidation, getEmployeeShifts);

router.put(
  '/employees/:id',
  [
    ...idParam,
    body('name').optional().trim().isLength({ min: 2, max: 60 }).withMessage('Name must be 2-60 characters'),
    body('email').optional().isEmail().withMessage('Valid email required').normalizeEmail(),
    body('groupId')
      .optional({ nullable: true })
      .custom((v) => v === null || v === '' || /^[0-9a-fA-F]{24}$/.test(v))
      .withMessage('Invalid group id'),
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
