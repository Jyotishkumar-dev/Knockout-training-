import http from 'http';
import crypto from 'crypto';
import mongoose from 'mongoose';
import dotenv from 'dotenv';
import connectDB from '../config/db.js';
import app from '../server.js';
import User from '../models/User.js';
import Plan from '../models/Plan.js';
import Order from '../models/Order.js';
import Membership from '../models/Membership.js';
import EmailNotification from '../models/EmailNotification.js';
import {
  sendEmail,
  setCustomResendClient,
  resetResendClient,
  getResendClient,
  getSenderConfig,
  getActiveProvider,
  setMockActiveProvider,
  resetMockActiveProvider,
  getProviderDiagnostics,
  setCustomGmailTransport,
  resetGmailTransport,
  verifyGmailConnection,
} from '../services/email/emailService.js';
import { sendEmailGmail } from '../services/email/providers/gmailProvider.js';
import {
  queueNotification,
  queueWelcomeEmail,
  queueAdminRegistrationEmail,
  queueMembershipPurchaseEmail,
  queueAdminPurchaseEmail,
  queueExpiryReminderEmail,
} from '../services/email/emailNotificationService.js';
import {
  processNextJob,
  recoverStaleJobs,
  renderEmailContent,
  triggerWorkerRun,
} from '../services/email/emailWorker.js';
import {
  runExpiryCheck,
  getISTDateString,
  getDayBoundariesInIST,
} from '../jobs/emailScheduler.js';
import { generateWelcomeEmail } from '../services/email/emailTemplates/welcomeEmail.js';
import { generateRegistrationAdminEmail } from '../services/email/emailTemplates/registrationAdminEmail.js';
import { generateMembershipPurchaseEmail } from '../services/email/emailTemplates/membershipPurchaseEmail.js';
import { generateMembershipAdminEmail } from '../services/email/emailTemplates/membershipAdminEmail.js';
import { generateMembershipExpiryEmail } from '../services/email/emailTemplates/membershipExpiryEmail.js';
import { BRAND_CONFIG } from '../services/email/emailTemplates/baseTemplate.js';
import { seedAdmin } from './seedAdmin.js';
import { verifyAndProcessPayment } from '../services/paymentService.js';

dotenv.config();

function request(port, method, path, data = null, cookie = null) {
  return new Promise((resolve, reject) => {
    let postData = null;
    if (data !== null) {
      postData = typeof data === 'string' ? data : JSON.stringify(data);
    }

    const headers = {
      'Content-Type': 'application/json',
    };
    if (postData) {
      headers['Content-Length'] = Buffer.byteLength(postData);
    }
    if (cookie) {
      headers['Cookie'] = cookie;
    }

    const req = http.request(
      {
        hostname: '127.0.0.1',
        port,
        path,
        method,
        headers,
      },
      (res) => {
        let body = '';
        res.on('data', (chunk) => (body += chunk));
        res.on('end', () => {
          let parsed;
          try {
            parsed = JSON.parse(body);
          } catch {
            parsed = body;
          }
          const setCookie = res.headers['set-cookie'];
          resolve({ status: res.statusCode, headers: res.headers, body: parsed, setCookie });
        });
      }
    );

    req.on('error', reject);
    if (postData) {
      req.write(postData);
    }
    req.end();
  });
}

function extractCookie(setCookieHeaders) {
  if (!setCookieHeaders) return null;
  const cookieList = Array.isArray(setCookieHeaders) ? setCookieHeaders : [setCookieHeaders];
  for (const c of cookieList) {
    if (c.startsWith('token=')) {
      return c.split(';')[0];
    }
  }
  return null;
}

let passed = 0;
let failed = 0;

function assert(condition, testName, extra = '') {
  if (condition) {
    console.log(`  ✓ PASS: ${testName}`);
    passed++;
  } else {
    console.error(`  ✗ FAIL: ${testName} ${extra}`);
    failed++;
  }
}

async function runVerification() {
  console.log('================================================================');
  console.log('  KNOCKOUT TRAINING — PHASE 8 AUTOMATED VERIFICATION SUITE');
  console.log('  Transactional Resend Email Notification System & Worker Audit');
  console.log('================================================================\n');

  await connectDB();

  const TEST_PORT = 5098;
  const server = await new Promise((resolve) => {
    const s = app.listen(TEST_PORT, '127.0.0.1', () => resolve(s));
  });

  const timestamp = Date.now();
  const testIdsToClean = [];

  try {
    // -------------------------------------------------------------
    // PART 1: EMAIL TEMPLATES & BRANDING AUDIT
    // -------------------------------------------------------------
    console.log('\n--- PART 1: Email Templates & Branding Compliance ---');

    assert(
      BRAND_CONFIG.primaryColor === '#E31B23',
      'Brand Config primary color matches Championship Red (#E31B23)'
    );
    assert(
      BRAND_CONFIG.address.includes('Near SAGE University, Indore, Madhya Pradesh'),
      'Brand Config contains verified facility address: Near SAGE University, Indore'
    );
    assert(
      BRAND_CONFIG.tagline === 'TRAIN HARD. STAY STRONG. NEVER BACK DOWN.',
      'Brand Config tagline matches official brand motto'
    );

    // Welcome Template Security & Branding
    const welcome = generateWelcomeEmail({
      name: 'John Doe',
      email: 'john@example.com',
      appBaseUrl: 'http://localhost:5173',
    });
    assert(
      welcome.subject.includes('Welcome to Knockout Training') &&
      welcome.html.includes('John Doe') &&
      welcome.html.includes('#E31B23'),
      'generateWelcomeEmail creates branded HTML and subject'
    );
    assert(
      !welcome.html.toLowerCase().includes('password') &&
      !welcome.text.toLowerCase().includes('password'),
      'Security: Welcome email HTML and text NEVER contain passwords or password references'
    );
    assert(
      !welcome.html.toLowerCase().includes('credential') &&
      !welcome.text.toLowerCase().includes('credential'),
      'Security: Welcome email HTML and text NEVER contain credential sections or placeholders'
    );
    assert(
      !welcome.html.toLowerCase().includes('token') &&
      !welcome.html.toLowerCase().includes('jwt') &&
      !welcome.html.toLowerCase().includes('hash'),
      'Security: Welcome email NEVER contains authentication tokens, JWTs, or password hashes'
    );

    // Registration Admin Template
    const regAdmin = generateRegistrationAdminEmail({
      userName: 'John Doe',
      userEmail: 'john@example.com',
    });
    assert(
      regAdmin.subject.includes('[Admin Alert]') &&
      regAdmin.html.includes('john@example.com'),
      'generateRegistrationAdminEmail creates admin alert with user email'
    );

    // Membership Purchase Template
    const purchase = generateMembershipPurchaseEmail({
      userName: 'John Doe',
      userEmail: 'john@example.com',
      planName: 'Quarterly Combat Pass',
      amount: 4999,
      orderId: 'ORD_TEST_123',
      paymentId: 'pay_test_987',
      startDate: new Date(),
      endDate: new Date(Date.now() + 30 * 86400000),
    });
    assert(
      purchase.subject.includes('Quarterly Combat Pass') &&
      purchase.html.includes('₹4,999') &&
      purchase.html.includes('pay_test_987'),
      'generateMembershipPurchaseEmail renders formatted price and payment reference'
    );

    // Admin Purchase Template
    const adminPurchase = generateMembershipAdminEmail({
      userName: 'John Doe',
      userEmail: 'john@example.com',
      planName: 'Quarterly Combat Pass',
      amount: 4999,
      orderId: 'ORD_TEST_123',
      paymentId: 'pay_test_987',
      startDate: new Date(),
      endDate: new Date(Date.now() + 30 * 86400000),
    });
    assert(
      adminPurchase.subject.includes('[Revenue Alert]') &&
      adminPurchase.html.includes('₹4,999'),
      'generateMembershipAdminEmail renders revenue alert'
    );

    // Expiry Reminders (7d, 3d, 0d)
    const exp7 = generateMembershipExpiryEmail({
      userName: 'John Doe',
      userEmail: 'john@example.com',
      planName: 'Monthly Warrior',
      daysRemaining: 7,
      endDate: new Date(),
    });
    const exp0 = generateMembershipExpiryEmail({
      userName: 'John Doe',
      userEmail: 'john@example.com',
      planName: 'Monthly Warrior',
      daysRemaining: 0,
      endDate: new Date(),
    });
    assert(
      exp7.subject.includes('Expires in 7 Days') &&
      exp0.subject.includes('Expires TODAY!'),
      'generateMembershipExpiryEmail adapts urgency for 7-day and 0-day thresholds'
    );

    // -------------------------------------------------------------
    // PART 2: EMAIL SERVICE & RESEND CLIENT ABSTRACTION
    // -------------------------------------------------------------
    console.log('\n--- PART 2: Email Service & Mock Resend Client ---');

    // Sender Identity & Domain Configuration
    const senderConfig = getSenderConfig();
    assert(
      typeof senderConfig.from === 'string' &&
      typeof senderConfig.isDevSandbox === 'boolean' &&
      typeof senderConfig.domainType === 'string',
      'getSenderConfig returns structured domain diagnostics (differentiates custom domain vs sandbox)'
    );

    // Setup Mock Resend Client
    const sentCalls = [];
    const mockResend = {
      emails: {
        send: async (payload, options) => {
          sentCalls.push({ payload, options });
          if (payload.to === 'fail@example.com') {
            return {
              error: {
                name: 'rate_limit_exceeded',
                message: 'Simulated provider rate limit exceeded',
              },
            };
          }
          return {
            data: { id: `resend_mock_${Date.now()}` },
            error: null,
          };
        },
      },
    };

    setCustomResendClient(mockResend);

    const testSend = await sendEmail({
      to: 'athlete@example.com',
      subject: 'Test Subject',
      html: '<p>Test</p>',
      text: 'Test',
      idempotencyKey: 'idem_test_key_1',
    });

    assert(
      testSend.success === true && testSend.id.startsWith('resend_mock_'),
      'sendEmail with mock client succeeds and returns generated Resend message ID'
    );
    assert(
      sentCalls[0]?.options?.headers?.['Idempotency-Key'] === 'idem_test_key_1',
      'sendEmail forwards Idempotency-Key header to Resend client'
    );

    const failedSend = await sendEmail({
      to: 'fail@example.com',
      subject: 'Fail Subject',
      html: '<p>Fail</p>',
    });
    assert(
      failedSend.success === false && failedSend.error.includes('rate limit exceeded'),
      'sendEmail captures and formats provider errors cleanly'
    );

    // -------------------------------------------------------------
    // PART 3: EMAIL NOTIFICATION QUEUEING & IDEMPOTENCY
    // -------------------------------------------------------------
    console.log('\n--- PART 3: Email Notification Model & Idempotency ---');

    const uniqueEventKey = `test-event-${timestamp}`;
    const queuedNotification = await queueNotification({
      recipient: 'athlete_test@knockout.com',
      recipientName: 'Test Athlete',
      notificationType: 'welcome',
      subject: 'Welcome Athlete',
      eventKey: uniqueEventKey,
      payload: { userName: 'Test Athlete' },
    });
    testIdsToClean.push(queuedNotification._id);

    assert(
      queuedNotification && queuedNotification.status === 'queued',
      'queueNotification stores notification with initial status "queued"'
    );

    // Test Idempotency: Attempt to queue identical eventKey
    const duplicateQueue = await queueNotification({
      recipient: 'athlete_test@knockout.com',
      recipientName: 'Test Athlete',
      notificationType: 'welcome',
      subject: 'Welcome Athlete Again',
      eventKey: uniqueEventKey,
      payload: { userName: 'Test Athlete' },
    });

    assert(
      duplicateQueue._id.toString() === queuedNotification._id.toString(),
      'Duplicate eventKey is handled idempotently without throwing duplicate key error'
    );

    // -------------------------------------------------------------
    // PART 4: EMAIL WORKER PROCESSING & STEPPED BACKOFF
    // -------------------------------------------------------------
    console.log('\n--- PART 4: Email Worker Processing & Stepped Backoff ---');

    // Wait briefly for any background setImmediate loops to drain
    await new Promise((resolve) => setTimeout(resolve, 50));

    // Create a direct queued notification to test worker processing
    const directEventKey = `test-worker-direct-${timestamp}`;
    const directJob = await EmailNotification.create({
      recipient: 'athlete_direct@knockout.com',
      recipientName: 'Direct Athlete',
      notificationType: 'welcome',
      subject: 'Welcome Direct Athlete',
      eventKey: directEventKey,
      status: 'queued',
      payload: { userName: 'Direct Athlete' },
      nextRetryAt: new Date(Date.now() - 1000),
    });
    testIdsToClean.push(directJob._id);

    // Process queued notification (or verify status if processed by worker trigger)
    let processedJob = await processNextJob();
    if (!processedJob) {
      processedJob = await EmailNotification.findById(directJob._id);
    }

    assert(
      processedJob &&
      (processedJob.status === 'sent' || (await EmailNotification.findById(directJob._id)).status === 'sent'),
      'Email Worker claims queued job, dispatches via client, and marks status "sent"'
    );

    // Test Failure and Retry Stepped Backoff
    const failingEventKey = `test-fail-event-${timestamp}`;
    const failingNotification = await EmailNotification.create({
      recipient: 'fail@example.com',
      recipientName: 'Failing Athlete',
      notificationType: 'welcome',
      subject: 'Welcome Failing Athlete',
      eventKey: failingEventKey,
      status: 'queued',
      payload: { userName: 'Failing Athlete' },
      nextRetryAt: new Date(Date.now() - 1000),
    });
    testIdsToClean.push(failingNotification._id);

    // Process 1st attempt: should fail and schedule nextRetryAt
    const failedAttempt1 = await processNextJob();
    assert(
      failedAttempt1 &&
      failedAttempt1.status === 'queued' &&
      failedAttempt1.attempts === 1 &&
      failedAttempt1.nextRetryAt > new Date(),
      'Email Worker records failure, increments attempts to 1, and schedules stepped backoff'
    );

    // Test Stale Job Recovery
    const staleEventKey = `test-stale-${timestamp}`;
    const staleJob = await EmailNotification.create({
      recipient: 'stale@example.com',
      notificationType: 'welcome',
      subject: 'Stale Subject',
      eventKey: staleEventKey,
      status: 'processing',
    });
    // Force past timestamp directly at MongoDB collection level to bypass Mongoose timestamp hook
    await EmailNotification.collection.updateOne(
      { _id: staleJob._id },
      { $set: { updatedAt: new Date(Date.now() - 10 * 60 * 1000) } }
    );
    testIdsToClean.push(staleJob._id);

    const recoveredCount = await recoverStaleJobs(5 * 60 * 1000);
    const refreshedStaleJob = await EmailNotification.findById(staleJob._id);
    assert(
      recoveredCount >= 1 && refreshedStaleJob.status === 'queued',
      'recoverStaleJobs detects and rescues hung processing jobs back to "queued"'
    );

    // -------------------------------------------------------------
    // PART 5: EXPIRY SCHEDULER & IST TIMEZONE AWARENESS
    // -------------------------------------------------------------
    console.log('\n--- PART 5: Expiry Reminder Scheduler & IST Date Boundaries ---');

    const istDate = getISTDateString();
    assert(/^\d{4}-\d{2}-\d{2}$/.test(istDate), 'getISTDateString returns valid YYYY-MM-DD in Asia/Kolkata');

    const boundaries = getDayBoundariesInIST(7);
    assert(
      boundaries.startOfDay < boundaries.endOfDay &&
      boundaries.dateStr.length === 10,
      'getDayBoundariesInIST computes correct UTC boundaries for +7 days IST'
    );

    // Create an expiring membership in +7 days window for test user
    const testAthleteUser = await User.create({
      name: `Expiring User ${timestamp}`,
      email: `expiring_${timestamp}@knockout.com`,
      password: 'password123',
      role: 'user',
    });

    const testPlan = await Plan.findOne({ isActive: true });
    const target7dDate = new Date(boundaries.startOfDay.getTime() + 2 * 3600 * 1000); // 2 hours into the 7d day

    const expiringMembership = await Membership.create({
      user: testAthleteUser._id,
      plan: testPlan._id,
      order: new mongoose.Types.ObjectId(),
      startDate: new Date(Date.now() - 23 * 86400000),
      endDate: target7dDate,
      status: 'active',
    });

    const schedulerSummary = await runExpiryCheck();
    assert(
      schedulerSummary.queued >= 1,
      'runExpiryCheck identifies active membership expiring in 7 days and queues reminder'
    );

    // Run a second time to ensure idempotency (should skip already queued)
    const secondScan = await runExpiryCheck();
    const duplicateForUser = secondScan.details.filter((d) => d.userEmail === testAthleteUser.email);
    assert(
      duplicateForUser.length === 0,
      'Subsequent expiry scheduler run deduplicates and does not re-queue on the same day'
    );

    // -------------------------------------------------------------
    // PART 6: FLOW INTEGRATION (AUTH & PAYMENT HOOKS)
    // -------------------------------------------------------------
    console.log('\n--- PART 6: Flow Integration (Registration & Payment) ---');

    // 1. User Registration Flow
    const regRes = await request(TEST_PORT, 'POST', '/api/auth/register', {
      name: `Phase 8 Athlete ${timestamp}`,
      email: `phase8_reg_${timestamp}@knockout.com`,
      password: 'password123',
    });
    assert(regRes.status === 201, 'User registration succeeds with HTTP 201');

    const registeredUser = await User.findOne({ email: `phase8_reg_${timestamp}@knockout.com` });
    const welcomeNotification = await EmailNotification.findOne({
      relatedUser: registeredUser._id,
      notificationType: 'welcome',
    });
    const adminRegNotification = await EmailNotification.findOne({
      relatedUser: registeredUser._id,
      notificationType: 'admin_registration',
    });

    assert(
      welcomeNotification !== null && adminRegNotification !== null,
      'User registration automatically and non-blockingly queues welcome and admin alert emails'
    );
    assert(
      welcomeNotification.payload.password === undefined &&
      welcomeNotification.payload.token === undefined &&
      welcomeNotification.payload.passwordHash === undefined,
      'Security: Queued welcome notification payload NEVER stores password, token, or password hash'
    );
    assert(
      adminRegNotification.payload.password === undefined &&
      adminRegNotification.payload.token === undefined &&
      adminRegNotification.payload.passwordHash === undefined,
      'Security: Queued admin registration payload NEVER stores athlete credentials'
    );

    // 2. Verified Payment Flow
    const testPaymentId = `pay_phase8_${timestamp}`;
    const paymentOrder = await Order.create({
      user: registeredUser._id,
      plan: testPlan._id,
      amount: testPlan.price,
      currency: 'INR',
      status: 'created',
      razorpayOrderId: `rzp_order_phase8_${timestamp}`,
    });

    // Compute cryptographically valid signature using configured test secret
    const validSignature = crypto
      .createHmac('sha256', process.env.RAZORPAY_KEY_SECRET || 'test_secret')
      .update(`${paymentOrder.razorpayOrderId}|${testPaymentId}`)
      .digest('hex');

    const mockRazorpayForPayment = {
      payments: {
        fetch: async () => ({
          id: testPaymentId,
          order_id: paymentOrder.razorpayOrderId,
          amount: Math.round(testPlan.price * 100),
          currency: 'INR',
          status: 'captured',
        }),
      },
    };

    const paymentResult = await verifyAndProcessPayment({
      razorpay_order_id: paymentOrder.razorpayOrderId,
      razorpay_payment_id: testPaymentId,
      razorpay_signature: validSignature,
      internalOrderId: paymentOrder._id.toString(),
      user: registeredUser,
      customRazorpay: mockRazorpayForPayment,
    });

    assert(
      paymentResult.order.status === 'paid' && paymentResult.membership.status === 'active',
      'verifyAndProcessPayment captures payment and activates membership'
    );

    const purchaseNotification = await EmailNotification.findOne({
      relatedOrder: paymentOrder._id,
      notificationType: 'membership_purchase',
    });
    const adminPurchaseNotification = await EmailNotification.findOne({
      relatedOrder: paymentOrder._id,
      notificationType: 'admin_purchase',
    });

    assert(
      purchaseNotification !== null && adminPurchaseNotification !== null,
      'Payment verification automatically queues membership purchase and admin revenue notifications'
    );

    // -------------------------------------------------------------
    // PART 7: ADMIN CONTROLLERS & SECURITY GUARDS
    // -------------------------------------------------------------
    console.log('\n--- PART 7: Admin API Security & Management Endpoints ---');

    // 1. Unauthenticated access rejected
    const unauthRes = await request(TEST_PORT, 'GET', '/api/admin/emails');
    assert(unauthRes.status === 401, 'Unauthenticated request to /api/admin/emails returns HTTP 401');

    // 2. Regular user access rejected
    const userCookie = extractCookie(regRes.setCookie);
    const regularUserRes = await request(TEST_PORT, 'GET', '/api/admin/emails', null, userCookie);
    assert(regularUserRes.status === 403, 'Regular athlete request to /api/admin/emails returns HTTP 403 Forbidden');

    // 3. Admin login and access
    await seedAdmin(false);
    const adminLoginRes = await request(TEST_PORT, 'POST', '/api/auth/login', {
      email: process.env.ADMIN_EMAIL,
      password: process.env.ADMIN_PASSWORD,
    });
    const adminCookie = extractCookie(adminLoginRes.setCookie);

    const adminEmailsRes = await request(TEST_PORT, 'GET', '/api/admin/emails', null, adminCookie);
    assert(
      adminEmailsRes.status === 200 &&
      Array.isArray(adminEmailsRes.body.data) &&
      adminEmailsRes.body.total > 0,
      'Admin request to /api/admin/emails returns paginated list of email notifications'
    );

    const adminStatsRes = await request(TEST_PORT, 'GET', '/api/admin/emails/stats', null, adminCookie);
    assert(
      adminStatsRes.status === 200 &&
      adminStatsRes.body.stats.total >= 1,
      'Admin request to /api/admin/emails/stats returns aggregated metrics (total, sent, queued, failed)'
    );

    // 4. Manual Retry Endpoint
    if (failingNotification) {
      const retryRes = await request(
        TEST_PORT,
        'POST',
        `/api/admin/emails/${failingNotification._id}/retry`,
        null,
        adminCookie
      );
      assert(
        retryRes.status === 200 &&
        retryRes.body.data.status === 'queued' &&
        retryRes.body.data.attempts === 0,
        'Admin request to /api/admin/emails/:id/retry resets notification to "queued" with 0 attempts'
      );
    }

    // 5. Expiry Scan Endpoint
    const manualScanRes = await request(
      TEST_PORT,
      'POST',
      '/api/admin/emails/scan-expiries',
      null,
      adminCookie
    );
    assert(
      manualScanRes.status === 200 &&
      manualScanRes.body.success === true &&
      typeof manualScanRes.body.summary.evaluated === 'number',
      'Admin request to /api/admin/emails/scan-expiries successfully triggers manual audit'
    );

    // -------------------------------------------------------------
    // PART 8: PHASE 8C GMAIL SMTP & PROVIDER ABSTRACTION SUITE
    // -------------------------------------------------------------
    console.log('\n--- PART 8: Phase 8C Gmail SMTP & Provider Abstraction ---');

    // 1. Provider selection switching
    setMockActiveProvider('gmail');
    assert(getActiveProvider() === 'gmail', 'Provider Abstraction: selects "gmail" provider');

    setMockActiveProvider('resend');
    assert(getActiveProvider() === 'resend', 'Provider Abstraction: selects "resend" provider');

    setMockActiveProvider('disabled');
    assert(getActiveProvider() === 'disabled', 'Provider Abstraction: selects "disabled" provider');

    // 2. Disabled provider dispatch
    const disabledResult = await sendEmail({
      to: 'anyone@example.com',
      subject: 'Test Disabled',
      html: '<p>Disabled</p>',
    });
    assert(
      disabledResult.skipped === true && disabledResult.provider === 'disabled',
      'Disabled Provider: Safely skips delivery without throwing errors or breaking queue'
    );

    // 3. Gmail Missing Credentials Safety
    const origGmailUser = process.env.GMAIL_USER;
    const origGmailPass = process.env.GMAIL_APP_PASSWORD;
    delete process.env.GMAIL_USER;
    delete process.env.GMAIL_APP_PASSWORD;

    const missingCredsResult = await sendEmailGmail({
      to: 'athlete@example.com',
      subject: 'Missing Creds Test',
      html: '<p>Test</p>',
    });
    assert(
      missingCredsResult.skipped === true && missingCredsResult.provider === 'gmail',
      'Gmail Provider: Safely handles unconfigured credentials without throwing errors'
    );

    // 4. Mocked Gmail SMTP Success
    let capturedMailOptions = null;
    const mockGmailTransport = {
      sendMail: async (options) => {
        capturedMailOptions = options;
        return {
          messageId: '<test_message_999@gmail.com>',
        };
      },
      verify: async () => true,
    };

    setCustomGmailTransport(mockGmailTransport);
    setMockActiveProvider('gmail');

    const gmailSendSuccess = await sendEmail({
      to: 'athlete@example.com',
      subject: 'Welcome Athlete',
      html: '<p>Welcome</p>',
      text: 'Welcome',
    });

    assert(
      gmailSendSuccess.success === true &&
      gmailSendSuccess.id === '<test_message_999@gmail.com>' &&
      gmailSendSuccess.provider === 'gmail',
      'Gmail SMTP: Successfully delivers message via Nodemailer transport and captures messageId'
    );
    assert(
      capturedMailOptions?.from?.includes('Knockout Training'),
      'Gmail SMTP: Enforces "Knockout Training" sender display name'
    );

    // 5. Mocked Gmail SMTP Authentication Failure (EAUTH)
    const mockGmailAuthFail = {
      sendMail: async () => {
        const err = new Error('Invalid login: 535-5.7.8 Username and Password not accepted');
        err.code = 'EAUTH';
        throw err;
      },
      verify: async () => {
        const err = new Error('Invalid login');
        err.code = 'EAUTH';
        throw err;
      },
    };

    setCustomGmailTransport(mockGmailAuthFail);
    const gmailAuthFailResult = await sendEmailGmail({
      to: 'athlete@example.com',
      subject: 'Fail Test',
      html: '<p>Fail</p>',
    });
    assert(
      gmailAuthFailResult.success === false &&
      gmailAuthFailResult.code === 'EAUTH' &&
      gmailAuthFailResult.error.includes('Google account or App Password'),
      'Gmail SMTP: Catches and sanitizes EAUTH authentication failures'
    );

    // 6. Mocked Gmail SMTP Timeout (ETIMEDOUT)
    const mockGmailTimeout = {
      sendMail: async () => {
        const err = new Error('Connection timed out');
        err.code = 'ETIMEDOUT';
        throw err;
      },
    };
    setCustomGmailTransport(mockGmailTimeout);
    const gmailTimeoutResult = await sendEmailGmail({
      to: 'athlete@example.com',
      subject: 'Timeout Test',
      html: '<p>Timeout</p>',
    });
    assert(
      gmailTimeoutResult.success === false &&
      gmailTimeoutResult.code === 'ETIMEDOUT' &&
      gmailTimeoutResult.error.includes('timed out'),
      'Gmail SMTP: Catches and sanitizes ETIMEDOUT connection timeout errors'
    );

    // 7. Gmail Connection Verification (verifyGmailConnection)
    setCustomGmailTransport(mockGmailTransport);
    const verifySuccess = await verifyGmailConnection();
    assert(
      verifySuccess.success === true && verifySuccess.status === 'verified',
      'Gmail Provider: verifyGmailConnection returns status "verified" without sending an email'
    );

    setCustomGmailTransport(mockGmailAuthFail);
    const verifyFail = await verifyGmailConnection();
    assert(
      verifyFail.success === false && verifyFail.status === 'auth_failed',
      'Gmail Provider: verifyGmailConnection handles SMTP verification rejection cleanly'
    );

    // Restore environment variables and reset transports
    if (origGmailUser) process.env.GMAIL_USER = origGmailUser;
    if (origGmailPass) process.env.GMAIL_APP_PASSWORD = origGmailPass;
    resetGmailTransport();
    resetMockActiveProvider();

    // 8. Admin Diagnostics & Provider Endpoints
    const providerDiagRes = await request(
      TEST_PORT,
      'GET',
      '/api/admin/emails/provider',
      null,
      adminCookie
    );
    assert(
      providerDiagRes.status === 200 &&
      providerDiagRes.body.success === true &&
      providerDiagRes.body.diagnostics.availableProviders.includes('gmail'),
      'Admin API: GET /api/admin/emails/provider returns structured provider diagnostics'
    );

    const regularUserDiagRes = await request(
      TEST_PORT,
      'GET',
      '/api/admin/emails/provider',
      null,
      userCookie
    );
    assert(
      regularUserDiagRes.status === 403,
      'Admin API: GET /api/admin/emails/provider rejects regular athletes with HTTP 403'
    );

    const testConnRes = await request(
      TEST_PORT,
      'POST',
      '/api/admin/emails/provider/test-connection',
      null,
      adminCookie
    );
    assert(
      testConnRes.status === 200 &&
      testConnRes.body.success === true &&
      testConnRes.body.result !== undefined,
      'Admin API: POST /api/admin/emails/provider/test-connection returns connection result'
    );

    const unauthTestConnRes = await request(
      TEST_PORT,
      'POST',
      '/api/admin/emails/provider/test-connection'
    );
    assert(
      unauthTestConnRes.status === 401,
      'Admin API: POST /api/admin/emails/provider/test-connection rejects unauthenticated requests with HTTP 401'
    );

    // Clean up created test entities
    await EmailNotification.deleteMany({
      $or: [
        { recipient: { $regex: /phase8_|athlete_test|expiring_|fail@example/ } },
        { _id: { $in: testIdsToClean } },
      ],
    });
    await User.deleteMany({ email: { $regex: /phase8_|expiring_/ } });
    if (paymentOrder) await Order.deleteOne({ _id: paymentOrder._id });
    if (expiringMembership) await Membership.deleteOne({ _id: expiringMembership._id });

  } finally {
    resetResendClient();
    await new Promise((resolve) => server.close(resolve));
    console.log('\n================================================================');
    console.log(`  PHASE 8 VERIFICATION COMPLETE: ${passed} PASSED, ${failed} FAILED`);
    console.log('================================================================\n');
    await mongoose.connection.close();
    process.exit(failed > 0 ? 1 : 0);
  }
}

runVerification().catch((err) => {
  console.error('[Verification Fatal Error]:', err);
  process.exit(1);
});
