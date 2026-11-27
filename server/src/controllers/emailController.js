import EmailNotification from '../models/EmailNotification.js';
import { triggerWorkerRun } from '../services/email/emailWorker.js';
import { runExpiryCheck } from '../jobs/emailScheduler.js';
import {
  getProviderDiagnostics,
  verifyActiveProviderConnection,
} from '../services/email/emailService.js';

/**
 * Get paginated email notifications with filters and search.
 * @route GET /api/admin/emails
 * @access Admin
 */
export const getEmailNotifications = async (req, res) => {
  try {
    const page = Math.max(1, parseInt(req.query.page, 10) || 1);
    const limit = Math.min(100, Math.max(1, parseInt(req.query.limit, 10) || 20));
    const skip = (page - 1) * limit;

    const query = {};

    if (req.query.status && req.query.status !== 'all') {
      query.status = req.query.status;
    }

    if (req.query.type && req.query.type !== 'all') {
      query.notificationType = req.query.type;
    }

    if (req.query.search && req.query.search.trim()) {
      const term = req.query.search.trim();
      query.$or = [
        { recipient: { $regex: term, $options: 'i' } },
        { recipientName: { $regex: term, $options: 'i' } },
        { subject: { $regex: term, $options: 'i' } },
        { eventKey: { $regex: term, $options: 'i' } },
      ];
    }

    const [total, notifications] = await Promise.all([
      EmailNotification.countDocuments(query),
      EmailNotification.find(query)
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .populate('relatedUser', 'name email role')
        .populate('relatedOrder', 'amount razorpayOrderId status')
        .lean(),
    ]);

    res.status(200).json({
      success: true,
      count: notifications.length,
      total,
      page,
      totalPages: Math.ceil(total / limit) || 1,
      data: notifications,
    });
  } catch (err) {
    console.error('[EmailController] getEmailNotifications error:', err.message);
    res.status(500).json({
      success: false,
      message: 'Failed to retrieve email notifications',
      error: err.message,
    });
  }
};

/**
 * Get email system stats and counts.
 * @route GET /api/admin/emails/stats
 * @access Admin
 */
export const getEmailStats = async (req, res) => {
  try {
    const counts = await EmailNotification.aggregate([
      {
        $group: {
          _id: '$status',
          count: { $sum: 1 },
        },
      },
    ]);

    const stats = {
      total: 0,
      sent: 0,
      queued: 0,
      failed: 0,
      processing: 0,
      skipped: 0,
    };

    counts.forEach((item) => {
      stats.total += item.count;
      if (stats[item._id] !== undefined) {
        stats[item._id] = item.count;
      }
    });

    res.status(200).json({
      success: true,
      stats,
      provider: getProviderDiagnostics(),
    });
  } catch (err) {
    console.error('[EmailController] getEmailStats error:', err.message);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch email statistics',
      error: err.message,
    });
  }
};

/**
 * Manually retry a failed or skipped email notification.
 * @route POST /api/admin/emails/:id/retry
 * @access Admin
 */
export const retryEmailNotification = async (req, res) => {
  try {
    const { id } = req.params;
    const notification = await EmailNotification.findById(id);

    if (!notification) {
      return res.status(404).json({
        success: false,
        message: 'Email notification not found',
      });
    }

    // Reset status and retry parameters
    notification.status = 'queued';
    notification.attempts = 0;
    notification.nextRetryAt = new Date();
    notification.lastError = null;
    await notification.save();

    // Trigger worker asynchronously
    setImmediate(() => {
      triggerWorkerRun().catch((err) => {
        console.error('[EmailWorker] Retry run error:', err.message);
      });
    });

    res.status(200).json({
      success: true,
      message: 'Notification requeued for delivery',
      data: notification,
    });
  } catch (err) {
    console.error('[EmailController] retryEmailNotification error:', err.message);
    res.status(500).json({
      success: false,
      message: 'Failed to retry email notification',
      error: err.message,
    });
  }
};

/**
 * Trigger manual scan for expiring memberships.
 * @route POST /api/admin/emails/scan-expiries
 * @access Admin
 */
export const triggerExpiryScan = async (req, res) => {
  try {
    const summary = await runExpiryCheck();
    res.status(200).json({
      success: true,
      message: 'Expiry check executed successfully',
      summary,
    });
  } catch (err) {
    console.error('[EmailController] triggerExpiryScan error:', err.message);
    res.status(500).json({
      success: false,
      message: 'Failed to trigger expiry scan',
      error: err.message,
    });
  }
};

/**
 * Get active email provider diagnostics.
 * @route GET /api/admin/emails/provider
 * @access Admin
 */
export const getEmailProviderDiagnostics = async (req, res) => {
  try {
    const diagnostics = getProviderDiagnostics();
    res.status(200).json({
      success: true,
      diagnostics,
    });
  } catch (err) {
    res.status(500).json({
      success: false,
      message: 'Failed to retrieve email provider diagnostics',
      error: err.message,
    });
  }
};

/**
 * Test active provider connection without sending an email.
 * @route POST /api/admin/emails/provider/test-connection
 * @access Admin
 */
export const testEmailProviderConnection = async (req, res) => {
  try {
    const result = await verifyActiveProviderConnection();
    res.status(200).json({
      success: true,
      result,
    });
  } catch (err) {
    res.status(500).json({
      success: false,
      message: 'Provider connection test failed',
      error: err.message,
    });
  }
};
