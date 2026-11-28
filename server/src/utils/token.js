import jwt from 'jsonwebtoken';

/**
 * Generate a signed JWT token containing the user's ID
 * @param {string} id
 * @returns {string}
 */
export const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || '7d',
  });
};

/**
 * Common cookie options
 */
export const getCookieOptions = () => {
  const isProd = process.env.NODE_ENV === 'production';
  return {
    httpOnly: true,
    secure: isProd, // HTTPS only in production
    sameSite: isProd ? 'none' : 'lax', // 'none' required for cross-domain in prod, 'lax' for local dev
    maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days in ms
  };
};

/**
 * Set HTTP-only authentication cookie and send JSON response
 * @param {import('express').Response} res
 * @param {object} user
 * @param {number} statusCode
 * @param {string} message
 */
export const sendTokenResponse = (res, user, statusCode = 200, message = 'Success') => {
  const token = generateToken(user._id);
  const cookieOptions = getCookieOptions();

  res.cookie('token', token, cookieOptions);

  return res.status(statusCode).json({
    success: true,
    message,
    user: {
      id: user._id,
      name: user.name,
      email: user.email,
      phone: user.phone,
      role: user.role,
      avatarUrl: user.avatarUrl || '',
      isActive: user.isActive,
      createdAt: user.createdAt,
    },
  });
};

/**
 * Clear the authentication cookie
 * @param {import('express').Response} res
 */
export const clearTokenResponse = (res) => {
  const isProd = process.env.NODE_ENV === 'production';
  res.clearCookie('token', {
    httpOnly: true,
    secure: isProd,
    sameSite: isProd ? 'none' : 'lax',
  });
  return res.status(200).json({
    success: true,
    message: 'Logged out successfully',
  });
};
