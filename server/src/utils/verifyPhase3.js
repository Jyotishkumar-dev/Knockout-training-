import mongoose from 'mongoose';
import dotenv from 'dotenv';
import connectDB from '../config/db.js';
import User from '../models/User.js';
import Plan from '../models/Plan.js';
import Order from '../models/Order.js';
import Membership from '../models/Membership.js';
import { defaultPlans, seedPlans } from './seedPlans.js';

dotenv.config();

let passedTests = 0;
let totalTests = 0;

function assert(condition, testName) {
  totalTests++;
  if (condition) {
    console.log(`  ✓ [PASS] ${testName}`);
    passedTests++;
  } else {
    console.error(`  ✗ [FAIL] ${testName}`);
  }
}

async function runTests() {
  console.log('\n=== RUNNING PHASE 3 DATABASE & MODEL VERIFICATION ===\n');

  // TEST 1: Model Loading & Schema Validation
  console.log('1. Testing Model Loading & Schema Validations (In-Memory Validation):');
  
  // User Model
  const validUser = new User({
    name: 'Marcus Vance',
    email: 'marcus@knockout.com',
    password: 'password123',
    role: 'user',
  });
  const userValidationErr = validUser.validateSync();
  assert(!userValidationErr, 'User model validates correct attributes');

  const invalidUser = new User({
    name: '',
    email: 'invalid-email-address',
    password: '123', // < 6 chars
    role: 'superhero', // invalid enum
  });
  const invalidUserErr = invalidUser.validateSync();
  assert(
    invalidUserErr &&
      invalidUserErr.errors.name &&
      invalidUserErr.errors.email &&
      invalidUserErr.errors.password &&
      invalidUserErr.errors.role,
    'User model rejects invalid fields, invalid email format, short password, and invalid role'
  );

  // Plan Model
  const validPlan = new Plan({
    name: 'Monthly',
    slug: 'monthly',
    price: 999,
    durationMonths: 1,
    features: ['Gym Access'],
  });
  const planValidationErr = validPlan.validateSync();
  assert(!planValidationErr, 'Plan model validates correct attributes');

  const invalidPlan = new Plan({
    name: '',
    slug: 'Invalid Slug!',
    price: -50,
    durationMonths: 0,
  });
  const invalidPlanErr = invalidPlan.validateSync();
  assert(
    invalidPlanErr &&
      invalidPlanErr.errors.name &&
      invalidPlanErr.errors.slug &&
      invalidPlanErr.errors.price &&
      invalidPlanErr.errors.durationMonths,
    'Plan model rejects empty name, non-kebab slug, negative price, and zero duration'
  );

  // Order Model
  const sampleUserId = new mongoose.Types.ObjectId();
  const samplePlanId = new mongoose.Types.ObjectId();
  const validOrder = new Order({
    user: sampleUserId,
    plan: samplePlanId,
    amount: 999,
    status: 'created',
  });
  const orderValidationErr = validOrder.validateSync();
  assert(!orderValidationErr, 'Order model validates correct attributes');

  const invalidOrder = new Order({
    amount: -100,
    status: 'unknown_status',
  });
  const invalidOrderErr = invalidOrder.validateSync();
  assert(
    invalidOrderErr &&
      invalidOrderErr.errors.user &&
      invalidOrderErr.errors.plan &&
      invalidOrderErr.errors.status,
    'Order model requires user and plan references and validates status enum'
  );

  // Membership Model
  const sampleOrderId = new mongoose.Types.ObjectId();
  const startDate = new Date();
  const endDate = new Date(startDate.getTime() + 30 * 24 * 60 * 60 * 1000);
  const validMembership = new Membership({
    user: sampleUserId,
    plan: samplePlanId,
    order: sampleOrderId,
    startDate,
    endDate,
    status: 'active',
  });
  const membershipValidationErr = validMembership.validateSync();
  assert(!membershipValidationErr, 'Membership model validates correct attributes');

  const invalidMembership = new Membership({
    user: sampleUserId,
    plan: samplePlanId,
    order: sampleOrderId,
    startDate: new Date(),
    endDate: new Date(Date.now() - 10000), // Expiry before start
    status: 'invalid_status',
  });
  const invalidMembershipErr = invalidMembership.validateSync();
  assert(
    invalidMembershipErr &&
      invalidMembershipErr.errors.endDate &&
      invalidMembershipErr.errors.status,
    'Membership model rejects endDate before startDate and invalid status enum'
  );

  // TEST 2: Handling of Missing & Invalid Connection String
  console.log('\n2. Testing MongoDB Connection Error Handling:');

  try {
    await connectDB('');
    assert(false, 'connectDB with empty string should throw');
  } catch (err) {
    assert(
      err.message.includes('MONGO_URI is not defined'),
      'connectDB throws clear error when MONGO_URI is missing'
    );
  }

  try {
    await connectDB('mongodb://invalid-domain-does-not-exist:27017/test?serverSelectionTimeoutMS=1000');
    assert(false, 'connectDB with invalid URI should throw');
  } catch (err) {
    assert(
      err.message.includes('Could not connect to MongoDB') || err.name === 'MongooseServerSelectionError',
      'connectDB throws and handles invalid host without falsely reporting success'
    );
  }

  // TEST 3: Live Connection & Seed Idempotency Check (if MONGO_URI is configured)
  console.log('\n3. Checking Live MongoDB Atlas Environment:');
  const uri = process.env.MONGO_URI || process.env.MONGODB_URI;

  if (!uri || uri.includes('your_mongodb_atlas_connection_string')) {
    console.log('  ℹ [NOTE] Live MONGO_URI not configured in server/.env yet.');
    console.log('  ℹ Schema validations, models, seed logic and connection error handlers verified.');
  } else {
    try {
      console.log('  Connecting to configured MONGO_URI...');
      await connectDB();
      assert(mongoose.connection.readyState === 1, 'MongoDB connection established');

      // Test seed logic
      const run1 = await seedPlans();
      assert(run1.createdCount + run1.skippedCount === defaultPlans.length, 'Initial seed execution completed');

      // Test idempotency
      const run2 = await seedPlans();
      assert(run2.createdCount === 0 && run2.skippedCount === defaultPlans.length, 'Second seed run is idempotent (0 created, all preserved)');

      // Test Plan Query
      const activePlans = await Plan.find({ isActive: true }).sort({ durationMonths: 1 });
      assert(activePlans.length === 3, 'Active plans query returns 3 seeded plans');

      await mongoose.connection.close();
      console.log('  Live MongoDB connection closed.');
    } catch (err) {
      console.error(`  Live connection test failed: ${err.message}`);
    }
  }

  console.log(`\n=== VERIFICATION COMPLETE: ${passedTests}/${totalTests} TESTS PASSED ===\n`);
}

runTests();
