import mongoose from 'mongoose';
import Order from '../models/Order.js';
import Plan from '../models/Plan.js';
import User from '../models/User.js';
import Membership from '../models/Membership.js';
import WebhookEvent from '../models/WebhookEvent.js';
import {
  getRazorpayClient,
  verifyPaymentSignature,
  verifyWebhookSignature,
} from '../utils/razorpay.js';
import { activateMembershipAfterVerifiedPayment } from './membershipService.js';
import {
  queueMembershipPurchaseEmail,
  queueAdminPurchaseEmail,
} from './email/emailNotificationService.js';

/**
 * Creates a Razorpay order corresponding to an existing internal order.
 *
 * @param {object} params
 * @param {string} params.internalOrderId - Internal MongoDB Order ID
 * @param {object} params.user - Authenticated user object from authMiddleware
 * @param {object} [params.customRazorpay] - Optional custom/mock client for unit tests
 * @returns {Promise<object>} Checkout payload for frontend
 */
export async function createRazorpayOrder({ internalOrderId, user, customRazorpay = null }) {
  if (!internalOrderId || !mongoose.Types.ObjectId.isValid(internalOrderId)) {
    const error = new Error('Invalid internal order ID provided');
    error.status = 400;
    throw error;
  }

  // 1. Fetch internal order and populate plan
  const order = await Order.findById(internalOrderId).populate('plan');
  if (!order) {
    const error = new Error('Order not found');
    error.status = 404;
    throw error;
  }

  // 2. Ownership check: Authenticated user must own the order
  if (order.user.toString() !== user._id.toString()) {
    const error = new Error('Unauthorized: You do not own this order');
    error.status = 403;
    throw error;
  }

  // 3. Status check: Only 'created' orders can be paid
  if (order.status === 'paid') {
    const error = new Error('Order has already been paid and activated');
    error.status = 400;
    throw error;
  }

  if (order.status !== 'created') {
    const error = new Error(`Order cannot be paid. Current status: ${order.status}`);
    error.status = 400;
    throw error;
  }

  // 4. Calculate amount in paise from authoritative internal order record
  const amountInPaise = Math.round(order.amount * 100);
  if (!Number.isInteger(amountInPaise) || amountInPaise <= 0) {
    const error = new Error('Authoritative order amount is invalid');
    error.status = 400;
    throw error;
  }

  const razorpay = getRazorpayClient(customRazorpay);

  // 5. Safe retry handling: if a Razorpay order already exists on this internal order, check if we can reuse it
  let razorpayOrder = null;
  if (order.razorpayOrderId) {
    try {
      const existingRzpOrder = await razorpay.orders.fetch(order.razorpayOrderId);
      if (
        existingRzpOrder &&
        existingRzpOrder.amount === amountInPaise &&
        existingRzpOrder.currency === (order.currency || 'INR') &&
        existingRzpOrder.status !== 'paid'
      ) {
        razorpayOrder = existingRzpOrder;
      }
    } catch {
      // If fetching existing order fails or it expired, create a fresh one below
      razorpayOrder = null;
    }
  }

  if (!razorpayOrder) {
    const options = {
      amount: amountInPaise,
      currency: order.currency || 'INR',
      receipt: `rcpt_${order._id.toString().slice(-16)}`,
      notes: {
        internalOrderId: order._id.toString(),
        userId: user._id.toString(),
        planName: order.plan?.name || '',
      },
    };

    razorpayOrder = await razorpay.orders.create(options);

    // Save newly created Razorpay Order ID to internal order
    order.razorpayOrderId = razorpayOrder.id;
    await order.save();
  }

  // 6. Return only the safe, required checkout initialization parameters
  return {
    keyId: process.env.RAZORPAY_KEY_ID || '',
    orderId: razorpayOrder.id,
    amount: razorpayOrder.amount,
    currency: razorpayOrder.currency,
    internalOrderId: order._id,
    planName: order.plan?.name || 'Knockout Membership',
    customer: {
      name: user.name || '',
      email: user.email || '',
      phone: user.phone || '',
    },
  };
}

/**
 * Cryptographically verifies Razorpay Checkout payment, checks payment entity on Razorpay servers,
 * and activates the membership.
 *
 * @param {object} params
 * @param {string} params.razorpay_order_id
 * @param {string} params.razorpay_payment_id
 * @param {string} params.razorpay_signature
 * @param {string} [params.internalOrderId]
 * @param {object} params.user - Authenticated user
 * @param {object} [params.customRazorpay] - Optional mock/client for unit tests
 * @returns {Promise<object>} Activated membership and paid order
 */
export async function verifyAndProcessPayment({
  razorpay_order_id,
  razorpay_payment_id,
  razorpay_signature,
  internalOrderId,
  user,
  customRazorpay = null,
}) {
  if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
    const error = new Error('Missing required Razorpay verification credentials');
    error.status = 400;
    throw error;
  }

  // 1. Fetch internal order by ID or razorpayOrderId
  let query = {};
  if (internalOrderId && mongoose.Types.ObjectId.isValid(internalOrderId)) {
    query._id = internalOrderId;
  } else {
    query.razorpayOrderId = razorpay_order_id;
  }

  const order = await Order.findOne(query).populate('plan');
  if (!order) {
    const error = new Error('Internal order matching Razorpay credentials not found');
    error.status = 404;
    throw error;
  }

  // 2. Ownership check
  if (order.user.toString() !== user._id.toString()) {
    const error = new Error('Unauthorized: You do not own this order');
    error.status = 403;
    throw error;
  }

  // 3. Confirm supplied Razorpay order ID matches stored one
  if (order.razorpayOrderId && order.razorpayOrderId !== razorpay_order_id) {
    const error = new Error('Razorpay order ID mismatch with stored order record');
    error.status = 400;
    throw error;
  }

  // 4. Cryptographic signature check using HMAC SHA256 & timingSafeEqual
  const isSignatureValid = verifyPaymentSignature({
    orderId: razorpay_order_id,
    paymentId: razorpay_payment_id,
    signature: razorpay_signature,
  });

  if (!isSignatureValid) {
    const error = new Error('Payment signature verification failed');
    error.status = 400;
    throw error;
  }

  // 5. Server-side payment verification with Razorpay API
  const razorpay = getRazorpayClient(customRazorpay);
  let paymentEntity;
  try {
    paymentEntity = await razorpay.payments.fetch(razorpay_payment_id);
  } catch (err) {
    const error = new Error(`Failed to fetch payment details from Razorpay: ${err.message}`);
    error.status = 400;
    throw error;
  }

  if (!paymentEntity) {
    const error = new Error('Payment record could not be retrieved from Razorpay');
    error.status = 400;
    throw error;
  }

  // Verify payment ID and order ID match
  if (paymentEntity.id !== razorpay_payment_id) {
    const error = new Error('Razorpay payment ID does not match entity');
    error.status = 400;
    throw error;
  }

  if (paymentEntity.order_id !== razorpay_order_id) {
    const error = new Error('Payment entity order ID does not match checkout order ID');
    error.status = 400;
    throw error;
  }

  // Verify amount matches expected paise
  const expectedPaise = Math.round(order.amount * 100);
  if (paymentEntity.amount !== expectedPaise) {
    const error = new Error(
      `Payment amount mismatch: Expected ${expectedPaise} paise, received ${paymentEntity.amount}`
    );
    error.status = 400;
    throw error;
  }

  // Verify currency matches
  if (paymentEntity.currency !== (order.currency || 'INR')) {
    const error = new Error(
      `Payment currency mismatch: Expected ${order.currency || 'INR'}, received ${paymentEntity.currency}`
    );
    error.status = 400;
    throw error;
  }

  // Confirm that payment is captured
  if (paymentEntity.status !== 'captured') {
    if (paymentEntity.status === 'authorized') {
      try {
        paymentEntity = await razorpay.payments.capture(
          razorpay_payment_id,
          expectedPaise,
          order.currency || 'INR'
        );
      } catch (err) {
        const error = new Error(`Failed to capture authorized payment: ${err.message}`);
        error.status = 400;
        throw error;
      }
    } else {
      const error = new Error(
        `Payment is not captured. Current payment status: ${paymentEntity.status}`
      );
      error.status = 400;
      throw error;
    }
  }

  // 6. Save signature and payment details to internal order
  order.razorpayPaymentId = razorpay_payment_id;
  order.razorpaySignature = razorpay_signature;
  await order.save();

  // 7. Invoke trusted membership activation service
  const result = await activateMembershipAfterVerifiedPayment({
    orderId: order._id,
    paymentReference: razorpay_payment_id,
  });

  // 8. Queue transactional purchase emails (non-blocking, idempotent)
  try {
    const athleteUser = user && user.email ? user : await User.findById(order.user);
    await Promise.allSettled([
      queueMembershipPurchaseEmail({
        user: athleteUser,
        plan: order.plan,
        order: result.order || order,
        membership: result.membership,
      }),
      queueAdminPurchaseEmail({
        user: athleteUser,
        plan: order.plan,
        order: result.order || order,
        membership: result.membership,
      }),
    ]);
  } catch (emailErr) {
    console.error('[PaymentService] Non-critical email queue error in verifyAndProcessPayment:', emailErr.message);
  }

  return result;
}

/**
 * Processes Razorpay server-to-server webhook notifications.
 *
 * @param {object} params
 * @param {Buffer|string} params.rawBody - Raw request body
 * @param {string} params.signature - Header x-razorpay-signature
 * @param {object} params.body - Parsed webhook payload
 * @param {object} [params.customRazorpay] - Optional mock client
 * @returns {Promise<{ status: string, message: string }>}
 */
export async function processRazorpayWebhook({
  rawBody,
  signature,
  body,
  customRazorpay = null,
}) {
  // 1. Verify webhook signature
  const isSignatureValid = verifyWebhookSignature({
    rawBody,
    signature,
  });

  if (!isSignatureValid) {
    const error = new Error('Invalid Razorpay webhook signature');
    error.status = 400;
    throw error;
  }

  // 2. Extract event identifiers
  const eventType = body?.event;
  // Razorpay event IDs may appear in body.event_id or can be derived uniquely
  const eventId = body?.event_id || `evt_${body?.payload?.payment?.entity?.id}_${eventType}_${body?.created_at || Date.now()}`;

  // 3. Idempotency Check: prevent duplicate event processing
  const existingEvent = await WebhookEvent.findOne({ eventId });
  if (existingEvent) {
    return { status: 'ok', message: 'Webhook event already processed (idempotent)' };
  }

  // Record event entry in database
  const webhookRecord = new WebhookEvent({
    eventId,
    event: eventType,
    payload: body,
    status: 'processed',
  });

  try {
    if (eventType === 'payment.captured') {
      const paymentEntity = body.payload?.payment?.entity;
      if (!paymentEntity || !paymentEntity.order_id) {
        throw new Error('Malformed payment.captured webhook payload: missing payment entity or order_id');
      }

      webhookRecord.razorpayOrderId = paymentEntity.order_id;
      webhookRecord.razorpayPaymentId = paymentEntity.id;

      // Find matching internal order
      const order = await Order.findOne({ razorpayOrderId: paymentEntity.order_id });
      if (order) {
        // Verify amount & currency
        const expectedPaise = Math.round(order.amount * 100);
        if (paymentEntity.amount === expectedPaise && paymentEntity.currency === (order.currency || 'INR')) {
          order.razorpayPaymentId = paymentEntity.id;
          await order.save();

          // Activate membership using trusted activation service
          const activationResult = await activateMembershipAfterVerifiedPayment({
            orderId: order._id,
            paymentReference: paymentEntity.id,
          });

          // Queue transactional purchase emails (non-blocking, idempotent)
          try {
            const [athleteUser, planDoc] = await Promise.all([
              User.findById(order.user),
              order.plan?.name ? Promise.resolve(order.plan) : Plan.findById(order.plan),
            ]);

            await Promise.allSettled([
              queueMembershipPurchaseEmail({
                user: athleteUser,
                plan: planDoc,
                order: activationResult.order || order,
                membership: activationResult.membership,
              }),
              queueAdminPurchaseEmail({
                user: athleteUser,
                plan: planDoc,
                order: activationResult.order || order,
                membership: activationResult.membership,
              }),
            ]);
          } catch (emailErr) {
            console.error('[PaymentService] Non-critical email queue error in processRazorpayWebhook:', emailErr.message);
          }
        } else {
          console.warn(
            `[Webhook Warning] Amount/currency mismatch for order ${order._id}: expected ${expectedPaise} paise, received ${paymentEntity.amount}`
          );
        }
      }
    } else if (eventType === 'payment.failed') {
      const paymentEntity = body.payload?.payment?.entity;
      if (paymentEntity?.order_id) {
        webhookRecord.razorpayOrderId = paymentEntity.order_id;
        webhookRecord.razorpayPaymentId = paymentEntity.id;

        const order = await Order.findOne({ razorpayOrderId: paymentEntity.order_id });
        // Never downgrade an already paid order
        if (order && order.status === 'created') {
          order.status = 'failed';
          order.razorpayPaymentId = paymentEntity.id;
          await order.save();
        }
      }
    } else {
      // Ignored event types
      webhookRecord.status = 'ignored';
    }

    await webhookRecord.save();
    return { status: 'ok', message: 'Webhook handled successfully' };
  } catch (err) {
    webhookRecord.status = 'failed';
    webhookRecord.error = err.message;
    await webhookRecord.save();
    throw err;
  }
}

export default {
  createRazorpayOrder,
  verifyAndProcessPayment,
  processRazorpayWebhook,
};
