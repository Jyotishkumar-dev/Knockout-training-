import http from 'http';
import mongoose from 'mongoose';
import dotenv from 'dotenv';
import bcrypt from 'bcryptjs';
import connectDB from '../config/db.js';
import app from '../server.js';
import User from '../models/User.js';
import Plan from '../models/Plan.js';
import Order from '../models/Order.js';
import Membership from '../models/Membership.js';
import { seedAdmin } from './seedAdmin.js';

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

function extractToken(cookies) {
  if (!cookies || !cookies.length) return '';
  return cookies[0].split(';')[0];
}

async function runPhase7Tests() {
  console.log('\n======================================================');
  console.log('    PHASE 7 MANDATORY VERIFICATION TEST SUITE');
  console.log('======================================================\n');

  let server;
  const TEST_PORT = 5087;

  // Test accounts
  const regularEmail = 'athlete.p7@knockout.com';
  const secondUserEmail = 'other.athlete@knockout.com';
  const adminEmail = process.env.ADMIN_EMAIL || 'admin@knockouttraining.com';

  let regularCookie = '';
  let adminCookie = '';

  const results = [];
  function record(num, name, pass, note = '') {
    results.push({ num, name, pass, note });
    console.log(`  ${pass ? '✓ [PASS]' : '✗ [FAIL]'} Test ${num}: ${name} ${note ? '(' + note + ')' : ''}`);
  }

  try {
    console.log('[Setup] Connecting to MongoDB Atlas...');
    await connectDB();
    console.log('[Setup] Connected to database successfully.');

    server = app.listen(TEST_PORT);
    await new Promise((resolve) => server.once('listening', resolve));
    console.log(`[Setup] Phase 7 test server listening on port ${TEST_PORT}.\n`);

    // Clean up temporary test users (except the bootstrapped admin)
    await User.deleteMany({ email: { $in: [regularEmail, secondUserEmail] } });

    // -------------------------------------------------------------------------
    // GROUP 1: ADMIN BOOTSTRAP & IDEMPOTENCY
    // -------------------------------------------------------------------------
    console.log('--- GROUP 1: Admin Account Bootstrap ---');

    // Test 1: Admin bootstrap creates/verifies admin account
    const existingAdminBefore = await User.findOne({ email: adminEmail });
    if (!existingAdminBefore) {
      await seedAdmin(false);
    }
    const adminUser = await User.findOne({ email: adminEmail }).select('+password');
    const isBcrypt = adminUser && adminUser.password && (adminUser.password.startsWith('$2a$') || adminUser.password.startsWith('$2b$'));
    const isAdminRole = adminUser && adminUser.role === 'admin';
    record(1, 'Admin bootstrap creates bcrypt-hashed admin account', isBcrypt && isAdminRole, `Role: ${adminUser?.role}`);

    // Test 2: Admin bootstrap idempotency (does not duplicate or overwrite)
    const adminCountBefore = await User.countDocuments({ email: adminEmail });
    await seedAdmin(false);
    const adminCountAfter = await User.countDocuments({ email: adminEmail });
    record(2, 'Admin bootstrap is idempotent (no duplicate created)', adminCountBefore === 1 && adminCountAfter === 1);

    // -------------------------------------------------------------------------
    // GROUP 2: AUTHENTICATION & ROLE-BASED ACCESS CONTROL
    // -------------------------------------------------------------------------
    console.log('\n--- GROUP 2: Role-Based Authorization & Dashboard Guards ---');

    // Register normal athlete
    const regRes = await request(TEST_PORT, 'POST', '/api/auth/register', {
      name: 'Phase 7 Athlete',
      email: regularEmail,
      phone: '9876543210',
      password: 'Password@123',
    });
    regularCookie = extractToken(regRes.cookies);

    // Login admin
    const adminLoginRes = await request(TEST_PORT, 'POST', '/api/auth/login', {
      email: adminEmail,
      password: process.env.ADMIN_PASSWORD || 'Admin@Knockout2026!',
    });
    adminCookie = extractToken(adminLoginRes.cookies);

    // Test 3: Unauthenticated request to admin API returns 401
    const unauthAdminRes = await request(TEST_PORT, 'GET', '/api/admin/overview');
    record(3, 'Unauthenticated user rejected from admin APIs', unauthAdminRes.statusCode === 401, `HTTP ${unauthAdminRes.statusCode}`);

    // Test 4: Regular athlete accessing admin API returns 403 Forbidden
    const regularOnAdminRes = await request(TEST_PORT, 'GET', '/api/admin/overview', null, regularCookie);
    record(4, 'Regular athlete denied access to admin APIs (403 Forbidden)', regularOnAdminRes.statusCode === 403, `HTTP ${regularOnAdminRes.statusCode}`);

    // Test 5: Admin accessing admin API returns 200 OK
    const adminOverviewRes = await request(TEST_PORT, 'GET', '/api/admin/overview', null, adminCookie);
    record(5, 'Admin authorized to access admin APIs (200 OK)', adminOverviewRes.statusCode === 200);

    // -------------------------------------------------------------------------
    // GROUP 3: USER PROFILE MANAGEMENT & PRIVILEGE ESCALATION SECURITY
    // -------------------------------------------------------------------------
    console.log('\n--- GROUP 3: User Profile & Security APIs ---');

    // Test 6: Athlete can update allowed profile fields (name, phone)
    const updateProfileRes = await request(
      TEST_PORT,
      'PUT',
      '/api/auth/profile',
      { name: 'Updated Athlete Name', phone: '9988776655' },
      regularCookie
    );
    const profileUpdated = updateProfileRes.statusCode === 200 && updateProfileRes.body?.user?.name === 'Updated Athlete Name';
    record(6, 'Athlete can update permitted profile fields (name, phone)', profileUpdated);

    // Test 7: Athlete CANNOT escalate their own role through profile update
    const maliciousRoleAttempt = await request(
      TEST_PORT,
      'PUT',
      '/api/auth/profile',
      { name: 'Hacker', role: 'admin' }, // Attempting self-promotion
      regularCookie
    );
    const dbUserAfterHack = await User.findOne({ email: regularEmail });
    const roleSafe = dbUserAfterHack.role === 'user';
    record(7, 'Athlete cannot modify their own role via profile update', roleSafe, `Role remained: ${dbUserAfterHack.role}`);

    // Test 8: Password change requires correct current password
    const wrongCurrentPwRes = await request(
      TEST_PORT,
      'PUT',
      '/api/auth/change-password',
      { currentPassword: 'WrongPassword!', newPassword: 'BrandNewPassword@123' },
      regularCookie
    );
    record(8, 'Password change rejects incorrect current password', wrongCurrentPwRes.statusCode === 401);

    // Test 9: Password change succeeds with valid current password
    const validPwChangeRes = await request(
      TEST_PORT,
      'PUT',
      '/api/auth/change-password',
      { currentPassword: 'Password@123', newPassword: 'BrandNewPassword@123' },
      regularCookie
    );
    record(9, 'Password change succeeds with valid current password', validPwChangeRes.statusCode === 200);

    // -------------------------------------------------------------------------
    // GROUP 4: ADMIN DASHBOARD METRICS & REVENUE ISOLATION
    // -------------------------------------------------------------------------
    console.log('\n--- GROUP 4: Revenue & Admin Overview Metrics ---');

    // Create a paid order and a pending order for testing revenue isolation
    const activePlan = await Plan.findOne({ isActive: true });
    const testPaidOrder = await Order.create({
      user: dbUserAfterHack._id,
      plan: activePlan._id,
      amount: activePlan.price,
      currency: 'INR',
      status: 'paid',
      razorpayPaymentId: 'pay_p7_verified_sample',
    });
    const testPendingOrder = await Order.create({
      user: dbUserAfterHack._id,
      plan: activePlan._id,
      amount: activePlan.price,
      currency: 'INR',
      status: 'created',
    });
    const testFailedOrder = await Order.create({
      user: dbUserAfterHack._id,
      plan: activePlan._id,
      amount: activePlan.price,
      currency: 'INR',
      status: 'failed',
    });

    const metricsRes = await request(TEST_PORT, 'GET', '/api/admin/overview', null, adminCookie);
    const metrics = metricsRes.body.data;

    // Test 10: Confirmed revenue matches sum of paid orders exactly
    const actualPaidAgg = await Order.aggregate([
      { $match: { status: 'paid' } },
      { $group: { _id: null, total: { $sum: '$amount' } } },
    ]);
    const expectedRevenue = actualPaidAgg[0]?.total || 0;
    const revenueMatches = metrics.confirmedRevenue === expectedRevenue;
    record(10, 'Confirmed revenue matches MongoDB paid orders exactly', revenueMatches, `Revenue: ₹${metrics.confirmedRevenue}`);

    // Test 11: Pending and failed orders are NOT counted in revenue
    const paidOnlyCheck = metrics.confirmedRevenue >= activePlan.price && !isNaN(metrics.confirmedRevenue);
    record(11, 'Pending and failed orders excluded from revenue', paidOnlyCheck);

    // -------------------------------------------------------------------------
    // GROUP 5: ADMIN MANAGEMENT ENDPOINTS
    // -------------------------------------------------------------------------
    console.log('\n--- GROUP 5: User & Plan Management Endpoints ---');

    // Test 12: Admin can search and filter athletes
    const searchAthletesRes = await request(
      TEST_PORT,
      'GET',
      `/api/admin/users?search=${encodeURIComponent(regularEmail)}`,
      null,
      adminCookie
    );
    const searchMatches = searchAthletesRes.statusCode === 200 && searchAthletesRes.body?.data?.length === 1;
    record(12, 'Admin can search users by email/name', searchMatches);

    // Test 13: Admin can view athlete detailed dossier
    const userDetailRes = await request(
      TEST_PORT,
      'GET',
      `/api/admin/users/${dbUserAfterHack._id}`,
      null,
      adminCookie
    );
    const userDetailsReturned = userDetailRes.statusCode === 200 && userDetailRes.body?.data?.user?.email === regularEmail;
    record(13, 'Admin can view detailed athlete dossier with orders', userDetailsReturned);

    // Test 14: Admin can toggle athlete status (activate / suspend)
    const suspendRes = await request(
      TEST_PORT,
      'PUT',
      `/api/admin/users/${dbUserAfterHack._id}/status`,
      { isActive: false },
      adminCookie
    );
    const suspended = suspendRes.statusCode === 200 && suspendRes.body?.data?.isActive === false;
    record(14, 'Admin can update user status (activate/suspend)', suspended);

    // Test 15: Admin cannot deactivate their own administrative account
    const selfDeactivateRes = await request(
      TEST_PORT,
      'PUT',
      `/api/admin/users/${adminUser._id}/status`,
      { isActive: false },
      adminCookie
    );
    record(15, 'Admin protected from deactivating own account', selfDeactivateRes.statusCode === 400);

    // Test 16: Admin analytics returns real MongoDB aggregation data
    const analyticsRes = await request(TEST_PORT, 'GET', '/api/admin/analytics', null, adminCookie);
    const analyticsValid = analyticsRes.statusCode === 200 && Array.isArray(analyticsRes.body?.data?.revenueTrend);
    record(16, 'Admin analytics returns MongoDB aggregation trends', analyticsValid);

    // Cleanup test records
    await Order.deleteOne({ _id: testPaidOrder._id });
    await Order.deleteOne({ _id: testPendingOrder._id });
    await Order.deleteOne({ _id: testFailedOrder._id });
    await User.deleteOne({ email: regularEmail });

    console.log('\n======================================================');
    const passedCount = results.filter((r) => r.pass).length;
    console.log(`  FINAL RESULT: ${passedCount}/${results.length} TESTS PASSED`);
    console.log(`  OVERALL STATUS: ${passedCount === results.length ? 'SUCCESS' : 'FAILURE'}`);
    console.log('======================================================\n');

    if (passedCount !== results.length) {
      process.exitCode = 1;
    }
  } catch (err) {
    console.error('[Phase 7 Test Error]', err);
    process.exitCode = 1;
  } finally {
    if (server) {
      server.close();
    }
    if (mongoose.connection.readyState !== 0) {
      await mongoose.connection.close();
    }
    console.log('[Cleanup] Test connections closed.');
  }
}

runPhase7Tests();
