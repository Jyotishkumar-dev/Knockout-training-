import EmailNotification from '../../models/EmailNotification.js';
import { triggerWorkerRun } from './emailWorker.js';

/**
 * Low-level method to enqueue an email notification record idempotently.
 */
export const queueNotification = async ({
  recipient,
  recipientName = '',
  notificationType,
  subject,
  eventKey,
  payload = {},
  relatedUser = null,
  relatedOrder = null,
  relatedMembership = null,
}) => {
  try {
    const notification = await EmailNotification.create({
      recipient,
      recipientName,
      notificationType,
      subject,
      eventKey,
      payload,
      relatedUser,
      relatedOrder,
      relatedMembership,
      status: 'queued',
      nextRetryAt: new Date(),
    });

    // Fire worker non-blockingly to process queued emails
    setImmediate(() => {
      triggerWorkerRun().catch((err) => {
        console.error('[EmailWorker] Async run error:', err.message);
      });
    });

    return notification;
  } catch (err) {
    // If duplicate key error, email was already queued (idempotency ensured)
    if (err.code === 11000 || (err.message && err.message.includes('E11000'))) {
      const existing = await EmailNotification.findOne({ eventKey });
      if (existing) {
        existing.isDuplicate = true;
      }
      return existing;
    }
    console.error(`[EmailNotificationService] Failed to queue ${notificationType}:`, err.message);
    throw err;
  }
};

/**
 * Queue welcome email for newly registered user.
 */
export const queueWelcomeEmail = async (user) => {
  if (!user || !user.email) return null;

  return queueNotification({
    recipient: user.email,
    recipientName: user.name || '',
    notificationType: 'welcome',
    subject: `Welcome to Knockout Training, ${user.name || 'Fighter'}! 🥊`,
    eventKey: `welcome-${user._id}`,
    payload: {
      userName: user.name,
      userEmail: user.email,
    },
    relatedUser: user._id,
  });
};

/**
 * Queue admin alert for new user registration.
 */
export const queueAdminRegistrationEmail = async (user) => {
  if (!user || !user.email) return null;

  const adminEmail = process.env.ADMIN_NOTIFICATION_EMAIL || process.env.ADMIN_EMAIL || 'admin@example.com';

  return queueNotification({
    recipient: adminEmail,
    recipientName: 'Knockout Admin',
    notificationType: 'admin_registration',
    subject: `[Admin Alert] New Athlete Registration: ${user.name || user.email}`,
    eventKey: `admin-reg-${user._id}`,
    payload: {
      userName: user.name,
      userEmail: user.email,
      registeredAt: user.createdAt || new Date(),
    },
    relatedUser: user._id,
  });
};

/**
 * Queue purchase confirmation email to athlete.
 */
export const queueMembershipPurchaseEmail = async ({ user, plan, order, membership }) => {
  if (!user || !user.email || !order) return null;

  const planName = plan?.name || 'Knockout Membership';
  const amount = order.amount || 0;

  return queueNotification({
    recipient: user.email,
    recipientName: user.name || '',
    notificationType: 'membership_purchase',
    subject: `Payment Confirmed: Your ${planName} Membership is ACTIVE! 🥊`,
    eventKey: `purchase-user-${order._id}`,
    payload: {
      userName: user.name,
      userEmail: user.email,
      planName,
      planDuration: plan?.duration,
      amount,
      orderId: order._id.toString(),
      paymentId: order.razorpayPaymentId || order.paymentDetails?.razorpay_payment_id || 'N/A',
      startDate: membership?.startDate || new Date(),
      endDate: membership?.endDate,
    },
    relatedUser: user._id,
    relatedOrder: order._id,
    relatedMembership: membership?._id,
  });
};

/**
 * Queue purchase alert to admin.
 */
export const queueAdminPurchaseEmail = async ({ user, plan, order, membership }) => {
  if (!user || !order) return null;

  const adminEmail = process.env.ADMIN_NOTIFICATION_EMAIL || process.env.ADMIN_EMAIL || 'admin@example.com';
  const planName = plan?.name || 'Knockout Membership';
  const amount = order.amount || 0;
  const formattedAmount = typeof amount === 'number' ? `₹${amount.toLocaleString('en-IN')}` : `₹${amount}`;

  return queueNotification({
    recipient: adminEmail,
    recipientName: 'Knockout Admin',
    notificationType: 'admin_purchase',
    subject: `[Revenue Alert] New Membership Purchase: ${planName} (${formattedAmount})`,
    eventKey: `purchase-admin-${order._id}`,
    payload: {
      userName: user.name,
      userEmail: user.email,
      planName,
      amount,
      orderId: order._id.toString(),
      paymentId: order.razorpayPaymentId || order.paymentDetails?.razorpay_payment_id || 'N/A',
      startDate: membership?.startDate || new Date(),
      endDate: membership?.endDate,
    },
    relatedUser: user._id,
    relatedOrder: order._id,
    relatedMembership: membership?._id,
  });
};

/**
 * Queue expiry reminder email.
 */
export const queueExpiryReminderEmail = async ({ user, membership, plan, daysRemaining, dateKey }) => {
  if (!user || !user.email || !membership) return null;

  const planName = plan?.name || 'Knockout Membership';
  const subject = daysRemaining <= 0
    ? `URGENT: Your ${planName} Membership Expires TODAY! ⚠️`
    : daysRemaining <= 3
      ? `Reminder: Only ${daysRemaining} Days Left on Your ${planName} Pass! 🥊`
      : `Notice: Your ${planName} Pass Expires in ${daysRemaining} Days`;

  return queueNotification({
    recipient: user.email,
    recipientName: user.name || '',
    notificationType: 'membership_expiry',
    subject,
    eventKey: `expiry-${daysRemaining}d-${membership._id}-${dateKey}`,
    payload: {
      userName: user.name,
      userEmail: user.email,
      planName,
      endDate: membership.endDate,
      daysRemaining,
    },
    relatedUser: user._id,
    relatedMembership: membership._id,
  });
};
