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
              <li><strong>Contact Information:</strong> Email address and verified mobile phone number for arena check-in and membership notifications.</li>
              <li><strong>Authentication Credentials:</strong> Password (cryptographically secured and hashed via bcrypt before database storage).</li>
              <li><strong>Membership & Order Records:</strong> Plan selections, order timestamps, transaction status, and start/expiry dates.</li>
            </ul>
          </section>

          {/* Section 2 */}
          <section className="p-space-lg rounded-xl bg-surface-container-low border border-surface-container-high/60">
            <h2 className="font-heading text-xl uppercase font-bold text-on-surface mb-3 flex items-center gap-2">
              <Lock className="w-5 h-5 text-primary-container" />
              2. Payment Processing Through Razorpay
            </h2>
            <p className="mb-3">
              We prioritize financial security. All payment card, UPI, and net banking transactions are processed through <strong>Razorpay Standard Checkout</strong>.
            </p>
            <ul className="list-disc list-inside space-y-1.5 ml-2">
              <li>Knockout Training <strong>never</strong> stores, accesses, or processes raw credit/debit card numbers, CVVs, or bank account PINs on our servers.</li>
              <li>Our backend only receives cryptographic gateway order tokens, transaction reference IDs (`pay_...`), and payment verification signatures.</li>
              <li>Transactions are transmitted via TLS 1.3 encryption directly between your client browser and Razorpay's PCI-DSS Level 1 certified infrastructure.</li>
            </ul>
          </section>

          {/* Section 3 */}
          <section className="p-space-lg rounded-xl bg-surface-container-low border border-surface-container-high/60">
            <h2 className="font-heading text-xl uppercase font-bold text-on-surface mb-3 flex items-center gap-2">
              <Eye className="w-5 h-5 text-primary-container" />
              3. How We Use Your Information
            </h2>
            <p className="mb-3">Your data is utilized strictly for athletic facility operations:</p>
            <ul className="list-disc list-inside space-y-1.5 ml-2">
              <li>Authenticating your session via secure, HTTP-only JWT cookies.</li>
              <li>Managing membership lifecycles and validating entry at gym facilities.</li>
              <li>Sending automated order receipts, renewal reminders, and safety updates.</li>
              <li>Preventing unauthorized account access, fraudulent order creation, and abuse.</li>
            </ul>
          </section>

          {/* Section 4 */}
          <section className="p-space-lg rounded-xl bg-surface-container-low border border-surface-container-high/60">
            <h2 className="font-heading text-xl uppercase font-bold text-on-surface mb-3 flex items-center gap-2">
              <Database className="w-5 h-5 text-primary-container" />
              4. Data Retention & Security
            </h2>
            <p>
              Your personal information is retained in MongoDB Atlas with automated encryption at rest and in transit. We maintain membership and financial order logs as required for accounting, tax, and athletic liability compliance. We do not sell, rent, or trade your personal information to third-party marketing entities.
            </p>
          </section>

          {/* Section 5 */}
          <section className="p-space-lg rounded-xl bg-surface-container-low border border-surface-container-high/60">
            <h2 className="font-heading text-xl uppercase font-bold text-on-surface mb-3 flex items-center gap-2">
              <Mail className="w-5 h-5 text-primary-container" />
              5. User Rights & Contact
            </h2>
            <p className="mb-3">
              You retain the right to inspect your account details, request profile corrections, or request account deactivation through your Athlete Dashboard.
            </p>
            <p>
              For privacy-related inquiries, contact our conditioning compliance team at{' '}
              <span className="text-primary-container font-semibold">privacy@knockouttraining.com</span>{' '}
              or speak directly with facility administration.
            </p>
          </section>
        </div>
      </div>
    </div>
  );
}
