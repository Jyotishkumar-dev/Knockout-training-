import React from 'react';
import { ShieldCheck, Lock, Eye, FileText, Database, Mail } from 'lucide-react';

export default function PrivacyPolicyPage() {
  return (
    <div className="w-full flex-1 py-space-2xl md:py-space-3xl relative z-10">
      <div className="w-full max-w-[1000px] mx-auto px-margin-mobile md:px-margin">
        {/* Header */}
        <div className="mb-space-2xl border-b border-surface-container-high pb-space-lg">
          <div className="flex items-center gap-2 mb-2">
            <span className="w-2 h-2 rounded-full bg-primary-container" />
            <span className="font-heading text-xs uppercase tracking-widest text-primary-container font-bold">
              Legal & Transparency
            </span>
          </div>
          <h1 className="font-heading text-3xl sm:text-4xl md:text-5xl uppercase font-bold text-on-surface tracking-tight">
            Privacy Policy
          </h1>
          <p className="font-sans text-xs text-on-surface-variant mt-2">
            Last Updated: November 2026 &bull; Initial Policy Draft
          </p>
          <div className="mt-4 p-3 bg-surface-container rounded-lg border border-primary-container/30 text-xs font-sans text-on-surface-variant">
            <strong className="text-primary-container">Note:</strong> This document represents the operational privacy framework for Knockout Training. Certain compliance policies may be subject to final owner confirmation prior to commercial launch.
          </div>
        </div>

        {/* Content Sections */}
        <div className="flex flex-col gap-space-xl font-sans text-sm text-on-surface-variant leading-relaxed">
          {/* Section 1 */}
          <section className="p-space-lg rounded-xl bg-surface-container-low border border-surface-container-high/60">
            <h2 className="font-heading text-xl uppercase font-bold text-on-surface mb-3 flex items-center gap-2">
              <FileText className="w-5 h-5 text-primary-container" />
              1. Information We Collect
            </h2>
            <p className="mb-3">
              When you register for an athlete account or purchase a training membership with Knockout Training, we collect relevant information necessary to maintain your account and provide arena facility access:
            </p>
            <ul className="list-disc list-inside space-y-1.5 ml-2">
              <li><strong>Personal Identity:</strong> Your full name and chosen profile display name.</li>
              <li><strong>Contact Information:</strong> Email address and phone number for gym check-in and membership updates.</li>
              <li><strong>Account Password:</strong> Stored securely using industry-standard one-way encryption before database storage.</li>
              <li><strong>Membership &amp; Order Records:</strong> Plan selections, order timestamps, payment status, and start/expiry dates.</li>
            </ul>
          </section>

          {/* Section 2 */}
          <section className="p-space-lg rounded-xl bg-surface-container-low border border-surface-container-high/60">
            <h2 className="font-heading text-xl uppercase font-bold text-on-surface mb-3 flex items-center gap-2">
              <Lock className="w-5 h-5 text-primary-container" />
              2. Payment Processing Through Razorpay
            </h2>
            <p className="mb-3">
              We prioritize payment security. All card, UPI, and net banking transactions are processed through <strong>Razorpay Checkout</strong>.
            </p>
            <ul className="list-disc list-inside space-y-1.5 ml-2">
              <li>Knockout Training <strong>never</strong> stores, accesses, or processes raw credit/debit card numbers, CVVs, or bank PINs on our servers.</li>
              <li>We only store payment order tokens, transaction reference IDs, and payment confirmation status.</li>
              <li>Transactions are encrypted directly between your browser and Razorpay&apos;s PCI-DSS Level 1 certified checkout infrastructure.</li>
            </ul>
          </section>

          {/* Section 3 */}
          <section className="p-space-lg rounded-xl bg-surface-container-low border border-surface-container-high/60">
            <h2 className="font-heading text-xl uppercase font-bold text-on-surface mb-3 flex items-center gap-2">
              <Eye className="w-5 h-5 text-primary-container" />
              3. How We Use Your Information
            </h2>
            <p className="mb-3">Your information is used strictly to operate your gym membership:</p>
            <ul className="list-disc list-inside space-y-1.5 ml-2">
              <li>Keeping your account signed in securely with protected session cookies.</li>
              <li>Managing active memberships and verifying access at the front desk.</li>
              <li>Sending order confirmations, renewal reminders, and gym updates.</li>
              <li>Preventing unauthorized account access and payment fraud.</li>
            </ul>
          </section>

          {/* Section 4 */}
          <section className="p-space-lg rounded-xl bg-surface-container-low border border-surface-container-high/60">
            <h2 className="font-heading text-xl uppercase font-bold text-on-surface mb-3 flex items-center gap-2">
              <Database className="w-5 h-5 text-primary-container" />
              4. Data Retention &amp; Security
            </h2>
            <p>
              Your account details are stored in a secured cloud database with encryption at rest and in transit. We retain membership and order records as needed for accounting, tax, and gym operations. We never sell, rent, or trade your personal information to third-party marketers.
            </p>
          </section>

          {/* Section 5 */}
          <section className="p-space-lg rounded-xl bg-surface-container-low border border-surface-container-high/60">
            <h2 className="font-heading text-xl uppercase font-bold text-on-surface mb-3 flex items-center gap-2">
              <Mail className="w-5 h-5 text-primary-container" />
              5. User Rights &amp; Contact
            </h2>
            <p className="mb-3">
              You can view your account details and update your profile anytime from your Member Dashboard, or request account changes through gym staff.
            </p>
            <p>
              For privacy-related questions, email our support team at{' '}
              <span className="text-primary-container font-semibold">privacy@knockouttraining.com</span>{' '}
              or speak directly with front desk management.
            </p>
          </section>
        </div>
      </div>
    </div>
  );
}
