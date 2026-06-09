import Shift from '../models/Shift.js';

/**
 * Returns the start of the current month (server local time).
 */
const startOfMonth = () => {
  const now = new Date();
  return new Date(now.getFullYear(), now.getMonth(), 1);
};

/**
 * GET /api/shifts/active
 * Returns the user's currently open shift, or null.
 */
export const getActiveShift = async (req, res, next) => {
  try {
    const shift = await Shift.findOne({ user: req.user._id, status: 'active' });
    res.json({ shift });
  } catch (err) {
    next(err);
  }
};

/**
 * POST /api/shifts/start
 * Starts a new shift. Fails if one is already active.
 */
export const startShift = async (req, res, next) => {
  try {
    const existing = await Shift.findOne({ user: req.user._id, status: 'active' });
    if (existing) {
      return res.status(409).json({ message: 'You already have an active shift' });
    }

    const shift = await Shift.create({
      user: req.user._id,
      startTime: new Date(),
      status: 'active',
    });

    res.status(201).json({ shift });
  } catch (err) {
    next(err);
  }
};

/**
 * POST /api/shifts/end
 * Ends the active shift, recording revenue and computed duration.
 */
export const endShift = async (req, res, next) => {
  try {
    const { revenue } = req.body;

    const shift = await Shift.findOne({ user: req.user._id, status: 'active' });
    if (!shift) {
      return res.status(404).json({ message: 'No active shift to end' });
    }

    const endTime = new Date();
    shift.endTime = endTime;
    shift.durationSeconds = Math.max(0, Math.floor((endTime - shift.startTime) / 1000));
    shift.revenue = Number(revenue) || 0;
    shift.status = 'completed';
    await shift.save();

    res.json({ shift });
  } catch (err) {
    next(err);
  }
};

/**
 * GET /api/shifts/history
 * Returns the user's completed shifts (most recent first).
 */
export const getHistory = async (req, res, next) => {
  try {
    const shifts = await Shift.find({ user: req.user._id, status: 'completed' })
      .sort({ startTime: -1 })
      .limit(200);
    res.json({ shifts });
  } catch (err) {
    next(err);
  }
};

/**
 * GET /api/shifts/stats
 * Aggregated personal stats: revenue MTD, total shifts, hours worked,
 * plus a 30-day daily revenue series for the chart.
 */
export const getStats = async (req, res, next) => {
  try {
    const userId = req.user._id;

    const completed = await Shift.find({ user: userId, status: 'completed' });

    const monthStart = startOfMonth();
    let revenueMTD = 0;
    let totalRevenue = 0;
    let totalSeconds = 0;

    completed.forEach((s) => {
      totalRevenue += s.revenue;
      totalSeconds += s.durationSeconds;
      if (s.startTime >= monthStart) revenueMTD += s.revenue;
    });

    // Build a 30-day daily revenue series (oldest -> newest).
    const series = buildDailySeries(completed, 30);

    res.json({
      stats: {
        revenueMTD,
        totalRevenue,
        totalShifts: completed.length,
        hoursWorked: Number((totalSeconds / 3600).toFixed(2)),
      },
      series,
    });
  } catch (err) {
    next(err);
  }
};

/**
 * Builds a daily revenue series for the last `days` days.
 * Returns [{ date: 'YYYY-MM-DD', revenue: Number }].
 */
export const buildDailySeries = (shifts, days) => {
  const buckets = new Map();
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  for (let i = days - 1; i >= 0; i -= 1) {
    const d = new Date(today);
    d.setDate(today.getDate() - i);
    buckets.set(d.toISOString().slice(0, 10), 0);
  }

  shifts.forEach((s) => {
    const key = new Date(s.startTime).toISOString().slice(0, 10);
    if (buckets.has(key)) buckets.set(key, buckets.get(key) + s.revenue);
  });

  return Array.from(buckets, ([date, revenue]) => ({ date, revenue }));
};
