import EmailNotification from '../../models/EmailNotification.js';
import { sendEmail } from './emailService.js';
import { generateWelcomeEmail } from './emailTemplates/welcomeEmail.js';
import { generateRegistrationAdminEmail } from './emailTemplates/registrationAdminEmail.js';
import { generateMembershipPurchaseEmail } from './emailTemplates/membershipPurchaseEmail.js';
import { generateMembershipAdminEmail } from './emailTemplates/membershipAdminEmail.js';
import { generateMembershipExpiryEmail } from './emailTemplates/membershipExpiryEmail.js';

// Stepped exponential backoff delays in milliseconds
const RETRY_DELAYS_MS = [
  0,                  // 0: immediate
  1 * 60 * 1000,      // 1: 1 minute
  5 * 60 * 1000,      // 2: 5 minutes
  15 * 60 * 1000,     // 3: 15 minutes
  60 * 60 * 1000,     // 4: 1 hour
];

let workerInterval = null;
let isRunning = false;

/**
 * Check if email dispatch worker is temporarily paused.
 * Returns true if EMAIL_WORKER_PAUSED=true in environment.
 */
export const isWorkerPaused = () => {
  return (process.env.EMAIL_WORKER_PAUSED || '').toLowerCase().trim() === 'true';
};

/**
 * Recover stale jobs that were claimed as 'processing' but never finished
 * (e.g. server crash, restart, unhandled rejection). Default threshold: 5 minutes.
 */
export const recoverStaleJobs = async (staleThresholdMs = 5 * 60 * 1000) => {
  if (isWorkerPaused()) return 0;

  try {
    const thresholdDate = new Date(Date.now() - staleThresholdMs);
    const result = await EmailNotification.updateMany(
      {
        status: 'processing',
        updatedAt: { $lte: thresholdDate },
      },
      {
        $set: { status: 'queued', nextRetryAt: new Date() },
      }
    );

    if (result.modifiedCount > 0) {
      console.log(`[EmailWorker] Recovered ${result.modifiedCount} stale email job(s) back to queued.`);
    }
    return result.modifiedCount;
  } catch (err) {
    console.error('[EmailWorker] Error recovering stale jobs:', err.message);
    return 0;
  }
};

/**
 * Render email content using appropriate template.
 */
export const renderEmailContent = (notification) => {
  const appBaseUrl = process.env.APP_BASE_URL || process.env.CLIENT_URL || 'http://localhost:5173';
  const { notificationType, payload = {} } = notification;

  switch (notificationType) {
    case 'welcome':
      return generateWelcomeEmail({
        name: payload.userName,
        email: payload.userEmail || notification.recipient,
        appBaseUrl,
      });

    case 'admin_registration':
      return generateRegistrationAdminEmail({
        userName: payload.userName,
        userEmail: payload.userEmail,
        registeredAt: payload.registeredAt,
        appBaseUrl,
      });

    case 'membership_purchase':
      return generateMembershipPurchaseEmail({
        userName: payload.userName,
        userEmail: payload.userEmail || notification.recipient,
        planName: payload.planName,
        planDuration: payload.planDuration,
        amount: payload.amount,
        orderId: payload.orderId,
        paymentId: payload.paymentId,
        startDate: payload.startDate,
        endDate: payload.endDate,
        appBaseUrl,
      });

    case 'admin_purchase':
      return generateMembershipAdminEmail({
        userName: payload.userName,
        userEmail: payload.userEmail,
        planName: payload.planName,
        amount: payload.amount,
        orderId: payload.orderId,
        paymentId: payload.paymentId,
        startDate: payload.startDate,
        endDate: payload.endDate,
        appBaseUrl,
      });

    case 'membership_expiry':
      return generateMembershipExpiryEmail({
        userName: payload.userName,
        userEmail: payload.userEmail || notification.recipient,
        planName: payload.planName,
        endDate: payload.endDate,
        daysRemaining: payload.daysRemaining,
        appBaseUrl,
      });

    default:
      throw new Error(`Unsupported notification type: ${notificationType}`);
  }
};

/**
 * Atomically claim and process a single queued email notification.
 */
export const processNextJob = async () => {
  // Check pause flag before claiming any queued notification
  if (isWorkerPaused()) {
    return null;
  }

  const now = new Date();

  // Atomic claim
  const job = await EmailNotification.findOneAndUpdate(
    {
      status: 'queued',
      nextRetryAt: { $lte: now },
    },
    {
      $set: { status: 'processing' },
    },
    {
      sort: { createdAt: 1 },
      new: true,
    }
  );

  if (!job) {
    return null; // No eligible jobs to process
  }

  // Check pause flag before processing any claimed notification
  if (isWorkerPaused()) {
    // Release atomic lock back to queued without marking failed or skipped
    job.status = 'queued';
    await job.save();
    return null;
  }

  try {
    const { subject, html, text } = renderEmailContent(job);

    const sendResult = await sendEmail({
      to: job.recipient,
      subject: job.subject || subject,
      html,
      text,
      idempotencyKey: job.eventKey,
    });

    if (sendResult.skipped) {
      // Missing API key or test simulation
      job.status = 'skipped';
      job.lastError = sendResult.error || 'Skipped due to unconfigured API key';
      await job.save();
      return job;
    }

    if (sendResult.success) {
      job.status = 'sent';
      job.sentAt = new Date();
      job.resendEmailId = sendResult.id || null;
      job.lastError = null;
      await job.save();
      return job;
    }

    // Failure branch
    const attempts = job.attempts + 1;
    job.attempts = attempts;
    job.lastError = sendResult.error || 'Unknown send error';

    if (attempts >= job.maxAttempts) {
      job.status = 'failed';
    } else {
      job.status = 'queued';
      const delay = RETRY_DELAYS_MS[attempts] || RETRY_DELAYS_MS[RETRY_DELAYS_MS.length - 1];
      job.nextRetryAt = new Date(Date.now() + delay);
    }

    await job.save();
    return job;
  } catch (err) {
    console.error(`[EmailWorker] Error processing job ${job._id}:`, err.message);
    const attempts = job.attempts + 1;
    job.attempts = attempts;
    job.lastError = err.message;

    if (attempts >= job.maxAttempts) {
      job.status = 'failed';
    } else {
      job.status = 'queued';
      const delay = RETRY_DELAYS_MS[attempts] || RETRY_DELAYS_MS[RETRY_DELAYS_MS.length - 1];
      job.nextRetryAt = new Date(Date.now() + delay);
    }

    await job.save();
    return job;
  }
};

/**
 * Trigger immediate run of the worker to drain pending queue.
 */
export const triggerWorkerRun = async () => {
  if (isWorkerPaused()) return;
  if (isRunning) return;
  isRunning = true;

  try {
    let processedJob = null;
    let loopCount = 0;
    const maxIterations = 50; // Safety threshold per trigger

    do {
      if (isWorkerPaused()) break;
      processedJob = await processNextJob();
      loopCount++;
    } while (processedJob && loopCount < maxIterations);
  } catch (err) {
    console.error('[EmailWorker] Execution loop error:', err.message);
  } finally {
    isRunning = false;
  }
};

/**
 * Start background worker loop.
 */
export const startEmailWorker = (intervalMs = 30000) => {
  if (workerInterval) {
    clearInterval(workerInterval);
  }

  if (isWorkerPaused()) {
    console.log('[EmailWorker] Background worker is PAUSED (EMAIL_WORKER_PAUSED=true). No emails will be claimed or dispatched.');
    return;
  }

  // Run initial stale recovery
  recoverStaleJobs().catch((e) => console.error(e.message));

  workerInterval = setInterval(async () => {
    try {
      if (isWorkerPaused()) return;
      await recoverStaleJobs();
      await triggerWorkerRun();
    } catch (err) {
      console.error('[EmailWorker] Interval error:', err.message);
    }
  }, intervalMs);

  console.log(`[EmailWorker] Background worker started (interval: ${intervalMs}ms)`);
};

/**
 * Stop background worker loop (for tests and graceful shutdown).
 */
export const stopEmailWorker = () => {
  if (workerInterval) {
    clearInterval(workerInterval);
    workerInterval = null;
  }
};
