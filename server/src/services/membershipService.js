import mongoose from 'mongoose';
import Order from '../models/Order.js';
import Plan from '../models/Plan.js';
import Membership from '../models/Membership.js';
import { calculateMembershipEndDate } from '../utils/dateUtils.js';

/**
 * Trusted backend service function to activate a membership following
 * verified payment confirmation.
 *
 * This function is strictly internal and NOT exposed directly via public endpoints.
 *
 * Renewal Policy:
 * 1. If the user has no current active membership, the new membership starts immediately (status: 'active').
 * 2. If the user already has an active membership, the new membership is queued to start
 *    seamlessly upon the expiry of the existing membership (startDate = existingMembership.endDate, status: 'pending').
 * 3. Idempotent: If called multiple times with the same order, it returns the existing membership
 *    without creating duplicate records. Handles concurrent write conflicts gracefully with automated retries.
 *
 * @param {object} params
 * @param {string|mongoose.Types.ObjectId} params.orderId
 * @param {string} [params.paymentReference]
 * @returns {Promise<{ order: object, membership: object }>}
 */
export async function activateMembershipAfterVerifiedPayment({ orderId, paymentReference = '' }) {
  if (!mongoose.Types.ObjectId.isValid(orderId)) {
    throw new Error('Invalid order ID provided for membership activation');
  }

  const maxRetries = 3;
  for (let attempt = 1; attempt <= maxRetries; attempt++) {
    // 1. Fetch order with plan details
    const order = await Order.findById(orderId).populate('plan');
    if (!order) {
      throw new Error('Order not found');
    }

    // 2. Idempotency check: If order is already paid, return existing membership
    if (order.status === 'paid') {
      const existingMembership = await Membership.findOne({ order: order._id }).populate('plan');
      if (existingMembership) {
        return { order, membership: existingMembership };
      }
    }

    // 3. Verify order status is eligible
    if (order.status !== 'created') {
      throw new Error(`Order is not eligible for activation. Current status: ${order.status}`);
    }

    const plan = order.plan;
    if (!plan) {
      throw new Error('Associated plan could not be resolved from order');
    }

    const userId = order.user;
    const now = new Date();

    // 4. Check for active/queued memberships to enforce renewal chaining
    const latestActiveOrPending = await Membership.findOne({
      user: userId,
      status: { $in: ['active', 'pending'] },
      endDate: { $gt: now },
    }).sort({ endDate: -1 });

    let startDate;
    let status;

    if (latestActiveOrPending) {
      // Queue new membership to start exactly when the latest active/pending one ends
      startDate = new Date(latestActiveOrPending.endDate);
      status = 'pending'; // Starts in the future once active one expires
    } else {
      // Starts immediately
      startDate = now;
      status = 'active';
    }

    const endDate = calculateMembershipEndDate(startDate, plan.durationMonths);

    // 5. Update Order and create Membership using transaction if supported
    let session = null;
    let useTransactions = false;

    try {
      session = await mongoose.startSession();
      session.startTransaction();
      useTransactions = true;
    } catch {
      useTransactions = false;
    }

    try {
      // Mark order as paid
      order.status = 'paid';
      if (paymentReference) {
        order.razorpayPaymentId = paymentReference;
      }
      await order.save(useTransactions ? { session } : undefined);

      // Create membership document
      const [membership] = await Membership.create(
        [
          {
            user: userId,
            plan: plan._id,
            order: order._id,
            startDate,
            endDate,
            status,
          },
        ],
        useTransactions ? { session } : undefined
      );

      if (useTransactions && session) {
        await session.commitTransaction();
        session.endSession();
      }

      return { order, membership };
    } catch (err) {
      if (useTransactions && session) {
        try {
          await session.abortTransaction();
          session.endSession();
        } catch {
          // Ignore session abort failures
        }
      }

      // Check for concurrent write conflict or duplicate key race condition
      const isConflict =
        err.code === 11000 ||
        err.code === 112 ||
        (err.errorLabels && err.errorLabels.includes('TransientTransactionError'));

      if (isConflict && attempt < maxRetries) {
        await new Promise((resolve) => setTimeout(resolve, 80 * attempt));
        continue; // Retry and return existing membership idempotently
      }

      throw err;
    }
  }
}

export default {
  activateMembershipAfterVerifiedPayment,
};
