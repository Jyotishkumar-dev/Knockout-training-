import {
  createRazorpayOrder,
  verifyAndProcessPayment,
  processRazorpayWebhook,
} from '../services/paymentService.js';

/**
 * POST /api/payments/create-order
 * Authenticated endpoint: creates a Razorpay order from an internal order.
 */
export async function createOrderController(req, res, next) {
  try {
    const internalOrderId = req.body.orderId || req.body.internalOrderId;
    const checkoutData = await createRazorpayOrder({
      internalOrderId,
      user: req.user,
    });

    res.status(200).json({
      success: true,
      message: 'Razorpay order created successfully',
      data: checkoutData,
    });
  } catch (err) {
    next(err);
  }
}

/**
 * POST /api/payments/verify
 * Authenticated endpoint: cryptographically verifies checkout signature and activates membership.
 */
export async function verifyPaymentController(req, res, next) {
  try {
    const {
      razorpay_order_id,
      razorpay_payment_id,
      razorpay_signature,
      internalOrderId,
      orderId,
    } = req.body;

    const result = await verifyAndProcessPayment({
      razorpay_order_id,
      razorpay_payment_id,
      razorpay_signature,
      internalOrderId: internalOrderId || orderId,
      user: req.user,
    });

    res.status(200).json({
      success: true,
      message: 'Payment verified and membership successfully activated',
      data: result,
    });
  } catch (err) {
    next(err);
  }
}

/**
 * POST /api/payments/webhook
 * Public server-to-server webhook: verified by HMAC SHA256 signature against raw request body.
 */
export async function webhookController(req, res, next) {
  try {
    const signature = req.headers['x-razorpay-signature'];
    const rawBody = req.rawBody || JSON.stringify(req.body);

    if (!signature) {
      return res.status(400).json({
        success: false,
        message: 'Missing x-razorpay-signature header',
      });
    }

    const result = await processRazorpayWebhook({
      rawBody,
      signature,
      body: req.body,
    });

    res.status(200).json(result);
  } catch (err) {
    // Webhook should return status code reflecting error
    console.error('[Razorpay Webhook Error]', err.message);
    res.status(err.status || 400).json({
      status: 'error',
      message: err.message || 'Webhook verification failed',
    });
  }
}

export default {
  createOrderController,
  verifyPaymentController,
  webhookController,
};
