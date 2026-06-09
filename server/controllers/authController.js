import User from '../models/User.js';
import { signToken } from '../utils/token.js';

const publicUser = (user) => ({
  id: user._id,
  name: user.name,
  email: user.email,
  role: user.role,
  isActive: user.isActive,
});

/**
 * POST /api/auth/login
 * Authenticates a user and returns a JWT + safe user object.
 */
export const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    // Password is select:false on the model, so request it explicitly.
    const user = await User.findOne({ email }).select('+password');

    // Same generic message whether email or password is wrong (no enumeration).
    if (!user || !(await user.comparePassword(password))) {
      return res.status(401).json({ message: 'Invalid email or password' });
    }

    // Soft-deleted accounts cannot sign in.
    if (!user.isActive) {
      return res.status(403).json({ message: 'This account has been deactivated' });
    }

    const token = signToken(user);
    res.json({ token, user: publicUser(user) });
  } catch (err) {
    next(err);
  }
};

/**
 * GET /api/auth/me
 * Returns the currently authenticated user.
 */
export const me = async (req, res, next) => {
  try {
    res.json({ user: publicUser(req.user) });
  } catch (err) {
    next(err);
  }
};

/**
 * POST /api/auth/employees  (admin only)
 * Creates a new employee (or admin) account. No public self-registration.
 */
export const createEmployee = async (req, res, next) => {
  try {
    const { name, email, password, role } = req.body;

    const existing = await User.findOne({ email });
    if (existing) {
      return res.status(409).json({ message: 'A user with that email already exists' });
    }

    const user = await User.create({
      name,
      email,
      password,
      role: role === 'admin' ? 'admin' : 'employee',
    });

    res.status(201).json({ user: publicUser(user) });
  } catch (err) {
    next(err);
  }
};
