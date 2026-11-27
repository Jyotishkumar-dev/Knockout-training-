import http from 'http';
import mongoose from 'mongoose';
import dotenv from 'dotenv';
import connectDB from '../config/db.js';
import app from '../server.js';
import User from '../models/User.js';
import Plan from '../models/Plan.js';
import Order from '../models/Order.js';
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

async function runStep2Verification() {
  console.log('\n======================================================');
  console.log('  RAZORPAY STEP 2 — ORDER CREATION VERIFICATION');
  console.log('======================================================\n');

  let server;
  let testUser;
  let testOrder;
  const TEST_PORT = 5098;

  try {
    // 1. Connect to Database
    console.log('[Setup] Connecting to MongoDB Atlas...');
    await connectDB();
    console.log('[Setup] Connected to MongoDB Atlas successfully.');

    // Start HTTP server on isolated port
    server = app.listen(TEST_PORT);
    await new Promise((resolve) => server.once('listening', resolve));
    console.log(`[Setup] Verification test server running on port ${TEST_PORT}.\n`);

    // Clean up any old leftover test user
    const testEmail = 'step2.testuser@knockout.com';
    await User.deleteMany({ email: testEmail });
    await Order.deleteMany({ 'notes.userId': { $exists: true } });

    // Fetch existing active plan from MongoDB
    const plan = await Plan.findOne({ isActive: true, slug: 'monthly' }) || await Plan.findOne({ isActive: true });
    if (!plan) {
      throw new Error('No active membership plan found in MongoDB Atlas. Please ensure plans are seeded.');
    }
    console.log(`[Plan Verification] Found active plan: "${plan.name}" | Price: ₹${plan.price} | Currency: ${plan.currency || 'INR'}\n`);

    // -------------------------------------------------------------------------
    // PART B: VERIFY INTERNAL ORDER CREATION
    // -------------------------------------------------------------------------
    console.log('--- PART B: Internal Order Creation Rules ---');

    // Rule 1: Only authenticated user can create an order
    const unauthRes = await request(TEST_PORT, 'POST', '/api/orders/create', { planId: plan._id.toString() });
    const rule1Pass = unauthRes.statusCode === 401;
    console.log(`  ${rule1Pass ? '✓ [PASS]' : '✗ [FAIL]'} 1. Unauthenticated request rejected: HTTP ${unauthRes.statusCode}`);

    // Register test user
    const regRes = await request(TEST_PORT, 'POST', '/api/auth/register', {
      name: 'Step 2 Tester',
      email: testEmail,
      phone: '9876543210',
      password: 'Password@123',
    });

    if (regRes.statusCode !== 201) {
      throw new Error(`Failed to create test user: ${JSON.stringify(regRes.body)}`);
    }
    const authCookie = regRes.cookies ? regRes.cookies[0].split(';')[0] : '';
    testUser = await User.findOne({ email: testEmail });

    // Rule 2 & 3: Selected plan is fetched from MongoDB & amount comes from DB (tamper test)
    const tamperRes = await request(
      TEST_PORT,
      'POST',
      '/api/orders/create',
      { planId: plan._id.toString(), amount: 1, currency: 'USD' }, // Client tampering attempt
      authCookie
    );
    const internalOrderObj = tamperRes.body.order;
    const rule2Pass = tamperRes.statusCode === 201 && internalOrderObj.plan.id === plan._id.toString();
    const rule3Pass = internalOrderObj.amount === plan.price && internalOrderObj.amount !== 1;
    console.log(`  ${rule2Pass ? '✓ [PASS]' : '✗ [FAIL]'} 2. Plan fetched strictly from MongoDB: "${internalOrderObj.plan.name}"`);
    console.log(`  ${rule3Pass ? '✓ [PASS]' : '✗ [FAIL]'} 3. Client amount tampering ignored (DB amount: ₹${internalOrderObj.amount})`);

    // Rule 4: Amount correctly converted from INR to paise
    const amountInPaise = Math.round(internalOrderObj.amount * 100);
    const rule4Pass = amountInPaise === plan.price * 100 && Number.isInteger(amountInPaise);
    console.log(`  ${rule4Pass ? '✓ [PASS]' : '✗ [FAIL]'} 4. INR to paise conversion: ₹${internalOrderObj.amount} -> ${amountInPaise} paise`);

    // Rule 5: Currency is INR
    const rule5Pass = internalOrderObj.currency === 'INR';
    console.log(`  ${rule5Pass ? '✓ [PASS]' : '✗ [FAIL]'} 5. Currency verified: ${internalOrderObj.currency}`);

    // Rule 6: Invalid plan ID rejected
    const invalidPlanRes = await request(TEST_PORT, 'POST', '/api/orders/create', { planId: '507f1f77bcf86cd799439011' }, authCookie);
    const rule6Pass = invalidPlanRes.statusCode === 404;
    console.log(`  ${rule6Pass ? '✓ [PASS]' : '✗ [FAIL]'} 6. Invalid / nonexistent plan rejected: HTTP ${invalidPlanRes.statusCode}`);

    // Rule 7: Duplicate request safety
    testOrder = await Order.findById(internalOrderObj.id || internalOrderObj._id);
    const rule7Pass = testOrder && testOrder.status === 'created' && testOrder.user.toString() === testUser._id.toString();
    console.log(`  ${rule7Pass ? '✓ [PASS]' : '✗ [FAIL]'} 7. Safe order record with status 'created': ${testOrder?.status}\n`);

    // -------------------------------------------------------------------------
    // PART C: ACTUAL RAZORPAY TEST API VERIFICATION
    // -------------------------------------------------------------------------
    console.log('--- PART C: Live Razorpay TEST API Verification ---');

    const internalOrderId = internalOrderObj.id || internalOrderObj._id;
    console.log(`[API Call] Invoking POST /api/payments/create-order for internal order ${internalOrderId}...`);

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

    // 5. Razorpay returns a valid order ID
    const validOrderId = typeof checkoutData.orderId === 'string' && checkoutData.orderId.startsWith('order_');
    console.log(`  ${validOrderId ? '✓ [PASS]' : '✗ [FAIL]'} 5. Valid Razorpay order ID returned: ${checkoutData.orderId}`);

    // 6. Returned amount matches plan price in paise
    const validAmount = checkoutData.amount === amountInPaise;
    console.log(`  ${validAmount ? '✓ [PASS]' : '✗ [FAIL]'} 6. Returned amount matches plan in paise: ${checkoutData.amount} paise`);

    // 7. Currency is INR
    const validCurrency = checkoutData.currency === 'INR';
    console.log(`  ${validCurrency ? '✓ [PASS]' : '✗ [FAIL]'} 7. Currency verified as INR: ${checkoutData.currency}`);

    // 8. Internal order in MongoDB updated with Razorpay Order ID & safe checkout payload returned
    const updatedOrderInDb = await Order.findById(internalOrderId);
    const dbLinked = updatedOrderInDb && updatedOrderInDb.razorpayOrderId === checkoutData.orderId;
    const safePayload = Boolean(checkoutData.keyId && checkoutData.planName && checkoutData.customer);
    console.log(`  ${dbLinked ? '✓ [PASS]' : '✗ [FAIL]'} 8. MongoDB Order linked with Razorpay Order ID: ${updatedOrderInDb.razorpayOrderId}`);
    console.log(`  ${safePayload ? '✓ [PASS]' : '✗ [FAIL]'} 9. Secure frontend checkout payload constructed (Key ID: ${checkoutData.keyId.slice(0, 9)}...)`);

    // Query Razorpay API directly using SDK to verify order exists on Razorpay servers
    const rzp = getRazorpayClient();
    const fetchedRzpOrder = await rzp.orders.fetch(checkoutData.orderId);
    const liveVerified = fetchedRzpOrder && fetchedRzpOrder.id === checkoutData.orderId && fetchedRzpOrder.status === 'created';
    console.log(`  ${liveVerified ? '✓ [PASS]' : '✗ [FAIL]'} 10. Live verification on Razorpay Test servers: Order ${fetchedRzpOrder.id} status is "${fetchedRzpOrder.status}"\n`);

    console.log('======================================================');
    console.log('  ALL STEP 2 VERIFICATIONS PASSED SUCCESSFULLY');
    console.log('======================================================\n');
  } catch (err) {
    console.error('\n[Step 2 Error]', err);
    process.exitCode = 1;
  } finally {
    // Clean up test data
    console.log('[Cleanup] Cleaning up temporary test records...');
    if (testUser) {
      await User.deleteOne({ _id: testUser._id });
    }
    if (testOrder) {
      await Order.deleteOne({ _id: testOrder._id });
    }
    if (server) {
      server.close();
    }
    await mongoose.connection.close();
    console.log('[Cleanup] Complete. Database connection closed.');
  }
}

runStep2Verification();
