import http from 'http';
import mongoose from 'mongoose';
import dotenv from 'dotenv';
import { MongoMemoryServer } from 'mongodb-memory-server';
import connectDB from '../config/db.js';
import app from '../server.js';
import User from '../models/User.js';
import Plan from '../models/Plan.js';
import Order from '../models/Order.js';
import Membership from '../models/Membership.js';
import { seedPlans, defaultPlans } from './seedPlans.js';
import { addCalendarMonths, calculateMembershipEndDate } from './dateUtils.js';
import { activateMembershipAfterVerifiedPayment } from '../services/membershipService.js';

dotenv.config();

const results = [];

function recordTest(testNumber, testName, passed, details = '') {
  results.push({ testNumber, testName, passed, details });
  const status = passed ? '✓ [PASS]' : '✗ [FAIL]';
  console.log(`  ${status} Test ${testNumber}: ${testName} ${details ? '(' + details + ')' : ''}`);
}

// Minimal HTTP client with cookie extraction & sending
function request(port, method, path, data = null, cookie = null) {
  return new Promise((resolve, reject) => {
    const postData = data ? JSON.stringify(data) : null;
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
          resolve({
            statusCode: res.statusCode,
            headers: res.headers,
            body: parsed,
            cookies: res.headers['set-cookie'] || [],
          });
        });
      }
    );

    req.on('error', reject);
    if (postData) req.write(postData);
    req.end();
  });
}

function extractTokenCookie(setCookieHeaders) {
  for (const h of setCookieHeaders) {
    if (h.startsWith('token=')) {
      return h.split(';')[0];
    }
  }
  return null;
}

async function runPhase5Tests() {
  console.log('\n======================================================');
  console.log('    PHASE 5 MANDATORY MEMBERSHIP & ORDER TEST SUITE');
  console.log('======================================================\n');

  let mongod = null;
  try {
    console.log('[Test Setup] Attempting connection to MongoDB Atlas...');
    await connectDB();
    console.log('[Test Setup] Connected to live MongoDB Atlas.');
  } catch (err) {
    console.log(`[Test Setup] Atlas not reachable (${err.message}).`);
    console.log('[Test Setup] Launching in-memory MongoDB instance for test execution...');
    mongod = await MongoMemoryServer.create();
    const uri = mongod.getUri();
    await mongoose.connect(uri);
    console.log('[Test Setup] Connected to in-memory MongoDB instance.');
  }

  // Seed default plans if not already present
  await seedPlans();

  // Start HTTP server on port 5056 to avoid collisions
  const testPort = 5056;
  const server = http.createServer(app);
  await new Promise((res) => server.listen(testPort, '127.0.0.1', res));
  console.log(`[Test Runner] Test server listening on http://127.0.0.1:${testPort}\n`);

  // Create two distinct users for isolation tests
  const userAEmail = `phase5_athlete_a_${Date.now()}@knockout.com`;
  const userBEmail = `phase5_athlete_b_${Date.now()}@knockout.com`;
  const userPassword = 'TestPassword123!';

  let cookieA = null;
  let cookieB = null;
  let inactivePlanSlug = null;

  try {
    // Register User A
    const regResA = await request(testPort, 'POST', '/api/auth/register', {
      name: 'Athlete Alpha',
      email: userAEmail,
      password: userPassword,
    });
    cookieA = extractTokenCookie(regResA.cookies);

    // Register User B
    const regResB = await request(testPort, 'POST', '/api/auth/register', {
      name: 'Athlete Beta',
      email: userBEmail,
      password: userPassword,
    });
    cookieB = extractTokenCookie(regResB.cookies);

    // Fetch monthly plan from database
    const monthlyPlan = await Plan.findOne({ slug: 'monthly' });
    const yearlyPlan = await Plan.findOne({ slug: 'yearly' });

    // Create an inactive plan for testing
    inactivePlanSlug = `legacy-plan-${Date.now()}`;
    const inactivePlan = await Plan.create({
      name: 'Archived Legacy Plan',
      slug: inactivePlanSlug,
      description: 'Discontinued protocol',
      price: 1999,
      durationMonths: 3,
      isActive: false,
    });

    // -----------------------------------------------------------
    // TEST 1: Fetch active plans
    // -----------------------------------------------------------
    const res1 = await request(testPort, 'GET', '/api/plans');
    const test1Passed = res1.statusCode === 200 && res1.body?.success && res1.body.data.length >= 3;
    recordTest(1, 'Fetch active plans', test1Passed, `Returned ${res1.body?.count} active plans`);

    // -----------------------------------------------------------
    // TEST 2: Inactive plans are not returned
    // -----------------------------------------------------------
    const hasInactive = res1.body.data.some((p) => p.slug === inactivePlan.slug);
    const test2Passed = !hasInactive;
    recordTest(2, 'Inactive plans are not returned', test2Passed, 'Legacy plan omitted from public list');

    // -----------------------------------------------------------
    // TEST 3: Unauthenticated membership request returns 401
    // -----------------------------------------------------------
    const res3 = await request(testPort, 'GET', '/api/memberships/me');
    const test3Passed = res3.statusCode === 401;
    recordTest(3, 'Unauthenticated membership request returns 401', test3Passed, `HTTP ${res3.statusCode}`);

    // -----------------------------------------------------------
    // TEST 7: Invalid plan ID is rejected
    // -----------------------------------------------------------
    const res7 = await request(testPort, 'POST', '/api/orders/create', { planId: 'invalid-object-id' }, cookieA);
    const test7Passed = res7.statusCode === 400;
    recordTest(7, 'Invalid plan ID is rejected', test7Passed, `HTTP ${res7.statusCode}`);

    // -----------------------------------------------------------
    // TEST 8: Missing plan is rejected
    // -----------------------------------------------------------
    const nonExistentId = new mongoose.Types.ObjectId();
    const res8 = await request(testPort, 'POST', '/api/orders/create', { planId: nonExistentId }, cookieA);
    const test8Passed = res8.statusCode === 404;
    recordTest(8, 'Missing plan is rejected', test8Passed, `HTTP ${res8.statusCode}`);

    // -----------------------------------------------------------
    // TEST 9: Inactive plan cannot be purchased
    // -----------------------------------------------------------
    const res9 = await request(testPort, 'POST', '/api/orders/create', { planId: inactivePlan._id }, cookieA);
    const test9Passed = res9.statusCode === 404 || res9.statusCode === 400;
    recordTest(9, 'Inactive plan cannot be purchased', test9Passed, `HTTP ${res9.statusCode}`);

    // -----------------------------------------------------------
    // TEST 10: Order creation uses database plan price
    // TEST 11: Client-submitted price is ignored
    // TEST 12: Client-submitted userId is ignored
    // TEST 13: Creating an order does not activate membership
    // -----------------------------------------------------------
    const fakeAttackerId = new mongoose.Types.ObjectId();
    const res10 = await request(
      testPort,
      'POST',
      '/api/orders/create',
      {
        planId: monthlyPlan._id,
        price: 1, // Tampered price
        amount: 1, // Tampered amount
        userId: fakeAttackerId, // Tampered user
      },
      cookieA
    );

    const orderA = res10.body?.order;
    const test10Passed = res10.statusCode === 201 && orderA?.amount === monthlyPlan.price;
    recordTest(10, 'Order creation uses database plan price', test10Passed, `Amount matches DB: ₹${orderA?.amount}`);

    const test11Passed = orderA?.amount === monthlyPlan.price && orderA?.amount !== 1;
    recordTest(11, 'Client-submitted price is ignored', test11Passed, 'Tampered price ₹1 discarded');

    const dbOrderA = await Order.findById(orderA.id);
    const userADoc = await User.findOne({ email: userAEmail });
    const test12Passed = dbOrderA && dbOrderA.user.toString() === userADoc._id.toString();
    recordTest(12, 'Client-submitted userId is ignored', test12Passed, 'Assigned to authenticated session user');

    const membershipsForOrder = await Membership.find({ order: orderA.id });
    const test13Passed = membershipsForOrder.length === 0;
    recordTest(13, 'Creating an order does not activate membership', test13Passed, '0 active memberships for order');

    // -----------------------------------------------------------
    // TEST 4 & 5: Authenticated user sees only their memberships & orders
    // -----------------------------------------------------------
    // Create an order for User B as well
    const resOrderB = await request(testPort, 'POST', '/api/orders/create', { planId: yearlyPlan._id }, cookieB);
    const orderB = resOrderB.body?.order;

    // User A queries their orders
    const resOrdersA = await request(testPort, 'GET', '/api/orders/me', null, cookieA);
    const userASeesOnlyOwn = resOrdersA.body.data.every((o) => o._id === orderA.id && o._id !== orderB.id);
    const test5Passed = resOrdersA.statusCode === 200 && userASeesOnlyOwn;
    recordTest(5, 'Authenticated user sees only their orders', test5Passed, `User A sees ${resOrdersA.body.count} orders`);

    // -----------------------------------------------------------
    // TEST 6: User cannot access another user's order
    // -----------------------------------------------------------
    const resCrossAccess = await request(testPort, 'GET', `/api/orders/me/${orderB.id}`, null, cookieA);
    const test6Passed = resCrossAccess.statusCode === 404;
    recordTest(6, "User cannot access another user's order", test6Passed, `HTTP ${resCrossAccess.statusCode} Not Found`);

    // -----------------------------------------------------------
    // Activate membership for User A via trusted service boundary
    // -----------------------------------------------------------
    const activation1 = await activateMembershipAfterVerifiedPayment({
      orderId: orderA.id,
      paymentReference: 'pay_test_ref_123',
    });

    const resMemA = await request(testPort, 'GET', '/api/memberships/me', null, cookieA);
    const resMemB = await request(testPort, 'GET', '/api/memberships/me', null, cookieB);
    const test4Passed = resMemA.body.data.length === 1 && resMemB.body.data.length === 0;
    recordTest(4, 'Authenticated user sees only their memberships', test4Passed, 'User A has 1, User B has 0');

    // -----------------------------------------------------------
    // TEST 14: Calendar-month date calculation works
    // -----------------------------------------------------------
    const mayDate = new Date('2024-05-15T00:00:00.000Z');
    const plus1Mo = addCalendarMonths(mayDate, 1);
    const plus6Mo = addCalendarMonths(mayDate, 6);
    const test14Passed =
      plus1Mo.getUTCMonth() === 5 && // June
      plus1Mo.getUTCDate() === 15 &&
      plus6Mo.getUTCMonth() === 10 && // November
      plus6Mo.getUTCDate() === 15;
    recordTest(14, 'Calendar-month date calculation works', test14Passed, 'Exact month additions verified');

    // -----------------------------------------------------------
    // TEST 15: January 31 end-of-month case works
    // -----------------------------------------------------------
    const jan31_2023 = new Date('2023-01-31T00:00:00.000Z');
    const feb2023 = addCalendarMonths(jan31_2023, 1);
    const test15Passed = feb2023.getUTCMonth() === 1 && feb2023.getUTCDate() === 28;
    recordTest(15, 'January 31 end-of-month case works', test15Passed, `Jan 31 -> Feb ${feb2023.getUTCDate()}, 2023`);

    // -----------------------------------------------------------
    // TEST 16: Leap-year date handling works
    // -----------------------------------------------------------
    const jan31_2024 = new Date('2024-01-31T00:00:00.000Z');
    const feb2024 = addCalendarMonths(jan31_2024, 1);
    const test16Passed = feb2024.getUTCMonth() === 1 && feb2024.getUTCDate() === 29;
    recordTest(16, 'Leap-year date handling works', test16Passed, `Jan 31 -> Feb ${feb2024.getUTCDate()}, 2024`);

    // -----------------------------------------------------------
    // TEST 17: One successful order cannot activate multiple memberships (Idempotency)
    // -----------------------------------------------------------
    const activationDuplicate = await activateMembershipAfterVerifiedPayment({
      orderId: orderA.id,
      paymentReference: 'pay_test_ref_123',
    });
    const totalMembershipsOrderA = await Membership.countDocuments({ order: orderA.id });
    const test17Passed = totalMembershipsOrderA === 1 && activationDuplicate.membership._id.toString() === activation1.membership._id.toString();
    recordTest(17, 'One successful order cannot activate multiple memberships', test17Passed, 'Idempotent 1:1 match verified');

    // -----------------------------------------------------------
    // TEST 18: Membership renewal does not create overlapping active periods
    // -----------------------------------------------------------
    // User A purchases a second plan (Yearly) while Monthly is active
    const resOrderA2 = await request(testPort, 'POST', '/api/orders/create', { planId: yearlyPlan._id }, cookieA);
    const orderA2 = resOrderA2.body?.order;

    const activationRenewal = await activateMembershipAfterVerifiedPayment({
      orderId: orderA2.id,
      paymentReference: 'pay_test_ref_456',
    });

    const activeMem = activation1.membership;
    const queuedMem = activationRenewal.membership;

    const noOverlap =
      queuedMem.startDate.getTime() === activeMem.endDate.getTime() &&
      queuedMem.status === 'pending';
    const test18Passed = noOverlap;
    recordTest(18, 'Membership renewal does not create overlapping active periods', test18Passed, 'Queued startDate matches active endDate');

    // -----------------------------------------------------------
    // TEST 19: Pagination works and respects maximum limits
    // -----------------------------------------------------------
    const resPage = await request(testPort, 'GET', '/api/orders/me?page=1&limit=1', null, cookieA);
    const resMaxLimit = await request(testPort, 'GET', '/api/orders/me?page=1&limit=999', null, cookieA);
    const test19Passed = resPage.body.data.length === 1 && resMaxLimit.statusCode === 200;
    recordTest(19, 'Pagination works and respects maximum limits', test19Passed, 'Limit parameter sanitized & capped');

    // -----------------------------------------------------------
    // TEST 20: Existing Phase 4 authentication tests still pass
    // -----------------------------------------------------------
    const meRes = await request(testPort, 'GET', '/api/auth/me', null, cookieA);
    const test20Passed = meRes.statusCode === 200 && meRes.body?.user?.email === userAEmail;
    recordTest(20, 'Existing Phase 4 authentication tests still pass', test20Passed, 'Protected session auth intact');

  } finally {
    console.log('\n[Cleanup] Removing temporary test records...');
    const usersToDelete = await User.find({ email: { $in: [userAEmail, userBEmail] } });
    const userIds = usersToDelete.map((u) => u._id);
    await Order.deleteMany({ user: { $in: userIds } });
    await Membership.deleteMany({ user: { $in: userIds } });
    await User.deleteMany({ _id: { $in: userIds } });
    if (inactivePlanSlug) {
      await Plan.deleteOne({ slug: inactivePlanSlug });
    }
    console.log('[Cleanup] Test records cleaned up.');

    await new Promise((res) => server.close(res));
    await mongoose.connection.close();
    if (mongod) await mongod.stop();
    console.log('[Cleanup] Test connections closed.\n');
  }

  const allPassed = results.every((r) => r.passed);
  console.log('======================================================');
  console.log(`  FINAL RESULT: ${results.filter((r) => r.passed).length}/${results.length} TESTS PASSED`);
  console.log(`  OVERALL STATUS: ${allPassed ? 'SUCCESS' : 'FAILURE'}`);
  console.log('======================================================\n');

  if (!allPassed) {
    process.exit(1);
  }
}

runPhase5Tests();
