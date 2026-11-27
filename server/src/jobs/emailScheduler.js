import Membership from '../models/Membership.js';
import { queueExpiryReminderEmail } from '../services/email/emailNotificationService.js';

/**
 * Get date string formatted as YYYY-MM-DD in Asia/Kolkata timezone.
 */
export const getISTDateString = (date = new Date()) => {
  const formatter = new Intl.DateTimeFormat('en-CA', {
    timeZone: process.env.EMAIL_TIMEZONE || 'Asia/Kolkata',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  });
  return formatter.format(date); // YYYY-MM-DD
};

/**
 * Calculate start and end UTC timestamps for a given calendar day in Asia/Kolkata.
 */
export const getDayBoundariesInIST = (offsetDays = 0) => {
  const now = new Date();
  const target = new Date(now.getTime() + offsetDays * 24 * 60 * 60 * 1000);
  const dateStr = getISTDateString(target); // 'YYYY-MM-DD'
  
  // Create start and end of that IST day in UTC
  // IST is UTC+05:30 -> midnight IST is 18:30 UTC of previous day
  const startOfDay = new Date(`${dateStr}T00:00:00.000+05:30`);
  const endOfDay = new Date(`${dateStr}T23:59:59.999+05:30`);

  return { dateStr, startOfDay, endOfDay };
};

/**
 * Main routine to scan and enqueue membership expiry notifications.
 * Evaluates active memberships expiring in 7 days, 3 days, or today.
 */
export const runExpiryCheck = async () => {
  const intervals = [7, 3, 0];
  const summary = {
    evaluated: 0,
    queued: 0,
    skipped: 0,
    details: [],
  };

  try {
    for (const days of intervals) {
      const { dateStr, startOfDay, endOfDay } = getDayBoundariesInIST(days);

      // Find all active memberships expiring within this IST day window
      const expiringMemberships = await Membership.find({
        status: 'active',
        endDate: { $gte: startOfDay, $lte: endOfDay },
      }).populate('user', 'name email role isSuspended').populate('plan', 'name duration price');

      summary.evaluated += expiringMemberships.length;

      for (const membership of expiringMemberships) {
        if (!membership.user || membership.user.isSuspended || !membership.user.email) {
          summary.skipped++;
          continue;
        }

        // Check if athlete already has a newer active membership extending into future
        const hasRenewal = await Membership.findOne({
          user: membership.user._id,
          _id: { $ne: membership._id },
          status: 'active',
          endDate: { $gt: membership.endDate },
        });

        if (hasRenewal) {
          summary.skipped++;
          continue;
        }

        const notification = await queueExpiryReminderEmail({
          user: membership.user,
          membership,
          plan: membership.plan,
          daysRemaining: days,
          dateKey: dateStr,
        });

        if (notification && !notification.isDuplicate) {
          summary.queued++;
          summary.details.push({
            daysRemaining: days,
            userEmail: membership.user.email,
            membershipId: membership._id.toString(),
            eventKey: notification.eventKey,
          });
        } else {
          summary.skipped++;
        }
      }
    }

    return summary;
  } catch (err) {
    console.error('[EmailScheduler] Expiry check failed:', err.message);
    throw err;
  }
};

let schedulerTimer = null;

/**
 * Starts daily expiry scheduler (runs every 12 hours in production, or on boot).
 */
export const startExpiryScheduler = (intervalMs = 12 * 60 * 60 * 1000) => {
  if (schedulerTimer) {
    clearInterval(schedulerTimer);
  }

  // Run on startup
  runExpiryCheck().catch((e) => console.error('[EmailScheduler] Boot check error:', e.message));

  schedulerTimer = setInterval(() => {
    runExpiryCheck().catch((e) => console.error('[EmailScheduler] Interval error:', e.message));
  }, intervalMs);

  console.log(`[EmailScheduler] Expiry scheduler started (interval: ${intervalMs}ms)`);
};

export const stopExpiryScheduler = () => {
  if (schedulerTimer) {
    clearInterval(schedulerTimer);
    schedulerTimer = null;
  }
};
