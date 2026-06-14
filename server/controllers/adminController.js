import User from '../models/User.js';
import Shift from '../models/Shift.js';
import Group from '../models/Group.js';
import { buildDailySeries } from './shiftController.js';

const startOfMonth = () => {
  const now = new Date();
  return new Date(now.getFullYear(), now.getMonth(), 1);
};

/**
 * GET /api/admin/overview
 * Team-wide summary: per-employee stats, totals, active count, 30-day series.
 */
export const getOverview = async (req, res, next) => {
  try {
    // Main dashboard only counts active (non-deleted) employees.
    const employees = await User.find({ role: 'employee', isActive: true }).sort({ name: 1 });
    const shifts = await Shift.find({}).populate('user', 'name email');

    const monthStart = startOfMonth();
    const byUser = new Map();

    employees.forEach((e) => {
      byUser.set(String(e._id), {
        id: e._id,
        name: e.name,
        email: e.email,
        totalRevenue: 0,
        revenueMTD: 0,
        totalShifts: 0,
        totalSeconds: 0,
        activeShift: null,
        lastShift: null,
      });
    });

    let teamRevenue = 0;
    let teamRevenueMTD = 0;
    let activeCount = 0;

    shifts.forEach((s) => {
      const key = s.user ? String(s.user._id) : null;
      const row = key && byUser.get(key);
      if (!row) return;

      if (s.status === 'active') {
        row.activeShift = { id: s._id, startTime: s.startTime };
        activeCount += 1;
        return;
      }

      // completed shift
      row.totalRevenue += s.revenue;
      row.totalSeconds += s.durationSeconds;
      row.totalShifts += 1;
      teamRevenue += s.revenue;
      if (s.startTime >= monthStart) {
        row.revenueMTD += s.revenue;
        teamRevenueMTD += s.revenue;
      }
      if (!row.lastShift || s.startTime > row.lastShift.startTime) {
        row.lastShift = {
          startTime: s.startTime,
          endTime: s.endTime,
          durationSeconds: s.durationSeconds,
          revenue: s.revenue,
        };
      }
    });

    const completedShifts = shifts.filter((s) => s.status === 'completed');
    const series = buildDailySeries(completedShifts, 30);

    const rows = Array.from(byUser.values()).map((r) => ({
      ...r,
      hoursWorked: Number((r.totalSeconds / 3600).toFixed(2)),
    }));

    res.json({
      employees: rows,
      totals: {
        teamRevenue,
        teamRevenueMTD,
        employeeCount: employees.length,
        activeCount,
      },
      series,
    });
  } catch (err) {
    next(err);
  }
};

/**
 * GET /api/admin/employees/:id/shifts
 * Full shift history for a single employee.
 */
export const getEmployeeShifts = async (req, res, next) => {
  try {
    const shifts = await Shift.find({ user: req.params.id })
      .sort({ startTime: -1 })
      .limit(500);
    res.json({ shifts });
  } catch (err) {
    next(err);
  }
};

/**
 * Aggregates a list of shifts into per-user stats keyed by user id.
 */
const aggregateByUser = (shifts) => {
  const monthStart = startOfMonth();
  const map = new Map();

  const ensure = (id) => {
    if (!map.has(id)) {
      map.set(id, {
        totalRevenue: 0,
        revenueMTD: 0,
        totalSeconds: 0,
        totalShifts: 0,
        activeShift: null,
        lastShift: null,
      });
    }
    return map.get(id);
  };

  shifts.forEach((s) => {
    const id = s.user ? String(s.user._id || s.user) : null;
    if (!id) return;
    const row = ensure(id);

    if (s.status === 'active') {
      row.activeShift = { id: s._id, startTime: s.startTime };
      return;
    }

    row.totalRevenue += s.revenue;
    row.totalSeconds += s.durationSeconds;
    row.totalShifts += 1;
    if (s.startTime >= monthStart) row.revenueMTD += s.revenue;
    if (!row.lastShift || s.startTime > row.lastShift.startTime) {
      row.lastShift = {
        startTime: s.startTime,
        endTime: s.endTime,
        durationSeconds: s.durationSeconds,
        revenue: s.revenue,
      };
    }
  });

  return map;
};

/**
 * GET /api/admin/employees
 * Full employee directory (including soft-deleted) with aggregated stats,
 * for the Team Management page.
 */
export const listEmployees = async (req, res, next) => {
  try {
    const employees = await User.find({ role: 'employee' })
      .sort({ name: 1 })
      .populate('group', 'name color');
    const shifts = await Shift.find({}).select('user status startTime endTime durationSeconds revenue');
    const stats = aggregateByUser(shifts);

    const rows = employees.map((e) => {
      const s = stats.get(String(e._id)) || {};
      return {
        id: e._id,
        name: e.name,
        email: e.email,
        isActive: e.isActive,
        createdAt: e.createdAt,
        group: e.group ? { id: e.group._id, name: e.group.name, color: e.group.color } : null,
        totalShifts: s.totalShifts || 0,
        totalRevenue: s.totalRevenue || 0,
        hoursWorked: Number(((s.totalSeconds || 0) / 3600).toFixed(2)),
        activeShift: s.activeShift || null,
      };
    });

    res.json({ employees: rows });
  } catch (err) {
    next(err);
  }
};

/**
 * GET /api/admin/employees/:id
 * Single employee detail: profile, aggregated stats, and a 30-day series.
 */
export const getEmployeeDetail = async (req, res, next) => {
  try {
    const employee = await User.findOne({ _id: req.params.id, role: 'employee' });
    if (!employee) {
      return res.status(404).json({ message: 'Employee not found' });
    }

    const shifts = await Shift.find({ user: employee._id }).sort({ startTime: -1 });
    const completed = shifts.filter((s) => s.status === 'completed');
    const activeShift = shifts.find((s) => s.status === 'active') || null;

    const totalSeconds = completed.reduce((sum, s) => sum + s.durationSeconds, 0);
    const totalRevenue = completed.reduce((sum, s) => sum + s.revenue, 0);
    const totalShifts = completed.length;
    const avgShiftSeconds = totalShifts ? Math.round(totalSeconds / totalShifts) : 0;

    res.json({
      employee: {
        id: employee._id,
        name: employee.name,
        email: employee.email,
        isActive: employee.isActive,
        createdAt: employee.createdAt,
        activeShift: activeShift ? { id: activeShift._id, startTime: activeShift.startTime } : null,
      },
      stats: {
        totalShifts,
        totalHours: Number((totalSeconds / 3600).toFixed(2)),
        totalRevenue,
        avgShiftSeconds,
      },
      shifts: completed,
      series: buildDailySeries(completed, 30),
    });
  } catch (err) {
    next(err);
  }
};

/**
 * PATCH /api/admin/shifts/:shiftId/revenue
 * Updates the revenue recorded for a completed shift. The new value flows
 * straight into every aggregate (total revenue, MTD, charts) on the next read.
 */
export const updateShiftRevenue = async (req, res, next) => {
  try {
    const { revenue } = req.body;

    const shift = await Shift.findById(req.params.shiftId);
    if (!shift) {
      return res.status(404).json({ message: 'Shift not found' });
    }
    if (shift.status !== 'completed') {
      return res.status(400).json({ message: 'Only completed shifts can have their revenue edited' });
    }

    shift.revenue = revenue;
    await shift.save();

    res.json({
      shift: {
        _id: shift._id,
        startTime: shift.startTime,
        endTime: shift.endTime,
        durationSeconds: shift.durationSeconds,
        revenue: shift.revenue,
        status: shift.status,
      },
    });
  } catch (err) {
    next(err);
  }
};

/**
 * PUT /api/admin/employees/:id
 * Updates an employee's name and email.
 */
export const updateEmployee = async (req, res, next) => {
  try {
    const { name, email, groupId } = req.body;

    const employee = await User.findOne({ _id: req.params.id, role: 'employee' });
    if (!employee) {
      return res.status(404).json({ message: 'Employee not found' });
    }

    // Guard against assigning an email already used by someone else.
    if (email && email !== employee.email) {
      const clash = await User.findOne({ email, _id: { $ne: employee._id } });
      if (clash) {
        return res.status(409).json({ message: 'A user with that email already exists' });
      }
      employee.email = email;
    }
    if (name) employee.name = name;

    // groupId === null clears the assignment; a valid id assigns to that group.
    if (groupId !== undefined) {
      if (groupId === null || groupId === '') {
        employee.group = null;
      } else {
        const group = await Group.findById(groupId);
        if (!group) {
          return res.status(404).json({ message: 'Group not found' });
        }
        employee.group = group._id;
      }
    }

    await employee.save();
    await employee.populate('group', 'name color');

    res.json({
      employee: {
        id: employee._id,
        name: employee.name,
        email: employee.email,
        isActive: employee.isActive,
        createdAt: employee.createdAt,
        group: employee.group
          ? { id: employee.group._id, name: employee.group.name, color: employee.group.color }
          : null,
      },
    });
  } catch (err) {
    next(err);
  }
};

/**
 * DELETE /api/admin/employees/:id
 * Soft delete: marks the employee inactive but keeps their shift history.
 * Admins cannot delete themselves.
 */
export const deleteEmployee = async (req, res, next) => {
  try {
    if (String(req.params.id) === String(req.user._id)) {
      return res.status(400).json({ message: 'You cannot delete your own account' });
    }

    const employee = await User.findById(req.params.id);
    if (!employee) {
      return res.status(404).json({ message: 'Employee not found' });
    }

    employee.isActive = false;
    await employee.save();

    res.json({ message: 'Employee deactivated', id: employee._id });
  } catch (err) {
    next(err);
  }
};
