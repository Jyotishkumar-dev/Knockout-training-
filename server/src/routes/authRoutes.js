import express from 'express';
import rateLimit from 'express-rate-limit';
import {
  register,
  login,
  getMe,
  logout,
  updateProfile,
  updatePassword,
} from '../controllers/authController.js';
import { protect, adminOnly } from '../middleware/authMiddleware.js';

const router = express.Router();

// Strict rate limiting on authentication attempts (25 requests per 15 minutes)
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 30,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: 'Too many authentication attempts from this IP, please try again in 15 minutes',
  },
});

// Public Authentication endpoints
router.post('/register', authLimiter, register);
router.post('/login', authLimiter, login);
router.post('/logout', logout);

// Protected Profile & Security endpoints
router.get('/me', protect, getMe);
router.put('/profile', protect, updateProfile);
router.put('/change-password', protect, updatePassword);

// Admin-only verification endpoint (used for role validation tests)
router.get('/admin-check', protect, adminOnly, (req, res) => {
  res.status(200).json({
    success: true,
    message: 'Admin access verified',
    admin: {
      id: req.user._id,
      name: req.user.name,
      role: req.user.role,
    },
  });
});

export default router;
