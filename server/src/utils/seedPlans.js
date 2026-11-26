import mongoose from 'mongoose';
import dotenv from 'dotenv';
import connectDB from '../config/db.js';
import Plan from '../models/Plan.js';

dotenv.config();

export const defaultPlans = [
  {
    name: 'Monthly',
    slug: 'monthly',
    description: 'Flexible 1-month protocol with full arena floor and locker facility access.',
    price: 999,
    durationMonths: 1,
    currency: 'INR',
    features: [
      'Full Gym & Arena Floor Access',
      'Locker & Shower Facility Access',
      'Access during regular operating hours',
      'Biometric entry tag setup',
      'Standard weight & cardio room access',
    ],
    isActive: true,
  },
  {
    name: 'Half-Yearly',
    slug: 'half-yearly',
    description: 'Our most popular 6-month athletic commitment with recovery lounge and personal coaching perks.',
    price: 4999,
    durationMonths: 6,
    currency: 'INR',
    features: [
      'All Monthly Plan privileges',
      '1 Complimentary 1-on-1 PT Assessment',
      'Sauna & Cryo Plunge Recovery Lounge',
      'Priority access to heavy bag ring lines',
      'Complimentary biometric fitness tracking',
      'Free Knockout Athletic Gym Bag',
    ],
    isActive: true,
  },
  {
    name: 'Yearly',
    slug: 'yearly',
    description: 'Maximum value 12-month all-access pass with unlimited contrast recovery and nutrition guidance.',
    price: 8999,
    durationMonths: 12,
    currency: 'INR',
    features: [
      'Complete All-Access VIP Facility Pass',
      'Unlimited Contrast Sauna & Cryo Recovery',
      '4 Complimentary 1-on-1 PT Sessions',
      'Nutrition & Metabolic Consultation',
      '1 Month Membership Freeze Allowance',
      'Official Knockout Fighter Welcome Kit',
    ],
    isActive: true,
  },
];

/**
 * Seed default membership plans into the database idempotently.
 * Preserves any existing plans and custom modifications without overwriting.
 */
export const seedPlans = async () => {
  let createdCount = 0;
  let skippedCount = 0;

  for (const planData of defaultPlans) {
    const existingPlan = await Plan.findOne({ slug: planData.slug });

    if (existingPlan) {
      console.log(`[Seed Plans] Plan "${planData.name}" (${planData.slug}) already exists. Preserving existing record.`);
      skippedCount++;
    } else {
      await Plan.create(planData);
      console.log(`[Seed Plans] Successfully created plan "${planData.name}" (₹${planData.price}, ${planData.durationMonths} mo).`);
      createdCount++;
    }
  }

  console.log(`[Seed Plans] Complete. Created: ${createdCount}, Preserved: ${skippedCount}`);
  return { createdCount, skippedCount };
};

// If run directly from command line
if (process.argv[1]?.endsWith('seedPlans.js')) {
  (async () => {
    try {
      await connectDB();
      await seedPlans();
      await mongoose.connection.close();
      console.log('[Seed Plans] Database connection closed.');
      process.exit(0);
    } catch (err) {
      console.error(`[Seed Plans Error] Failed: ${err.message}`);
      process.exit(1);
    }
  })();
}
