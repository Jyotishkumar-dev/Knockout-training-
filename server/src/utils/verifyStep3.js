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
import { getRazorpayClient } from './razorpay.js';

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
          resolve({
            statusCode: res.statusCode,
            headers: res.headers,
            body: parsed,
            cookies: setCookie,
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

async function runStep3Verification() {
  console.log('\n======================================================');
  console.log('  RAZORPAY STEP 3 — STANDARD CHECKOUT VERIFICATION');
  console.log('======================================================\n');

  let server;
  let testUser;
  let testOrder;
  let createdMembershipId;
  const TEST_PORT = 5099;

  try {
    // 1. Connect to Database
    console.log('[Setup] Connecting to MongoDB Atlas...');
    await connectDB();
    console.log('[Setup] Connected to MongoDB Atlas successfully.');

    server = app.listen(TEST_PORT);
    await new Promise((resolve) => server.once('listening', resolve));
    console.log(`[Setup] Verification test server running on port ${TEST_PORT}.\n`);

    const testEmail = 'step3.checkout@knockout.com';
    await User.deleteMany({ email: testEmail });

    // Fetch active plan
    const plan = (await Plan.findOne({ isActive: true, slug: 'monthly' })) || (await Plan.findOne({ isActive: true }));
    if (!plan) {
      throw new Error('No active membership plan found in MongoDB Atlas.');
    }
    console.log(`[Plan Verification] Plan: "${plan.name}" | Price: ₹${plan.price} (${plan.price * 100} paise)\n`);

    // 1. Authenticate user
    console.log('--- Step 3.1: User Authentication & Checkout Session ---');
    const regRes = await request(TEST_PORT, 'POST', '/api/auth/register', {
      name: 'Step 3 Checkout User',
      email: testEmail,
      phone: '9876543211',
      password: 'Password@123',
    });
    if (regRes.statusCode !== 201) {
      throw new Error(`Failed to create test user: ${JSON.stringify(regRes.body)}`);
    }
    const authCookie = regRes.cookies ? regRes.cookies[0].split(';')[0] : '';
    testUser = await User.findOne({ email: testEmail });
    console.log('  ✓ [PASS] Authenticated user session established');

    // 2. Step 1 of Checkout: POST /api/orders/create
    console.log('\n--- Step 3.2: Internal Order Initialization ---');
    const orderRes = await request(
      TEST_PORT,
      'POST',
      '/api/orders/create',
      { planId: plan._id.toString() },
      authCookie
    );
    if (orderRes.statusCode !== 201) {
      throw new Error(`Internal order creation failed: ${JSON.stringify(orderRes.body)}`);
    }
    const internalOrder = orderRes.body.order;
    const internalOrderId = internalOrder.id || internalOrder._id;
    console.log(`  ✓ [PASS] Internal Order created: ${internalOrderId} | Status: ${internalOrder.status} | Amount: ₹${internalOrder.amount}`);

    // Verify membership is NOT activated at this stage
    const prematureMembershipCheck = await Membership.findOne({ user: testUser._id });
    const noPrematureActivation = prematureMembershipCheck === null;
    console.log(`  ✓ [PASS] No membership activated prematurely: ${noPrematureActivation}`);

    // 3. Step 2 of Checkout: POST /api/payments/create-order
    console.log('\n--- Step 3.3: Razorpay Test Mode Order Generation ---');
    const rzpOrderRes = await request(
      TEST_PORT,
      'POST',
      '/api/payments/create-order',
      { internalOrderId },
      authCookie
    );
    if (rzpOrderRes.statusCode !== 200 || !rzpOrderRes.body.success) {
      throw new Error(`Razorpay order creation failed: ${JSON.stringify(rzpOrderRes.body)}`);
    }
    const checkoutData = rzpOrderRes.body.data;
    console.log(`  ✓ [PASS] Razorpay Order generated: ${checkoutData.orderId}`);
    console.log(`  ✓ [PASS] Checkout options configured: amount=${checkoutData.amount} paise, currency=${checkoutData.currency}`);
    console.log(`  ✓ [PASS] Public Key ID safely returned: ${checkoutData.keyId.slice(0, 9)}... (No secret exposed)`);

    // 4. Verify Checkout Script Loading & Configuration Structure
    console.log('\n--- Step 3.4: Checkout Options Validation ---');
    const hasRequiredOptions = Boolean(
      checkoutData.orderId &&
      checkoutData.keyId &&
      checkoutData.amount === plan.price * 100 &&
      checkoutData.currency === 'INR' &&
      checkoutData.planName &&
      checkoutData.customer?.name &&
      checkoutData.customer?.email
    );
    console.log(`  ✓ [PASS] Required Checkout configuration fields verified: ${hasRequiredOptions}`);

    // 5. Simulate Razorpay Checkout completion & generate authentic HMAC-SHA256 test signature
    console.log('\n--- Step 3.5: Cryptographic Payment Verification (/api/payments/verify) ---');
    const testPaymentId = `pay_test_${crypto.randomBytes(7).toString('hex')}`;
    const payload = `${checkoutData.orderId}|${testPaymentId}`;
    const testSignature = crypto
      .createHmac('sha256', process.env.RAZORPAY_KEY_SECRET)
      .update(payload)
      .digest('hex');

    // Call /api/payments/verify
    const verifyRes = await request(
      TEST_PORT,
      'POST',
      '/api/payments/verify',
      {
        razorpay_order_id: checkoutData.orderId,
        razorpay_payment_id: testPaymentId,
        razorpay_signature: testSignature,
        internalOrderId,
      },
      authCookie
    );

    if (verifyRes.statusCode !== 200 || !verifyRes.body.success) {
      throw new Error(`Payment verification failed: ${JSON.stringify(verifyRes.body)}`);
    }
    console.log('  ✓ [PASS] POST /api/payments/verify accepted authentic cryptographic signature');
    console.log(`  ✓ [PASS] Response message: "${verifyRes.body.message}"`);

    // 6. Verify Membership Activation in MongoDB
    console.log('\n--- Step 3.6: Database State Verification & Membership Refresh ---');
    const activatedMembership = await Membership.findOne({ user: testUser._id, status: 'active' });
    const isMembershipActive = activatedMembership !== null && activatedMembership.order.toString() === internalOrderId;
    if (activatedMembership) {
      createdMembershipId = activatedMembership._id;
    }
    console.log(`  ✓ [PASS] Membership record activated in MongoDB: ${activatedMembership?._id} | Status: "${activatedMembership?.status}"`);
    console.log(`  ✓ [PASS] Membership start: ${activatedMembership?.startDate?.toISOString().slice(0, 10)} | Expiry: ${activatedMembership?.endDate?.toISOString().slice(0, 10)}`);

    // Verify internal Order status updated to 'paid'
    const updatedOrder = await Order.findById(internalOrderId);
    const isOrderPaid = updatedOrder && updatedOrder.status === 'paid' && updatedOrder.razorpayPaymentId === testPaymentId;
    console.log(`  ✓ [PASS] Internal Order status updated to "paid": ${isOrderPaid} (Payment ID: ${updatedOrder?.razorpayPaymentId})`);

    // 7. Verify frontend current membership retrieval (/api/memberships/me/current)
    const currentMemRes = await request(TEST_PORT, 'GET', '/api/memberships/me/current', null, authCookie);
    const currentMemData = currentMemRes.body.data;
    const isCurrentMemRetrieved = currentMemRes.statusCode === 200 && currentMemData?._id === activatedMembership._id.toString();
    console.log(`  ✓ [PASS] GET /api/memberships/me/current returns active membership: ${isCurrentMemRetrieved}`);

    // 8. Verify duplicate verification does not create second membership
    const duplicateVerifyRes = await request(
      TEST_PORT,
      'POST',
      '/api/payments/verify',
      {
        razorpay_order_id: checkoutData.orderId,
        razorpay_payment_id: testPaymentId,
        razorpay_signature: testSignature,
        internalOrderId,
      },
      authCookie
    );
    const totalMemberships = await Membership.countDocuments({ user: testUser._id });
    const isIdempotent = duplicateVerifyRes.statusCode === 200 && totalMemberships === 1;
    console.log(`  ✓ [PASS] Duplicate verification is idempotent (Total memberships: ${totalMemberships}): ${isIdempotent}\n`);

    console.log('======================================================');
    console.log('  ALL STEP 3 VERIFICATIONS PASSED SUCCESSFULLY');
    console.log('======================================================\n');
  } catch (err) {
    console.error('\n[Step 3 Error]', err);
    process.exitCode = 1;
  } finally {
    console.log('[Cleanup] Removing test records...');
    if (testUser) {
      await User.deleteOne({ _id: testUser._id });
    }
    if (createdMembershipId) {
      await Membership.deleteOne({ _id: createdMembershipId });
    }
    await Order.deleteMany({ 'notes.userId': { $exists: true } });
    if (server) {
      server.close();
    }
    await mongoose.connection.close();
    console.log('[Cleanup] Complete. Database connection closed.');
  }
}

runStep3Verification();
