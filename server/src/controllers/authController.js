import User from '../models/User.js';
import { sendTokenResponse, clearTokenResponse } from '../utils/token.js';
import { queueWelcomeEmail, queueAdminRegistrationEmail } from '../services/email/emailNotificationService.js';

/**
 * @desc    Register a new user
 * @route   POST /api/auth/register
 * @access  Public
 */
export const register = async (req, res, next) => {
  try {
    const { name, email, phone, password } = req.body;

    // 1. Validation
    if (!name || !name.trim()) {
      return res.status(400).json({
        success: false,
        message: 'Name is required',
      });
    }

    if (!email || !email.trim()) {
      return res.status(400).json({
        success: false,
        message: 'Email address is required',
      });
    }

    const emailRegex = /^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/;
    const normalizedEmail = email.toLowerCase().trim();
    if (!emailRegex.test(normalizedEmail)) {
      return res.status(400).json({
        success: false,
        message: 'Please provide a valid email address',
      });
    }

    if (!password || password.length < 6) {
      return res.status(400).json({
        success: false,
        message: 'Password must be at least 6 characters',
      });
    }

    // 2. Check if user already exists
    const existingUser = await User.findOne({ email: normalizedEmail });
    if (existingUser) {
      return res.status(409).json({
        success: false,
        message: 'An account with this email address already exists',
      });
    }

    // 3. Create user (Enforcing role: 'user' for all public registrations)
    const user = await User.create({
      name: name.trim(),
      email: normalizedEmail,
      phone: phone ? phone.trim() : '',
      password,
      role: 'user', // Forced to 'user' for safety
      isActive: true,
    });

    // 4. Asynchronously queue welcome and admin notification emails (non-blocking)
    try {
      await Promise.allSettled([
        queueWelcomeEmail(user),
        queueAdminRegistrationEmail(user),
      ]);
    } catch (emailErr) {
      console.error('[Registration] Non-critical email queue error:', emailErr.message);
    }

    // 5. Return JWT via secure HTTP-only cookie
    return sendTokenResponse(res, user, 201, 'User registered successfully');
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Authenticate user and get token
 * @route   POST /api/auth/login
 * @access  Public
 */
export const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Please provide both email and password',
      });
    }

    const normalizedEmail = email.toLowerCase().trim();

    // Find user and explicitly select password
    const user = await User.findOne({ email: normalizedEmail }).select('+password');

    // Generic error to prevent email harvesting
    if (!user || !(await user.matchPassword(password))) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password',
      });
    }

    if (!user.isActive) {
      return res.status(401).json({
        success: false,
        message: 'Account suspended. Please contact gym administration.',
      });
    }

    return sendTokenResponse(res, user, 200, 'Logged in successfully');
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get currently authenticated user's profile
 * @route   GET /api/auth/me
 * @access  Private (Requires protect middleware)
 */
export const getMe = async (req, res) => {
  // req.user is attached by protect middleware
  return res.status(200).json({
    success: true,
    user: {
      id: req.user._id,
      name: req.user.name,
      email: req.user.email,
      phone: req.user.phone,
      role: req.user.role,
      avatarUrl: req.user.avatarUrl || '',
      isActive: req.user.isActive,
      createdAt: req.user.createdAt,
    },
  });
};

/**
 * @desc    Log out user and clear HTTP-only auth cookie
 * @route   POST /api/auth/logout
 * @access  Public
 */
export const logout = async (req, res) => {
  return clearTokenResponse(res);
};

/**
 * @desc    Update authenticated user's profile details (name, phone)
 * @route   PUT /api/auth/profile
 * @access  Private
 */
export const updateProfile = async (req, res, next) => {
  try {
    const { name, phone } = req.body;

    if (!name || !name.trim()) {
      return res.status(400).json({
        success: false,
        message: 'Name is required and cannot be empty',
      });
    }

    if (name.trim().length > 100) {
      return res.status(400).json({
        success: false,
        message: 'Name cannot exceed 100 characters',
      });
    }

    // Explicitly update only permitted fields to prevent role or credential escalation
    const updatedUser = await User.findByIdAndUpdate(
      req.user._id,
      {
        name: name.trim(),
        phone: typeof phone === 'string' ? phone.trim() : req.user.phone,
      },
      {
        new: true,
        runValidators: true,
      }
    );

    return res.status(200).json({
      success: true,
      message: 'Profile updated successfully',
      user: {
        id: updatedUser._id,
        name: updatedUser.name,
        email: updatedUser.email,
        phone: updatedUser.phone,
        role: updatedUser.role,
        avatarUrl: updatedUser.avatarUrl || '',
        isActive: updatedUser.isActive,
        createdAt: updatedUser.createdAt,
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Change password with current password verification
 * @route   PUT /api/auth/change-password
 * @access  Private
 */
export const updatePassword = async (req, res, next) => {
  try {
    const { currentPassword, newPassword } = req.body;

    if (!currentPassword || !newPassword) {
      return res.status(400).json({
        success: false,
        message: 'Please provide both current and new passwords',
      });
    }

    const minPasswordLength = req.user.role === 'admin' ? 12 : 6;
    if (newPassword.length < minPasswordLength) {
      return res.status(400).json({
        success: false,
        message: `New password must be at least ${minPasswordLength} characters for ${req.user.role} accounts`,
      });
    }

    // Fetch user with password field
    const user = await User.findById(req.user._id).select('+password');
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found',
      });
    }

    // Verify current password
    const isMatch = await user.matchPassword(currentPassword);
    if (!isMatch) {
      return res.status(401).json({
        success: false,
        message: 'Incorrect current password',
      });
    }

    // Update password (pre-save hook will hash it with bcrypt)
    user.password = newPassword;
    await user.save();

    return sendTokenResponse(res, user, 200, 'Password updated successfully');
  } catch (error) {
    next(error);
  }
};
