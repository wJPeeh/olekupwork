import jwt from 'jsonwebtoken';

/**
 * Signs a JWT carrying the user id and role.
 * Expiration is controlled by JWT_EXPIRES_IN (defaults to 8h).
 */
export const signToken = (user) =>
  jwt.sign({ id: user._id, role: user.role }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || '8h',
  });
