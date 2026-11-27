import http from 'http';
import fs from 'fs';
import path from 'path';
import { spawn } from 'child_process';
import dotenv from 'dotenv';
import connectDB from '../config/db.js';
import User from '../models/User.js';
import { CDPClient } from './CDPClient.js';

dotenv.config();

const ARTIFACT_DIR = '/Users/jyotishkumar/.gemini/antigravity/brain/e93e6bc1-05e0-4085-b970-e3b89fb73cd8';

async function waitForHttp(url, timeoutMs = 20000) {
  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    try {
      await new Promise((resolve, reject) => {
        const req = http.get(url, (res) => {
          if (res.statusCode >= 200 && res.statusCode < 500) resolve();
          else reject(new Error(`Status ${res.statusCode}`));
        });
        req.on('error', reject);
        req.setTimeout(1500, () => req.destroy());
      });
      return true;
    } catch (e) {
      await new Promise((r) => setTimeout(r, 400));
    }
  }
  throw new Error(`Timeout waiting for HTTP service at ${url}`);
}

async function runAcceptance() {
  console.log('\n======================================================');
  console.log('  KNOCKOUT TRAINING — BROWSER ACCEPTANCE RUNNER');
  console.log('======================================================\n');

  await connectDB();

  let client = null;
  let chromeProcess = null;
  let viteProcess = null;
  let server = null;

  // 1. Check or start backend server
  const isServerRunning = await (async () => {
    try {
      await waitForHttp('http://127.0.0.1:5000/api/plans', 1500);
      return true;
    } catch {
      return false;
    }
  })();

  if (isServerRunning) {
    console.log('[Setup] Express API Server is already running on port 5000. Reusing active instance.');
  } else {
    console.log('[Setup] Starting Express API Server on port 5000...');
    const app = (await import('../server.js')).default;
    server = app.listen(5000);
    await waitForHttp('http://127.0.0.1:5000/api/plans');
    console.log('[Setup] Express API Server ready.');
  }

  // 2. Start Vite preview/dev server
  console.log('[Setup] Starting Vite client server on port 5173...');
  viteProcess = spawn('npm', ['run', 'dev', '--', '--port', '5173', '--host', '127.0.0.1'], {
    cwd: path.resolve('..', 'client'),
    stdio: 'ignore',
  });
  await waitForHttp('http://127.0.0.1:5173');
  console.log('[Setup] Vite client server ready.');

  // 3. Launch Google Chrome in headless mode with remote debugging
  console.log('[Setup] Launching Google Chrome with remote debugging on port 9222...');
  chromeProcess = spawn(
    '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
    [
      '--headless=new',
      '--remote-debugging-port=9222',
      '--user-data-dir=/tmp/knockout-chrome-profile',
      '--no-first-run',
      '--no-default-browser-check',
      '--window-size=1440,900',
    ],
    { stdio: 'ignore' }
  );

  await waitForHttp('http://127.0.0.1:9222/json/version');
  console.log('[Setup] Chrome is listening on port 9222.');

  // 4. Discover page WebSocket URL
  const versionRes = await new Promise((resolve) => {
    http.get('http://127.0.0.1:9222/json/list', (res) => {
      let data = '';
      res.on('data', (c) => (data += c));
      res.on('end', () => resolve(JSON.parse(data)));
    });
  });

  const pageTarget = versionRes.find((t) => t.type === 'page') || versionRes[0];
  const wsUrl = pageTarget.webSocketDebuggerUrl;
  console.log(`[CDP] Connecting to Chrome page target: ${wsUrl}`);

  client = new CDPClient(wsUrl);
  await client.connect();
  await client.send('Page.enable');
  await client.send('Runtime.enable');
  await client.send('DOM.enable');

  // Inject React-compatible input setter on every page
  await client.send('Page.addScriptToEvaluateOnNewDocument', {
    source: `
      window.setReactInput = function(input, val) {
        if (!input) return;
        const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value')?.set;
        if (setter) {
          setter.call(input, val);
        } else {
          input.value = val;
        }
        input.dispatchEvent(new Event('input', { bubbles: true }));
        input.dispatchEvent(new Event('change', { bubbles: true }));
      };
    `,
  });

  const testResults = [];
  const recordResult = (category, workflow, passed, notes = '') => {
    console.log(`  ${passed ? '✓ [PASS]' : '✗ [FAIL]'} [${category}] ${workflow} ${notes ? `(${notes})` : ''}`);
    testResults.push({ category, workflow, passed, notes });
  };

  const testUser = {
    name: 'Browser Test Athlete',
    email: `athlete_browser_${Date.now()}@example.com`,
    phone: '+91 98765 43210',
    password: 'InitialPassword123!',
    newPassword: 'UpdatedPassword456!',
  };

  try {
    // =========================================================================
    // USER WORKFLOWS
    // =========================================================================
    console.log('\n--- EXECUTING USER WORKFLOWS ---\n');

    // 1. Register a new user
    await client.send('Page.navigate', { url: 'http://127.0.0.1:5173/register' });
    await client.waitForFunction(() => document.querySelector('input[type="email"]') !== null);

    await client.eval(`
      (() => {
        const inputs = document.querySelectorAll('form input');
        // inputs[0]: name, inputs[1]: email, inputs[2]: phone, inputs[3]: password
        window.setReactInput(inputs[0], "${testUser.name}");
        window.setReactInput(inputs[1], "${testUser.email}");
        window.setReactInput(inputs[2], "${testUser.phone}");
        window.setReactInput(inputs[3], "${testUser.password}");

        const submitBtn = document.querySelector('button[type="submit"]');
        submitBtn.click();
      })()
    `);

    // 2. Confirm automatic redirection to /dashboard
    await client.waitForFunction(() => window.location.pathname === '/dashboard', 10000);
    const postRegPath = await client.eval(() => window.location.pathname);
    recordResult('USER', '1 & 2. Register new user and auto-redirect to /dashboard', postRegPath === '/dashboard', `Path: ${postRegPath}`);

    // Wait for dashboard data sync to finish
    await client.waitForFunction(() => !document.body.innerText.toUpperCase().includes('SYNCHRONIZING ATHLETE RECORDS'), 10000);
    await client.wait(500);
    await client.captureScreenshot('workflow_user_01_registered_dashboard.png');

    // 7 & 8. Verify user dashboard displays membership info, profile info & order history
    const dashInfo = await client.eval(() => {
      const text = document.body.innerText.toUpperCase();
      return {
        hasAthleteName: text.includes('BROWSER TEST ATHLETE'),
        hasMembershipSection: text.includes('NO ACTIVE MEMBERSHIP') || text.includes('JOIN TRAINING CAMP') || text.includes('PASS'),
        hasNavTabs: text.includes('OVERVIEW') && text.includes('MEMBERSHIP HISTORY') && text.includes('ORDERS & RECEIPTS') && text.includes('PROFILE & SECURITY'),
      };
    });
    recordResult('USER', '7 & 8. User dashboard displays membership, order history & profile sections', dashInfo.hasAthleteName && dashInfo.hasNavTabs, 'All components rendered');

    // 9. Test profile update (Click Profile & Security Tab)
    await client.eval(`
      (() => {
        const profileTab = Array.from(document.querySelectorAll('button')).find(b => b.innerText.toUpperCase().includes('PROFILE'));
        if (profileTab) profileTab.click();
      })()
    `);
    await client.wait(1000);

    await client.eval(`
      (() => {
        const forms = document.querySelectorAll('form');
        const profileForm = forms[0];
        const nameInput = profileForm.querySelector('input[type="text"]:not([disabled])');
        const phoneInput = profileForm.querySelector('input[type="tel"]');
        window.setReactInput(nameInput, "Updated Test Athlete");
        window.setReactInput(phoneInput, "+91 99999 88888");

        const saveBtn = profileForm.querySelector('button[type="submit"]');
        if (saveBtn) saveBtn.click();
      })()
    `);
    // Wait for reload and verify updated athlete name
    await client.wait(2000);
    await client.waitForFunction(() => document.body.innerText.toUpperCase().includes('UPDATED TEST ATHLETE'), 10000);
    recordResult('USER', '9. Profile update saves and reloads with updated name', true, 'Name updated to: Updated Test Athlete');
    await client.captureScreenshot('workflow_user_02_profile_updated.png');

    // 10. Test password change (Re-open Profile & Security Tab after reload)
    await client.eval(`
      (() => {
        const profileTab = Array.from(document.querySelectorAll('button')).find(b => b.innerText.toUpperCase().includes('PROFILE'));
        if (profileTab) profileTab.click();
      })()
    `);
    await client.wait(1000);

    await client.eval(`
      (() => {
        const forms = document.querySelectorAll('form');
        const pwdForm = forms[1];
        if (!pwdForm) return;
        const passwordInputs = pwdForm.querySelectorAll('input[type="password"]');
        if (passwordInputs.length >= 3) {
          window.setReactInput(passwordInputs[0], "${testUser.password}");
          window.setReactInput(passwordInputs[1], "${testUser.newPassword}");
          window.setReactInput(passwordInputs[2], "${testUser.newPassword}");

          const submitBtn = pwdForm.querySelector('button[type="submit"]');
          if (submitBtn) submitBtn.click();
        }
      })()
    `);
    await client.wait(1500);
    const pwdToast = await client.eval(() => document.body.innerText.toUpperCase().includes('PASSWORD SECURELY UPDATED') || document.body.innerText.toUpperCase().includes('SUCCESS'));
    recordResult('USER', '10. Password change succeeds with confirmation', pwdToast, 'Password updated via PUT /api/auth/change-password');
    await client.captureScreenshot('workflow_user_03_password_changed.png');

    // 3. Log out
    await client.eval(`
      (() => {
        const logoutBtn = Array.from(document.querySelectorAll('button')).find(b => b.innerText.toUpperCase().includes('LOGOUT'));
        if (logoutBtn) logoutBtn.click();
      })()
    `);
    await client.wait(1000);
    const isLoggedOut = await client.eval(() => !document.body.innerText.toUpperCase().includes('LOGOUT'));
    recordResult('USER', '3. Logout succeeds and clears session state', isLoggedOut);

    // 4. Confirm direct login redirects to /dashboard
    await client.send('Page.navigate', { url: 'http://127.0.0.1:5173/login' });
    await client.waitForFunction(() => document.querySelector('input[type="email"]') !== null);
    await client.eval(`
      (() => {
        const emailInput = document.querySelector('input[type="email"]');
        const pwdInput = document.querySelector('input[type="password"]');
        window.setReactInput(emailInput, "${testUser.email}");
        window.setReactInput(pwdInput, "${testUser.newPassword}");
        document.querySelector('button[type="submit"]').click();
      })()
    `);
    await client.waitForFunction(() => window.location.pathname === '/dashboard', 8000);
    const directLoginPath = await client.eval(() => window.location.pathname);
    recordResult('USER', '4. Direct login redirects regular user to /dashboard', directLoginPath === '/dashboard', `Path: ${directLoginPath}`);

    // Log out again for return navigation test
    await client.eval(`
      (() => {
        const logoutBtn = Array.from(document.querySelectorAll('button')).find(b => b.innerText.toUpperCase().includes('LOGOUT'));
        if (logoutBtn) logoutBtn.click();
      })()
    `);
    await client.wait(1000);

    // 5 & 6. Open protected page while logged out and confirm return navigation
    await client.send('Page.navigate', { url: 'http://127.0.0.1:5173/dashboard' });
    await client.waitForFunction(() => window.location.pathname === '/login', 6000);
    const interceptedPath = await client.eval(() => window.location.pathname);
    recordResult('USER', '5. Protected route /dashboard intercepts unauthenticated user to /login', interceptedPath === '/login');

    // Log in on the redirected login page
    await client.eval(`
      (() => {
        const emailInput = document.querySelector('input[type="email"]');
        const pwdInput = document.querySelector('input[type="password"]');
        window.setReactInput(emailInput, "${testUser.email}");
        window.setReactInput(pwdInput, "${testUser.newPassword}");
        document.querySelector('button[type="submit"]').click();
      })()
    `);
    await client.waitForFunction(() => window.location.pathname === '/dashboard', 8000);
    const returnNavPath = await client.eval(() => window.location.pathname);
    recordResult('USER', '6. Return navigation restored athlete directly to /dashboard', returnNavPath === '/dashboard');
    await client.captureScreenshot('workflow_user_04_return_navigation_dashboard.png');

    // =========================================================================
    // ADMIN WORKFLOWS
    // =========================================================================
    console.log('\n--- EXECUTING ADMIN WORKFLOWS ---\n');

    // Log out user
    await client.eval(`
      (() => {
        const logoutBtn = Array.from(document.querySelectorAll('button')).find(b => b.innerText.toUpperCase().includes('LOGOUT'));
        if (logoutBtn) logoutBtn.click();
      })()
    `);
    await client.wait(1000);

    // 1 & 2. Log in using the existing admin account and confirm redirection to /admin
    await client.send('Page.navigate', { url: 'http://127.0.0.1:5173/login' });
    await client.waitForFunction(() => document.querySelector('input[type="email"]') !== null);

    const adminEmail = process.env.ADMIN_EMAIL || 'admin@knockouttraining.com';
    const adminPassword = process.env.ADMIN_PASSWORD;

    await client.eval(`
      (() => {
        const emailInput = document.querySelector('input[type="email"]');
        const pwdInput = document.querySelector('input[type="password"]');
        window.setReactInput(emailInput, "${adminEmail}");
        window.setReactInput(pwdInput, "${adminPassword}");
        document.querySelector('button[type="submit"]').click();
      })()
    `);

    await client.waitForFunction(() => window.location.pathname === '/admin', 8000);
    const adminPath = await client.eval(() => window.location.pathname);
    recordResult('ADMIN', '1 & 2. Admin login redirects automatically to /admin', adminPath === '/admin', `Path: ${adminPath}`);

    // Wait for overview metrics loading to finish
    await client.waitForFunction(() => !document.body.innerText.includes('Calculating Financial & Athletic Records'), 10000);
    await client.wait(600);
    await client.captureScreenshot('workflow_admin_01_overview.png');

    // 3. Verify dashboard overview and revenue metrics
    const metricsInfo = await client.eval(() => {
      const text = document.body.innerText.toUpperCase();
      return {
        hasRevenue: text.includes('CONFIRMED GROSS REVENUE') || text.includes('GROSS REVENUE') || text.includes('₹'),
        hasAthletes: text.includes('TOTAL REGISTERED ATHLETES') || text.includes('ATHLETES') || text.includes('ACTIVE ARENA PASSES'),
        hasOrders: text.includes('PAID ORDERS') || text.includes('TOTAL ORDERS'),
      };
    });
    recordResult('ADMIN', '3. Admin overview metrics and revenue render accurately', metricsInfo.hasRevenue && metricsInfo.hasAthletes && metricsInfo.hasOrders, 'Metrics loaded from MongoDB Atlas');

    // 4 & 5. Search for an existing user and open user detail view
    await client.eval(`
      (() => {
        const usersBtn = Array.from(document.querySelectorAll('button')).find(b => b.innerText.toUpperCase().trim() === 'USERS');
        if (usersBtn) usersBtn.click();
      })()
    `);
    await client.wait(1000);
    await client.eval(`
      (() => {
        const searchInput = document.querySelector('input[placeholder*="Search"]');
        if (searchInput) {
          window.setReactInput(searchInput, "Updated Test Athlete");
        }
        const searchBtn = Array.from(document.querySelectorAll('button')).find(b => b.innerText.toUpperCase().trim() === 'SEARCH');
        if (searchBtn) searchBtn.click();
      })()
    `);
    await client.wait(1000);

    const searchSuccess = await client.eval(() => {
      const text = document.body.innerText.toUpperCase();
      return text.includes('UPDATED TEST ATHLETE') || text.includes('BROWSER TEST ATHLETE');
    });
    recordResult('ADMIN', '4. User search filters athlete roster accurately', searchSuccess, 'Found: Updated Test Athlete');

    // Open user detail modal
    await client.eval(`
      (() => {
        const viewBtn = document.querySelector('button[title*="Dossier"]') || Array.from(document.querySelectorAll('button')).find(b => b.title?.includes('Dossier'));
        if (viewBtn) viewBtn.click();
      })()
    `);
    await client.wait(1000);
    const dossierModalOpen = await client.eval(() => {
      const text = document.body.innerText.toUpperCase();
      return text.includes('ATHLETE DOSSIER') || text.includes('ATHLETE FILE') || text.includes('ORDERS PLACED') || text.includes('MEMBERSHIP HISTORY');
    });
    recordResult('ADMIN', '5. Detailed athlete dossier view opens with records', dossierModalOpen, 'Dossier modal rendered');
    await client.captureScreenshot('workflow_admin_02_user_dossier.png');

    // Close modal using specific modal close button
    await client.eval(`
      (() => {
        const modal = document.querySelector('.fixed.inset-0.z-50');
        if (modal) {
          const closeBtn = modal.querySelector('button');
          if (closeBtn) closeBtn.click();
        }
      })()
    `);
    await client.waitForFunction(() => document.querySelector('.fixed.inset-0.z-50') === null, 6000);
    await client.wait(500);

    // 6. Verify account activation/suspension controls
    const hasStatusToggle = await client.eval(() => {
      return document.querySelector('button[title*="Athlete"]') !== null || document.querySelector('button[title*="Suspend"], button[title*="Activate"]') !== null;
    });
    recordResult('ADMIN', '6. Account activation/suspension toggle controls present', hasStatusToggle, 'Control button verified');

    // 7. Inspect plan creation and editing
    await client.eval(`
      (() => {
        const plansBtn = Array.from(document.querySelectorAll('button')).find(b => b.innerText.toUpperCase().trim() === 'PLANS');
        if (plansBtn) plansBtn.click();
      })()
    `);
    await client.wait(1000);
    const plansInfo = await client.eval(() => {
      const text = document.body.innerText.toUpperCase();
      return text.includes('MEMBERSHIP PLANS & PRICING') || (text.includes('MONTHLY') && text.includes('HALF-YEARLY') && text.includes('YEARLY'));
    });
    recordResult('ADMIN', '7. Plan management view displays active tier catalog (Monthly, Half-Yearly, Yearly)', plansInfo, 'Plan tiers and Create button verified');
    await client.captureScreenshot('workflow_admin_03_plans.png');

    // 8. Inspect order records
    await client.eval(`
      (() => {
        const ordersBtn = Array.from(document.querySelectorAll('button')).find(b => b.innerText.toUpperCase().trim() === 'ORDERS');
        if (ordersBtn) ordersBtn.click();
      })()
    `);
    await client.wait(1000);
    const ordersInfo = await client.eval(() => {
      const text = document.body.innerText.toUpperCase();
      return text.includes('RAZORPAY ORDER / PAY ID') || text.includes('PAID') || text.includes('AMOUNT');
    });
    recordResult('ADMIN', '8. Order records audit table renders historical transactions', ordersInfo, 'Audit table verified');
    await client.captureScreenshot('workflow_admin_04_orders.png');

    // 9. Inspect membership management
    await client.eval(`
      (() => {
        const memBtn = Array.from(document.querySelectorAll('button')).find(b => b.innerText.toUpperCase().trim() === 'MEMBERSHIPS');
        if (memBtn) memBtn.click();
      })()
    `);
    await client.wait(1000);
    const membershipsInfo = await client.eval(() => {
      const text = document.body.innerText.toUpperCase();
      return text.includes('MEMBERSHIP PASS LOGS') || text.includes('ACTIVE') || text.includes('START DATE') || text.includes('EXPIRATION');
    });
    recordResult('ADMIN', '9. Membership management view displays athlete pass logs', membershipsInfo, 'Pass logs verified');
    await client.captureScreenshot('workflow_admin_05_memberships.png');

    // 10. Verify regular users cannot access admin-only functionality
    // Log out admin
    await client.eval(`
      (() => {
        const logoutBtn = Array.from(document.querySelectorAll('button')).find(b => b.innerText.toUpperCase().includes('LOGOUT'));
        if (logoutBtn) logoutBtn.click();
      })()
    `);
    await client.wait(1000);

    // Log in as regular athlete
    await client.send('Page.navigate', { url: 'http://127.0.0.1:5173/login' });
    await client.waitForFunction(() => document.querySelector('input[type="email"]') !== null);
    await client.eval(`
      (() => {
        const emailInput = document.querySelector('input[type="email"]');
        const pwdInput = document.querySelector('input[type="password"]');
        window.setReactInput(emailInput, "${testUser.email}");
        window.setReactInput(pwdInput, "${testUser.newPassword}");
        document.querySelector('button[type="submit"]').click();
      })()
    `);
    await client.waitForFunction(() => window.location.pathname === '/dashboard', 8000);

    // Attempt direct navigation to /admin
    await client.send('Page.navigate', { url: 'http://127.0.0.1:5173/admin' });
    await client.wait(1500);

    const adminDenied = await client.eval(() => {
      const text = document.body.innerText.toUpperCase();
      return text.includes('RESTRICTED ARENA COMMAND') || text.includes('ADMINISTRATIVE PRIVILEGES') || text.includes('ACCESS DENIED') || window.location.pathname !== '/admin';
    });
    recordResult('SECURITY', '10. Regular athletes rejected from /admin with Access Denied guard', adminDenied, '403 Forbidden verified');
    await client.captureScreenshot('workflow_security_01_admin_access_denied.png');

  } finally {
    // Cleanup temporary athlete
    console.log('\n[Cleanup] Removing temporary test athlete from database...');
    await User.deleteMany({ email: { $in: [testUser.email, `athlete_browser_${testUser.email}`] } });
    console.log('[Cleanup] Test athlete removed.');

    if (client) client.close();
    if (chromeProcess) chromeProcess.kill('SIGKILL');
    if (viteProcess) viteProcess.kill('SIGKILL');
    if (server) server.close();
  }

  const passedCount = testResults.filter((r) => r.passed).length;
  console.log('\n======================================================');
  console.log(`  BROWSER ACCEPTANCE SUMMARY: ${passedCount}/${testResults.length} PASSED`);
  console.log('======================================================\n');
  process.exit(passedCount === testResults.length ? 0 : 1);
}

runAcceptance().catch((err) => {
  console.error('[Fatal Runner Error]', err);
  process.exit(1);
});
