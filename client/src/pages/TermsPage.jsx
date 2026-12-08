import React from 'react';
import { Shield, AlertTriangle, CreditCard, RefreshCw, Dumbbell, Clock } from 'lucide-react';

export default function TermsPage() {
  return (
    <div className="w-full flex-1 py-space-2xl md:py-space-3xl relative z-10">
      <div className="w-full max-w-[1000px] mx-auto px-margin-mobile md:px-margin">
        {/* Header */}
        <div className="mb-space-2xl border-b border-surface-container-high pb-space-lg">
          <div className="flex items-center gap-2 mb-2">
            <span className="w-2 h-2 rounded-full bg-primary-container" />
            <span className="font-heading text-xs uppercase tracking-widest text-primary-container font-bold">
              Athletic Membership Agreement
            </span>
          </div>
          <h1 className="font-heading text-3xl sm:text-4xl md:text-5xl uppercase font-bold text-on-surface tracking-tight">
            Terms of Athletic Service
          </h1>
          <p className="font-sans text-xs text-on-surface-variant mt-2">
            Effective Date: November 2026 &bull; Initial Operating Framework
          </p>
          <div className="mt-4 p-3 bg-surface-container rounded-lg border border-primary-container/30 text-xs font-sans text-on-surface-variant">
            <strong className="text-primary-container">Owner Review Placeholder:</strong> The refund and cancellation policies outlined herein represent standard operational terms and require business owner review before commercial finalization.
          </div>
        </div>

        {/* Content Sections */}
        <div className="flex flex-col gap-space-xl font-sans text-sm text-on-surface-variant leading-relaxed">
          {/* Section 1 */}
          <section className="p-space-lg rounded-xl bg-surface-container-low border border-surface-container-high/60">
            <h2 className="font-heading text-xl uppercase font-bold text-on-surface mb-3 flex items-center gap-2">
              <Shield className="w-5 h-5 text-primary-container" />
              1. Membership Registration & Eligibility
            </h2>
            <p className="mb-2">
              By registering an account with Knockout Training, you certify that you are at least 18 years of age (or have parental/guardian written consent) and are physically fit to engage in high-intensity combat sports and athletic strength conditioning.
            </p>
            <p>
              Each membership is personal, individual, and non-transferable. You are responsible for safeguarding your login credentials and preventing unauthorized entry using your account reference.
            </p>
          </section>

          {/* Section 2 */}
          <section className="p-space-lg rounded-xl bg-surface-container-low border border-surface-container-high/60">
            <h2 className="font-heading text-xl uppercase font-bold text-on-surface mb-3 flex items-center gap-2">
              <CreditCard className="w-5 h-5 text-primary-container" />
              2. Membership Plans, Pricing & Payment
            </h2>
            <p className="mb-2">
              Knockout Training offers structured membership tiers (Monthly, Half-Yearly, and Yearly). All membership fees are displayed in Indian Rupees (INR) and are authoritative as configured in our database.
            </p>
            <ul className="list-disc list-inside space-y-1.5 ml-2">
              <li>Fees are payable in full upfront prior to facility access.</li>
              <li>Transactions are processed securely via Razorpay Standard Checkout.</li>
              <li>Knockout Training reserves the right to revise pricing for future terms; price changes do not impact active, already-paid memberships retroactively.</li>
            </ul>
          </section>

          {/* Section 3 */}
          <section className="p-space-lg rounded-xl bg-surface-container-low border border-surface-container-high/60">
            <h2 className="font-heading text-xl uppercase font-bold text-on-surface mb-3 flex items-center gap-2">
              <Clock className="w-5 h-5 text-primary-container" />
              3. Membership Duration & Calendar-Month Activation
            </h2>
            <p className="mb-2">
              Memberships activate immediately upon verified receipt of payment from the payment gateway. Durations are calculated using exact calendar-month additions (e.g., a 1-month plan purchased on January 31 expires on February 28/29).
            </p>
            <p>
              Expired memberships automatically deactivate facility privileges until a renewal order is completed and verified.
            </p>
          </section>

          {/* Section 4 */}
          <section className="p-space-lg rounded-xl bg-surface-container-low border border-surface-container-high/60">
            <h2 className="font-heading text-xl uppercase font-bold text-on-surface mb-3 flex items-center gap-2">
              <RefreshCw className="w-5 h-5 text-primary-container" />
              4. Renewal & Cancellation Policies
            </h2>
            <div className="p-3 bg-surface-container rounded border border-surface-container-highest mb-3 text-xs">
              <span className="font-semibold text-primary-container uppercase font-heading mr-1">Owner Action Item:</span>
              Confirm final cancellation notice periods and medical freeze provisions.
            </div>
            <ul className="list-disc list-inside space-y-1.5 ml-2">
              <li><strong>Renewals:</strong> Members may purchase renewals at any time. If you already have an active plan, the new term starts automatically after your current expiry date without overlap.</li>
              <li><strong>7-Day Refund Guarantee:</strong> First-time members are covered by our 7-Day Full Guarantee for a 100% refund within 7 days of joining. After the 7-day period, payments are generally non-refundable once facility access has been used, except for documented medical reasons reviewed by management.</li>
            </ul>
          </section>

          {/* Section 5 */}
          <section className="p-space-lg rounded-xl bg-surface-container-low border border-surface-container-high/60">
            <h2 className="font-heading text-xl uppercase font-bold text-on-surface mb-3 flex items-center gap-2">
              <Dumbbell className="w-5 h-5 text-primary-container" />
              5. Arena Facility Usage & Physical Risk Acknowledgment
            </h2>
            <p className="mb-2">
              Combat sports, heavy resistance lifting, and intense cardiovascular conditioning carry inherent physical risks. By entering Knockout Training facilities or participating in guided programs, you assume full responsibility for your physical safety and agree to follow all instructor safety commands.
            </p>
            <p>
              Failure to adhere to facility safety guidelines or trainer instructions may result in immediate suspension of facility access without refund.
            </p>
          </section>
        </div>
      </div>
    </div>
  );
}
