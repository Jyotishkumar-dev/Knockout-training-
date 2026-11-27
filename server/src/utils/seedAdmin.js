import dotenv from 'dotenv';
import mongoose from 'mongoose';
import url from 'url';
import connectDB from '../config/db.js';
import User from '../models/User.js';

dotenv.config();

/**
 * Knockout Training — Admin Account Bootstrap Script
 *
 * Securely creates or verifies the initial administrator account.
 * Reads credentials strictly from server-side environment variables.
 * Safe to execute repeatedly without overwriting existing administrator state.
 *
 * @param {boolean} shouldCloseConnection - Whether to close DB connection on exit
 */
export async function seedAdmin(shouldCloseConnection = true) {
  console.log('\n======================================================');
  console.log('  KNOCKOUT TRAINING — ADMIN BOOTSTRAP INITIALIZATION');
  console.log('======================================================\n');

  const { ADMIN_NAME, ADMIN_EMAIL, ADMIN_PASSWORD } = process.env;

  // 1. Validate required environment variables
  if (!ADMIN_NAME || !ADMIN_NAME.trim()) {
    console.error('✗ [Configuration Error] ADMIN_NAME environment variable is missing or empty.');
    process.exitCode = 1;
    return false;
  }

  if (!ADMIN_EMAIL || !ADMIN_EMAIL.trim()) {
    console.error('✗ [Configuration Error] ADMIN_EMAIL environment variable is missing or empty.');
    process.exitCode = 1;
    return false;
  }

  const normalizedEmail = ADMIN_EMAIL.trim().toLowerCase();
  const emailRegex = /^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/;
  if (!emailRegex.test(normalizedEmail)) {
    console.error(`✗ [Configuration Error] ADMIN_EMAIL "${normalizedEmail}" is not a valid email address.`);
    process.exitCode = 1;
    return false;
  }

  if (!ADMIN_PASSWORD || ADMIN_PASSWORD.length < 12) {
    console.error('✗ [Configuration Error] ADMIN_PASSWORD must be defined and at least 12 characters long.');
    process.exitCode = 1;
    return false;
  }

  try {
    // 2. Connect to database if not already connected
    if (mongoose.connection.readyState !== 1) {
      console.log('[Setup] Connecting to MongoDB Atlas...');
      await connectDB();
      console.log('[Setup] Connected to database successfully.');
    }

    // 3. Check for existing administrator account
    const existingAdmin = await User.findOne({ email: normalizedEmail });

    if (existingAdmin) {
      if (existingAdmin.role === 'admin') {
        console.log(`✓ [Admin Exists] Administrator account with email "${normalizedEmail}" is already configured.`);
        console.log('  No modifications were made to preserve existing administrative credentials.\n');
        return true;
      }

      // If user exists but is not yet marked admin, elevate role
      existingAdmin.role = 'admin';
      existingAdmin.isActive = true;
      await existingAdmin.save();
      console.log(`✓ [Role Elevated] Existing user "${normalizedEmail}" elevated to administrative privileges.`);
      return true;
    }

    // 4. Create new admin account (User pre-save hook handles bcrypt hashing)
    const newAdmin = await User.create({
      name: ADMIN_NAME.trim(),
      email: normalizedEmail,
      password: ADMIN_PASSWORD,
      role: 'admin',
      isActive: true,
    });

    console.log('✓ [Admin Created] Initial administrator account created successfully.');
    console.log(`  Name: ${newAdmin.name}`);
    console.log(`  Email: ${newAdmin.email}`);
    console.log(`  Role: ${newAdmin.role}`);
    console.log('  Password was securely hashed with bcrypt prior to storage.\n');
    return true;
  } catch (error) {
    console.error('✗ [Bootstrap Error]', error.message);
    process.exitCode = 1;
    return false;
  } finally {
    if (shouldCloseConnection && mongoose.connection.readyState !== 0) {
      await mongoose.connection.close();
      console.log('[Cleanup] Database connection closed.');
    }
  }
}

// Only execute when run directly via CLI (e.g., node src/utils/seedAdmin.js)
if (process.argv[1] && import.meta.url === url.pathToFileURL(process.argv[1]).href) {
  seedAdmin(true);
}
