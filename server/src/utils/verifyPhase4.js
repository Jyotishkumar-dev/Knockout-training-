import http from 'http';
import mongoose from 'mongoose';
import dotenv from 'dotenv';
import { MongoMemoryServer } from 'mongodb-memory-server';
import connectDB from '../config/db.js';
import app from '../server.js';
import User from '../models/User.js';

dotenv.config();

const results = [];

function recordTest(testName, passed, details = '') {
  results.push({ testName, passed, details });
  const status = passed ? '✓ [PASS]' : '✗ [FAIL]';
  console.log(`  ${status} ${testName} ${details ? '(' + details + ')' : ''}`);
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
      return h.split(';')[0]; // returns "token=eyJhbGci..."
    }
  }
  return null;
}

async function runPhase4Tests() {
  console.log('\n======================================================');
  console.log('    PHASE 4 MANDATORY AUTHENTICATION TEST SUITE');
  console.log('======================================================\n');

  let mongod = null;
  try {
    console.log('[Test Setup] Attempting connection to MongoDB Atlas...');
    await connectDB();
    console.log('[Test Setup] Connected to live MongoDB Atlas.');
  } catch (err) {
    console.log(`[Test Setup] Live Atlas connection not reachable (${err.message}).`);
    console.log('[Test Setup] Launching in-memory MongoDB instance for test execution...');
    mongod = await MongoMemoryServer.create();
    const uri = mongod.getUri();
    await mongoose.connect(uri);
    console.log('[Test Setup] Connected to in-memory MongoDB instance.');
  }

  // Start HTTP server on port 5055 to avoid any collision
  const testPort = 5055;
  const server = http.createServer(app);
  await new Promise((res) => server.listen(testPort, '127.0.0.1', res));
  console.log(`[Test Runner] Test server listening on http://127.0.0.1:${testPort}\n`);

  const testEmail1 = `phase4_athlete_${Date.now()}@testknockout.com`;
  const testEmail2 = `phase4_tamper_${Date.now()}@testknockout.com`;
  const testPassword = 'StrongPassword123!';

  let userCookie = null;
  let adminCookie = null;

  try {
    // -----------------------------------------------------------
    // TEST 1: Register a new user
    // -----------------------------------------------------------
    const res1 = await request(testPort, 'POST', '/api/auth/register', {
      name: 'Sarah Connor',
      email: testEmail1,
      phone: '+91 9988776655',
      password: testPassword,
    });
    const hasTokenCookie = res1.cookies.some((c) => c.startsWith('token=') && c.includes('HttpOnly'));
    const noPasswordExposed = res1.body?.user && !res1.body.user.password;
    const test1Passed = res1.statusCode === 201 && hasTokenCookie && noPasswordExposed;
    recordTest('Register a new user', test1Passed, `HTTP ${res1.statusCode}, HttpOnly cookie set`);
    if (hasTokenCookie) userCookie = extractTokenCookie(res1.cookies);

    // -----------------------------------------------------------
    // TEST 2: Register with duplicate email
    // -----------------------------------------------------------
    const res2 = await request(testPort, 'POST', '/api/auth/register', {
      name: 'Sarah Imposter',
      email: testEmail1,
      password: 'AnotherPassword456!',
    });
    const test2Passed = res2.statusCode === 409;
    recordTest('Register with duplicate email', test2Passed, `HTTP ${res2.statusCode} Conflict`);

    // -----------------------------------------------------------
    // TEST 3: Verify stored password in database is bcrypt hash
    // -----------------------------------------------------------
    const dbUser1 = await User.findOne({ email: testEmail1 }).select('+password');
    const isBcrypt = dbUser1 && (dbUser1.password.startsWith('$2a$') || dbUser1.password.startsWith('$2b$'));
    const notPlainText = dbUser1 && dbUser1.password !== testPassword;
    const test3Passed = Boolean(isBcrypt && notPlainText);
    recordTest('Verify stored password', test3Passed, 'Stored as bcrypt hash ($2b$...)');

    // -----------------------------------------------------------
    // TEST 4: Register with role admin (Must be rejected or forced to 'user')
    // -----------------------------------------------------------
    const res4 = await request(testPort, 'POST', '/api/auth/register', {
      name: 'Hacker User',
      email: testEmail2,
      password: 'Password789!',
      role: 'admin', // Malicious attempt to self-promote
    });
    const dbUser2 = await User.findOne({ email: testEmail2 });
    const test4Passed = dbUser2 && dbUser2.role === 'user';
    recordTest('Register with role admin', test4Passed, `Role safely forced to: "${dbUser2?.role}"`);

    // -----------------------------------------------------------
    // TEST 5: Login with correct credentials
    // -----------------------------------------------------------
    const res5 = await request(testPort, 'POST', '/api/auth/login', {
      email: testEmail1,
      password: testPassword,
    });
    const loginHasCookie = res5.cookies.some((c) => c.startsWith('token=') && c.includes('HttpOnly'));
    const test5Passed = res5.statusCode === 200 && loginHasCookie && !res5.body?.user?.password;
    recordTest('Login with correct credentials', test5Passed, `HTTP ${res5.statusCode}`);
    if (loginHasCookie) userCookie = extractTokenCookie(res5.cookies);

    // -----------------------------------------------------------
    // TEST 6: Login with incorrect password
    // -----------------------------------------------------------
    const res6 = await request(testPort, 'POST', '/api/auth/login', {
      email: testEmail1,
      password: 'WrongPassword!',
    });
    const test6Passed = res6.statusCode === 401;
    recordTest('Login with incorrect password', test6Passed, `HTTP ${res6.statusCode} Unauthorized`);

    // -----------------------------------------------------------
    // TEST 7: Login with inactive account
    // -----------------------------------------------------------
    await User.updateOne({ email: testEmail1 }, { isActive: false });
    const res7 = await request(testPort, 'POST', '/api/auth/login', {
      email: testEmail1,
      password: testPassword,
    });
    const test7Passed = res7.statusCode === 401 && res7.body?.message?.includes('suspended');
    recordTest('Login with inactive account', test7Passed, `HTTP ${res7.statusCode} Rejected`);
    await User.updateOne({ email: testEmail1 }, { isActive: true }); // Re-enable for subsequent tests

    // -----------------------------------------------------------
    // TEST 8: GET /api/auth/me without cookie
    // -----------------------------------------------------------
    const res8 = await request(testPort, 'GET', '/api/auth/me');
    const test8Passed = res8.statusCode === 401;
    recordTest('GET /api/auth/me without cookie', test8Passed, `HTTP ${res8.statusCode}`);

    // -----------------------------------------------------------
    // TEST 9: GET /api/auth/me with valid cookie
    // -----------------------------------------------------------
    const res9 = await request(testPort, 'GET', '/api/auth/me', null, userCookie);
    const test9Passed = res9.statusCode === 200 && res9.body?.user?.email === testEmail1;
    recordTest('GET /api/auth/me with valid cookie', test9Passed, `HTTP ${res9.statusCode}, User: ${res9.body?.user?.name}`);

    // -----------------------------------------------------------
    // TEST 10: GET /api/auth/me with invalid/expired cookie
    // -----------------------------------------------------------
    const res10 = await request(testPort, 'GET', '/api/auth/me', null, 'token=invalid.tampered.token');
    const test10Passed = res10.statusCode === 401;
    recordTest('GET /api/auth/me with invalid/expired cookie', test10Passed, `HTTP ${res10.statusCode}`);

    // -----------------------------------------------------------
    // TEST 11: Logout
    // -----------------------------------------------------------
    const res11 = await request(testPort, 'POST', '/api/auth/logout', null, userCookie);
    const clearedCookie = res11.cookies.some((c) => c.includes('token=;') || c.includes('Max-Age=0') || c.includes('Expires=Thu, 01 Jan 1970'));
    const test11Passed = res11.statusCode === 200 && clearedCookie;
    recordTest('Logout', test11Passed, `HTTP ${res11.statusCode}, Cookie cleared`);

    // -----------------------------------------------------------
    // TEST 12: Access protected route without login
    // -----------------------------------------------------------
    const res12 = await request(testPort, 'GET', '/api/auth/me', null, null);
    const test12Passed = res12.statusCode === 401;
    recordTest('Access protected route without login', test12Passed, `HTTP ${res12.statusCode}`);

    // -----------------------------------------------------------
    // TEST 13: Access admin route as normal user
    // -----------------------------------------------------------
    const res13 = await request(testPort, 'GET', '/api/auth/admin-check', null, userCookie);
    const test13Passed = res13.statusCode === 403;
    recordTest('Access admin route as normal user', test13Passed, `HTTP ${res13.statusCode} Forbidden`);

    // -----------------------------------------------------------
    // TEST 14: Access admin route as admin
    // -----------------------------------------------------------
    await User.updateOne({ email: testEmail1 }, { role: 'admin' });
    // Re-login to get updated admin token
    const adminLoginRes = await request(testPort, 'POST', '/api/auth/login', {
      email: testEmail1,
      password: testPassword,
    });
    adminCookie = extractTokenCookie(adminLoginRes.cookies);

    const res14 = await request(testPort, 'GET', '/api/auth/admin-check', null, adminCookie);
    const test14Passed = res14.statusCode === 200 && res14.body?.admin?.role === 'admin';
    recordTest('Access admin route as admin', test14Passed, `HTTP ${res14.statusCode} Allowed`);

  } finally {
    // Cleanup disposable test accounts
    console.log('\n[Cleanup] Removing temporary test accounts from database...');
    await User.deleteMany({ email: { $in: [testEmail1, testEmail2] } });
    console.log('[Cleanup] Test accounts removed.');

    await new Promise((res) => server.close(res));
    await mongoose.connection.close();
    if (mongod) await mongod.stop();
    console.log('[Cleanup] Test server and database connections closed.\n');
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

runPhase4Tests();
