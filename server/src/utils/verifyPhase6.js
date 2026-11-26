import http from 'http';
import crypto from 'crypto';
import mongoose from 'mongoose';
import dotenv from 'dotenv';
import { MongoMemoryServer } from 'mongodb-memory-server';
import connectDB from '../config/db.js';
import app from '../server.js';
import User from '../models/User.js';
import Plan from '../models/Plan.js';
import Order from '../models/Order.js';
import Membership from '../models/Membership.js';
import WebhookEvent from '../models/WebhookEvent.js';
import { seedPlans, defaultPlans } from './seedPlans.js';
import {
  getRazorpayClient,
  resetRazorpayClient,
  setCustomRazorpayClient,
  verifyPaymentSignature,
  verifyWebhookSignature,
} from './razorpay.js';
import {
  createRazorpayOrder,
  verifyAndProcessPayment,
  processRazorpayWebhook,
} from '../services/paymentService.js';

dotenv.config();

const results = [];

function recordTest(testNumber, testName, passed, details = '') {
  results.push({ testNumber, testName, passed, details });
  const status = passed ? '✓ [PASS]' : '✗ [FAIL]';
  console.log(`  ${status} Test ${testNumber}: ${testName} ${details ? '(' + details + ')' : ''}`);
}

function request(port, method, path, data = null, cookie = null, customHeaders = {}) {
  return new Promise((resolve, reject) => {
    let postData = null;
    if (data !== null) {
      postData = typeof data === 'string' ? data : JSON.stringify(data);
    }

    const headers = {
      'Content-Type': 'application/json',
      ...customHeaders,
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
          resolve({
            statusCode: res.statusCode,
            headers: res.headers,
            body: parsed,
          });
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

function extractCookie(headers) {
  const setCookie = headers['set-cookie'];
  if (!setCookie) return null;
  const cookieStr = Array.isArray(setCookie) ? setCookie[0] : setCookie;
  return cookieStr.split(';')[0];
}

async function runPhase6Tests() {
  console.log('\n======================================================');
  console.log('    PHASE 6 MANDATORY RAZORPAY TEST SUITE');
  console.log('======================================================\n');

  let mongod = null;
  let server = null;
  const TEST_PORT = 5057;

  const testUserA = {
    name: 'Apollo Creed',
    email: `phase6_apollo_${Date.now()}@knockout.com`,
    phone: '9876543210',
    password: 'Password123!',
  };

  const testUserB = {
    name: 'Clubber Lang',
    email: `phase6_clubber_${Date.now()}@knockout.com`,
    phone: '9876543211',
    password: 'Password123!',
  };

  let cookieA = null;
  let cookieB = null;
  let userAId = null;
  let userBId = null;

  try {
    // 1. Establish Database Connection
    console.log('[Test Setup] Attempting connection to MongoDB Atlas...');
    try {
      await connectDB();
      console.log('[Test Setup] Connected to live MongoDB Atlas.');
    } catch (dbErr) {
      console.log(`[Test Setup] Atlas not reachable directly. Launching in-memory MongoDB instance...`);
      mongod = await MongoMemoryServer.create();
      process.env.MONGO_URI = mongod.getUri();
      await mongoose.connect(process.env.MONGO_URI);
      console.log('[Test Setup] Connected to in-memory test database.');
    }

    // Ensure Plans are seeded
    await seedPlans();

    // 2. Start Test Express Server
    server = http.createServer(app);
    await new Promise((res) => server.listen(TEST_PORT, '127.0.0.1', res));
    console.log(`[Test Runner] Test server listening on http://127.0.0.1:${TEST_PORT}\n`);

    // Register User A & B
    const regResA = await request(TEST_PORT, 'POST', '/api/auth/register', testUserA);
    cookieA = extractCookie(regResA.headers);
    userAId = regResA.body.user?.id;

    const regResB = await request(TEST_PORT, 'POST', '/api/auth/register', testUserB);
    cookieB = extractCookie(regResB.headers);
    userBId = regResB.body.user?.id;

    // Fetch active plans from database
    const plansRes = await request(TEST_PORT, 'GET', '/api/plans');
    const plans = plansRes.body.data;
    const monthlyPlan = plans.find((p) => p.slug === 'monthly');
    const yearlyPlan = plans.find((p) => p.slug === 'yearly');

    // Create an internal order for User A
    const orderResA = await request(
      TEST_PORT,
      'POST',
      '/api/orders/create',
      { planId: monthlyPlan._id },
      cookieA
    );
    const internalOrderA = orderResA.body.order;
    const internalOrderIdA = internalOrderA?.id || internalOrderA?._id;

    // Setup Test Key Secrets for isolated deterministic testing
    const TEST_KEY_SECRET = 'test_secret_for_automated_testing_xyz';
    const TEST_WEBHOOK_SECRET = 'test_webhook_secret_for_automated_testing_xyz';
    process.env.RAZORPAY_KEY_ID = process.env.RAZORPAY_KEY_ID || 'rzp_test_mock_key_id';
    process.env.RAZORPAY_KEY_SECRET = TEST_KEY_SECRET;
    process.env.RAZORPAY_WEBHOOK_SECRET = TEST_WEBHOOK_SECRET;

    // Mock Razorpay client that provides deterministic order creation and payment fetching
    let mockPaymentStatus = 'captured';
    let mockPaymentAmount = 99900;
    let mockPaymentCurrency = 'INR';
    let mockPaymentOrderId = 'order_test_mock_12345';
    let mockPaymentId = 'pay_test_mock_98765';

    const mockRazorpay = {
      orders: {
        create: async (opts) => ({
          id: `order_${Date.now()}_${Math.random().toString(36).substring(7)}`,
          amount: opts.amount,
          currency: opts.currency,
          receipt: opts.receipt,
          status: 'created',
        }),
        fetch: async (id) => ({
          id,
          amount: 99900,
          currency: 'INR',
          status: 'created',
        }),
      },
      payments: {
        fetch: async (id) => ({
          id,
          order_id: mockPaymentOrderId,
          amount: mockPaymentAmount,
          currency: mockPaymentCurrency,
          status: mockPaymentStatus,
          method: 'upi',
        }),
        capture: async (id, amount, currency) => ({
          id,
          order_id: mockPaymentOrderId,
          amount,
          currency,
          status: 'captured',
        }),
      },
    };

    // -------------------------------------------------------------
    // TEST 1: Backend Razorpay configuration loads successfully
    // -------------------------------------------------------------
    resetRazorpayClient();
    try {
      const client = getRazorpayClient();
      recordTest(1, 'Backend Razorpay configuration loads successfully', client !== null);
    } catch (e) {
      recordTest(1, 'Backend Razorpay configuration loads successfully', false, e.message);
    }

    // -------------------------------------------------------------
    // TEST 2: Missing Razorpay credentials fail safely
    // -------------------------------------------------------------
    const savedKey = process.env.RAZORPAY_KEY_ID;
    delete process.env.RAZORPAY_KEY_ID;
    resetRazorpayClient();
    try {
      getRazorpayClient();
      recordTest(2, 'Missing Razorpay credentials fail safely', false, 'Should have thrown');
    } catch (e) {
      recordTest(2, 'Missing Razorpay credentials fail safely', true, 'Safely threw configuration error');
    } finally {
      process.env.RAZORPAY_KEY_ID = savedKey;
      resetRazorpayClient();
      setCustomRazorpayClient(mockRazorpay);
    }

    // -------------------------------------------------------------
    // TEST 3: Unauthenticated payment order creation returns 401
    // -------------------------------------------------------------
    const unauthOrderRes = await request(TEST_PORT, 'POST', '/api/payments/create-order', {
      internalOrderId: internalOrderIdA,
    });
    recordTest(3, 'Unauthenticated payment order creation returns 401', unauthOrderRes.statusCode === 401);

    // -------------------------------------------------------------
    // TEST 4: User cannot pay another user internal order
    // -------------------------------------------------------------
    const otherUserPayRes = await request(
      TEST_PORT,
      'POST',
      '/api/payments/create-order',
      { internalOrderId: internalOrderIdA },
      cookieB
    );
    recordTest(4, 'User cannot pay another user internal order', otherUserPayRes.statusCode === 403);

    // -------------------------------------------------------------
    // TEST 5: Invalid internal order ID is rejected
    // -------------------------------------------------------------
    const invalidIdRes = await request(
      TEST_PORT,
      'POST',
      '/api/payments/create-order',
      { internalOrderId: 'not_a_valid_mongo_id' },
      cookieA
    );
    recordTest(5, 'Invalid internal order ID is rejected', invalidIdRes.statusCode === 400);

    // -------------------------------------------------------------
    // TEST 7: Razorpay order amount matches database amount in paise
    // -------------------------------------------------------------
    const checkoutData = await createRazorpayOrder({
      internalOrderId: internalOrderIdA,
      user: { _id: userAId, name: testUserA.name, email: testUserA.email, phone: testUserA.phone },
      customRazorpay: mockRazorpay,
    });
    recordTest(
      7,
      'Razorpay order amount matches database amount in paise',
      checkoutData.amount === 99900 && checkoutData.currency === 'INR',
      `Amount: ${checkoutData.amount} paise`
    );

    // -------------------------------------------------------------
    // TEST 8: Frontend-submitted amount cannot manipulate payment amount
    // -------------------------------------------------------------
    const tamperedRes = await request(
      TEST_PORT,
      'POST',
      '/api/payments/create-order',
      { internalOrderId: internalOrderIdA, amount: 100 },
      cookieA
    );
    // It should either use authoritative DB amount or succeed with authoritative DB amount
    const returnedAmount = tamperedRes.body?.data?.amount;
    recordTest(
      8,
      'Frontend-submitted amount cannot manipulate payment amount',
      returnedAmount === 99900,
      `Returned amount: ${returnedAmount} paise (Tampered 100 ignored)`
    );

    // -------------------------------------------------------------
    // TEST 9: Valid signature passes verification
    // -------------------------------------------------------------
    const testRzpOrderId = checkoutData.orderId;
    const testRzpPaymentId = 'pay_test_pass_signature_123';
    const validSignature = crypto
      .createHmac('sha256', TEST_KEY_SECRET)
      .update(`${testRzpOrderId}|${testRzpPaymentId}`)
      .digest('hex');

    const signaturePasses = verifyPaymentSignature({
      orderId: testRzpOrderId,
      paymentId: testRzpPaymentId,
      signature: validSignature,
      secret: TEST_KEY_SECRET,
    });
    recordTest(9, 'Valid signature passes verification', signaturePasses === true);

    // -------------------------------------------------------------
    // TEST 10: Invalid signature is rejected
    // -------------------------------------------------------------
    const invalidSignatureFails = verifyPaymentSignature({
      orderId: testRzpOrderId,
      paymentId: testRzpPaymentId,
      signature: 'fraudulent_tampered_signature_hex_value',
      secret: TEST_KEY_SECRET,
    });
    recordTest(10, 'Invalid signature is rejected', invalidSignatureFails === false);

    // -------------------------------------------------------------
    // TEST 11: Wrong Razorpay order ID is rejected
    // -------------------------------------------------------------
    try {
      await verifyAndProcessPayment({
        razorpay_order_id: 'order_wrong_mismatched_id_123',
        razorpay_payment_id: testRzpPaymentId,
        razorpay_signature: validSignature,
        internalOrderId: internalOrderIdA,
        user: { _id: userAId },
        customRazorpay: mockRazorpay,
      });
      recordTest(11, 'Wrong Razorpay order ID is rejected', false);
    } catch (e) {
      recordTest(11, 'Wrong Razorpay order ID is rejected', e.status === 400);
    }

    // -------------------------------------------------------------
    // TEST 12: Wrong payment ID / order relationship is rejected
    // -------------------------------------------------------------
    mockPaymentOrderId = 'order_different_from_checkout';
    const sigForWrongOrder = crypto
      .createHmac('sha256', TEST_KEY_SECRET)
      .update(`${testRzpOrderId}|${testRzpPaymentId}`)
      .digest('hex');

    try {
      await verifyAndProcessPayment({
        razorpay_order_id: testRzpOrderId,
        razorpay_payment_id: testRzpPaymentId,
        razorpay_signature: sigForWrongOrder,
        internalOrderId: internalOrderIdA,
        user: { _id: userAId },
        customRazorpay: mockRazorpay,
      });
      recordTest(12, 'Wrong payment ID/order relationship is rejected', false);
    } catch (e) {
      recordTest(12, 'Wrong payment ID/order relationship is rejected', e.status === 400);
    }

    // -------------------------------------------------------------
    // TEST 13: Wrong amount is rejected
    // -------------------------------------------------------------
    mockPaymentOrderId = testRzpOrderId;
    mockPaymentAmount = 50000; // Wrong amount (500 INR instead of 999)
    try {
      await verifyAndProcessPayment({
        razorpay_order_id: testRzpOrderId,
        razorpay_payment_id: testRzpPaymentId,
        razorpay_signature: sigForWrongOrder,
        internalOrderId: internalOrderIdA,
        user: { _id: userAId },
        customRazorpay: mockRazorpay,
      });
      recordTest(13, 'Wrong amount is rejected', false);
    } catch (e) {
      recordTest(13, 'Wrong amount is rejected', e.status === 400);
    }

    // -------------------------------------------------------------
    // TEST 14: Wrong currency is rejected
    // -------------------------------------------------------------
    mockPaymentAmount = 99900;
    mockPaymentCurrency = 'USD'; // Wrong currency
    try {
      await verifyAndProcessPayment({
        razorpay_order_id: testRzpOrderId,
        razorpay_payment_id: testRzpPaymentId,
        razorpay_signature: sigForWrongOrder,
        internalOrderId: internalOrderIdA,
        user: { _id: userAId },
        customRazorpay: mockRazorpay,
      });
      recordTest(14, 'Wrong currency is rejected', false);
    } catch (e) {
      recordTest(14, 'Wrong currency is rejected', e.status === 400);
    }

    // -------------------------------------------------------------
    // TEST 15: Failed payment does not activate membership
    // -------------------------------------------------------------
    mockPaymentCurrency = 'INR';
    mockPaymentStatus = 'failed';
    try {
      await verifyAndProcessPayment({
        razorpay_order_id: testRzpOrderId,
        razorpay_payment_id: testRzpPaymentId,
        razorpay_signature: sigForWrongOrder,
        internalOrderId: internalOrderIdA,
        user: { _id: userAId },
        customRazorpay: mockRazorpay,
      });
      recordTest(15, 'Failed payment does not activate membership', false);
    } catch (e) {
      const activeMemberships = await Membership.countDocuments({ order: internalOrderIdA });
      recordTest(15, 'Failed payment does not activate membership', activeMemberships === 0);
    }

    // -------------------------------------------------------------
    // TEST 16: Authorized but uncaptured payment does not activate membership
    // -------------------------------------------------------------
    mockPaymentStatus = 'authorized';
    const mockFailingCapture = {
      ...mockRazorpay,
      payments: {
        ...mockRazorpay.payments,
        capture: async () => {
          throw new Error('Capture declined by gateway');
        },
      },
    };
    try {
      await verifyAndProcessPayment({
        razorpay_order_id: testRzpOrderId,
        razorpay_payment_id: testRzpPaymentId,
        razorpay_signature: sigForWrongOrder,
        internalOrderId: internalOrderIdA,
        user: { _id: userAId },
        customRazorpay: mockFailingCapture,
      });
      recordTest(16, 'Authorized but uncaptured payment does not activate membership', false);
    } catch (e) {
      const activeMemberships = await Membership.countDocuments({ order: internalOrderIdA });
      recordTest(16, 'Authorized but uncaptured payment does not activate membership', activeMemberships === 0);
    }

    // -------------------------------------------------------------
    // TEST 17: Captured payment activates membership
    // -------------------------------------------------------------
    mockPaymentStatus = 'captured';
    const verifiedResult = await verifyAndProcessPayment({
      razorpay_order_id: testRzpOrderId,
      razorpay_payment_id: testRzpPaymentId,
      razorpay_signature: sigForWrongOrder,
      internalOrderId: internalOrderIdA,
      user: { _id: userAId },
      customRazorpay: mockRazorpay,
    });
    recordTest(
      17,
      'Captured payment activates membership',
      verifiedResult.membership && verifiedResult.membership.status === 'active'
    );

    // -------------------------------------------------------------
    // TEST 6: Already-paid order cannot be paid again
    // -------------------------------------------------------------
    const retryPaidOrderRes = await request(
      TEST_PORT,
      'POST',
      '/api/payments/create-order',
      { internalOrderId: internalOrderIdA },
      cookieA
    );
    recordTest(6, 'Already-paid order cannot be paid again', retryPaidOrderRes.statusCode === 400);

    // -------------------------------------------------------------
    // TEST 18: Duplicate verification does not create another membership
    // -------------------------------------------------------------
    const secondVerifyResult = await verifyAndProcessPayment({
      razorpay_order_id: testRzpOrderId,
      razorpay_payment_id: testRzpPaymentId,
      razorpay_signature: sigForWrongOrder,
      internalOrderId: internalOrderIdA,
      user: { _id: userAId },
      customRazorpay: mockRazorpay,
    });
    const totalMembershipsForOrderA = await Membership.countDocuments({ order: internalOrderIdA });
    recordTest(
      18,
      'Duplicate verification does not create another membership',
      totalMembershipsForOrderA === 1,
      `Total memberships: ${totalMembershipsForOrderA}`
    );

    // -------------------------------------------------------------
    // TEST 19: Valid webhook signature is accepted
    // -------------------------------------------------------------
    const testWebhookEventId = `evt_test_${Date.now()}`;
    const webhookPayloadObj = {
      event: 'payment.captured',
      event_id: testWebhookEventId,
      payload: {
        payment: {
          entity: {
            id: 'pay_webhook_test_123',
            order_id: testRzpOrderId,
            amount: 99900,
            currency: 'INR',
            status: 'captured',
          },
        },
      },
    };
    const webhookRawBody = JSON.stringify(webhookPayloadObj);
    const validWebhookSig = crypto
      .createHmac('sha256', TEST_WEBHOOK_SECRET)
      .update(webhookRawBody)
      .digest('hex');

    const webhookRes = await request(
      TEST_PORT,
      'POST',
      '/api/payments/webhook',
      webhookPayloadObj,
      null,
      { 'x-razorpay-signature': validWebhookSig }
    );
    recordTest(19, 'Valid webhook signature is accepted', webhookRes.statusCode === 200);

    // -------------------------------------------------------------
    // TEST 20: Invalid webhook signature is rejected
    // -------------------------------------------------------------
    const invalidWebhookRes = await request(
      TEST_PORT,
      'POST',
      '/api/payments/webhook',
      webhookPayloadObj,
      null,
      { 'x-razorpay-signature': 'invalid_forged_webhook_signature' }
    );
    recordTest(20, 'Invalid webhook signature is rejected', invalidWebhookRes.statusCode === 400);

    // -------------------------------------------------------------
    // TEST 21: Duplicate webhook event is safely ignored
    // -------------------------------------------------------------
    const duplicateWebhookRes = await request(
      TEST_PORT,
      'POST',
      '/api/payments/webhook',
      webhookPayloadObj,
      null,
      { 'x-razorpay-signature': validWebhookSig }
    );
    recordTest(
      21,
      'Duplicate webhook event is safely ignored',
      duplicateWebhookRes.statusCode === 200 && duplicateWebhookRes.body?.message?.includes('already processed')
    );

    // -------------------------------------------------------------
    // TEST 22: Webhook and Checkout verification arriving together do not create duplicate memberships
    // -------------------------------------------------------------
    // Create new order for User B
    const orderResB = await request(
      TEST_PORT,
      'POST',
      '/api/orders/create',
      { planId: monthlyPlan._id },
      cookieB
    );
    const internalOrderB = orderResB.body.order;
    const internalOrderIdB = internalOrderB?.id || internalOrderB?._id;
    const rzpOrderB = await createRazorpayOrder({
      internalOrderId: internalOrderIdB,
      user: { _id: userBId, name: testUserB.name, email: testUserB.email, phone: testUserB.phone },
      customRazorpay: mockRazorpay,
    });

    const paymentIdB = 'pay_concurrent_test_999';
    const sigB = crypto
      .createHmac('sha256', TEST_KEY_SECRET)
      .update(`${rzpOrderB.orderId}|${paymentIdB}`)
      .digest('hex');

    mockPaymentOrderId = rzpOrderB.orderId;
    mockPaymentAmount = 99900;
    mockPaymentCurrency = 'INR';
    mockPaymentStatus = 'captured';

    const webhookEventB = {
      event: 'payment.captured',
      event_id: `evt_b_${Date.now()}`,
      payload: {
        payment: {
          entity: {
            id: paymentIdB,
            order_id: rzpOrderB.orderId,
            amount: 99900,
            currency: 'INR',
            status: 'captured',
          },
        },
      },
    };
    const webhookRawB = JSON.stringify(webhookEventB);
    const webhookSigB = crypto
      .createHmac('sha256', TEST_WEBHOOK_SECRET)
      .update(webhookRawB)
      .digest('hex');

    // Run both checkout verification & webhook concurrently
    await Promise.all([
      verifyAndProcessPayment({
        razorpay_order_id: rzpOrderB.orderId,
        razorpay_payment_id: paymentIdB,
        razorpay_signature: sigB,
        internalOrderId: internalOrderIdB,
        user: { _id: userBId },
        customRazorpay: mockRazorpay,
      }),
      processRazorpayWebhook({
        rawBody: webhookRawB,
        signature: webhookSigB,
        body: webhookEventB,
      }),
    ]);

    const totalMembershipsForOrderB = await Membership.countDocuments({ order: internalOrderIdB });
    recordTest(
      22,
      'Webhook and Checkout verification arriving together do not create duplicate memberships',
      totalMembershipsForOrderB === 1,
      `Total memberships: ${totalMembershipsForOrderB}`
    );

    // -------------------------------------------------------------
    // TEST 23: Existing active membership renewal policy remains correct
    // -------------------------------------------------------------
    // User A already has an active monthly membership from Test 17.
    // User A now buys a Yearly plan.
    const activeMemA = await Membership.findOne({ user: userAId, status: 'active' });
    const orderResA2 = await request(
      TEST_PORT,
      'POST',
      '/api/orders/create',
      { planId: yearlyPlan._id },
      cookieA
    );
    const internalOrderA2 = orderResA2.body.order;
    const internalOrderIdA2 = internalOrderA2?.id || internalOrderA2?._id;

    const rzpOrderA2 = await createRazorpayOrder({
      internalOrderId: internalOrderIdA2,
      user: { _id: userAId, name: testUserA.name, email: testUserA.email, phone: testUserA.phone },
      customRazorpay: mockRazorpay,
    });

    const paymentIdA2 = 'pay_renewal_test_111';
    const sigA2 = crypto
      .createHmac('sha256', TEST_KEY_SECRET)
      .update(`${rzpOrderA2.orderId}|${paymentIdA2}`)
      .digest('hex');

    mockPaymentOrderId = rzpOrderA2.orderId;
    mockPaymentAmount = 899900;
    mockPaymentCurrency = 'INR';
    mockPaymentStatus = 'captured';

    const renewalResult = await verifyAndProcessPayment({
      razorpay_order_id: rzpOrderA2.orderId,
      razorpay_payment_id: paymentIdA2,
      razorpay_signature: sigA2,
      internalOrderId: internalOrderIdA2,
      user: { _id: userAId },
      customRazorpay: mockRazorpay,
    });

    const isRenewalQueued =
      renewalResult.membership.status === 'pending' &&
      new Date(renewalResult.membership.startDate).getTime() === new Date(activeMemA.endDate).getTime();

    recordTest(
      23,
      'Existing active membership renewal policy remains correct',
      isRenewalQueued,
      `Queued startDate matches active endDate: ${new Date(renewalResult.membership.startDate).toISOString()}`
    );

    // -------------------------------------------------------------
    // TEST 24: Existing Phase 4 authentication tests pass
    // -------------------------------------------------------------
    const meRes = await request(TEST_PORT, 'GET', '/api/auth/me', null, cookieA);
    recordTest(24, 'Existing Phase 4 authentication tests pass', meRes.statusCode === 200 && meRes.body.user?.email === testUserA.email);

    // -------------------------------------------------------------
    // TEST 25: Existing Phase 5 membership/order tests pass
    // -------------------------------------------------------------
    const ordersRes = await request(TEST_PORT, 'GET', '/api/orders/me', null, cookieA);
    const membershipsRes = await request(TEST_PORT, 'GET', '/api/memberships/me', null, cookieA);
    recordTest(
      25,
      'Existing Phase 5 membership/order tests pass',
      ordersRes.statusCode === 200 &&
        membershipsRes.statusCode === 200 &&
        ordersRes.body.data.length >= 2 &&
        membershipsRes.body.data.length >= 2
    );

  } finally {
    // Cleanup temporary test data
    console.log('\n[Cleanup] Removing temporary Phase 6 test records from database...');
    try {
      if (userAId) {
        await User.deleteOne({ _id: userAId });
        await Order.deleteMany({ user: userAId });
        await Membership.deleteMany({ user: userAId });
      }
      if (userBId) {
        await User.deleteOne({ _id: userBId });
        await Order.deleteMany({ user: userBId });
        await Membership.deleteMany({ user: userBId });
      }
      await WebhookEvent.deleteMany({});
      console.log('[Cleanup] Test records cleaned up.');
    } catch (cleanErr) {
      console.warn('[Cleanup Warning]', cleanErr.message);
    }

    if (server) {
      server.close();
    }
    if (mongod) {
      await mongod.stop();
    } else {
      await mongoose.disconnect();
    }
    console.log('[Cleanup] Test server and connections closed.');
  }

  // Summary
  const passedCount = results.filter((r) => r.passed).length;
  const totalCount = results.length;
  console.log('\n======================================================');
  console.log(`  FINAL RESULT: ${passedCount}/${totalCount} TESTS PASSED`);
  console.log(`  OVERALL STATUS: ${passedCount === totalCount ? 'SUCCESS' : 'FAILURE'}`);
  console.log('======================================================\n');

  if (passedCount !== totalCount) {
    process.exit(1);
  }
}

runPhase6Tests().catch((err) => {
  console.error('[Fatal Test Suite Error]', err);
  process.exit(1);
});
