import express from 'express';
import {
  createOrderController,
  verifyPaymentController,
  webhookController,
} from '../controllers/paymentController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

/**
 * @route   POST /api/payments/create-order
 * @desc    Create Razorpay Order from internal order
 * @access  Private
 */
router.post('/create-order', protect, createOrderController);

/**
 * @route   POST /api/payments/verify
 * @desc    Cryptographically verify payment signature & activate membership
 * @access  Private
 */
router.post('/verify', protect, verifyPaymentController);

/**
 * @route   POST /api/payments/webhook
 * @desc    Razorpay server-to-server webhook endpoint
 * @access  Public (Signature-verified)
 */
router.post('/webhook', webhookController);

export default router;
