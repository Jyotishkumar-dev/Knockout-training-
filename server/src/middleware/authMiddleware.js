import jwt from 'jsonwebtoken';
import User from '../models/User.js';

/**
 * Protect routes by verifying JWT in HTTP-only cookie (or Authorization header)
 */
export const protect = async (req, res, next) => {
  let token;

  // 1. Read token primarily from secure HTTP-only cookie
  if (req.cookies && req.cookies.token) {
    token = req.cookies.token;
  }
  // Fallback: Authorization Bearer header
  else if (
    req.headers.authorization &&
    req.headers.authorization.startsWith('Bearer ')
  ) {
    token = req.headers.authorization.split(' ')[1];
  }

  if (!token) {
    return res.status(401).json({
      success: false,
      message: 'Not authorized: No authentication token provided',
    });
  }

  try {
    // 2. Verify token
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    // 3. Fetch active user from database
    const user = await User.findById(decoded.id);

    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'Not authorized: User no longer exists',
      });
    }

    if (!user.isActive) {
      return res.status(401).json({
        success: false,
        message: 'Account suspended: Please contact gym management',
      });
    }

    // 4. Attach verified user to request
    req.user = user;
    next();
  } catch (error) {
    let message = 'Not authorized: Invalid token';
    if (error.name === 'TokenExpiredError') {
      message = 'Not authorized: Session expired, please log in again';
    }
    return res.status(401).json({
      success: false,
      message,
    });
  }
};

/**
 * Restrict access strictly to users with 'admin' role in database
 */
export const adminOnly = (req, res, next) => {
  if (req.user && req.user.role === 'admin') {
    return next();
  }

  return res.status(403).json({
    success: false,
    message: 'Access denied: Administrator privileges required',
  });
};
