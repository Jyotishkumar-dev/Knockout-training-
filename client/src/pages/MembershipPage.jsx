import React from 'react';
import { Check, ShieldCheck, Zap, Flame, Award } from 'lucide-react';
import Button from '../components/Button';

const plansData = [
  {
    id: 'monthly',
    name: 'MONTHLY',
    subtitle: '1 Month Commitment',
    badge: 'Flexible Protocol',
    price: 999,
    duration: '1 Month',
    popular: false,
    features: [
      'Full Gym & Arena Floor Access',
      'Locker & Shower Facility Access',
      'Access during regular operating hours',
      'Biometric entry tag setup',
      'Standard weight & cardio room access',
    ],
  },
  {
    id: 'half-yearly',
    name: 'HALF-YEARLY',
    subtitle: '6 Months Commitment',
    badge: 'Most Popular',
    price: 4999,
    duration: '6 Months',
    popular: true,
    features: [
      'All Monthly Plan privileges',
      '1 Complimentary 1-on-1 PT Assessment',
      'Sauna & Cryo Plunge Recovery Lounge',
      'Priority access to heavy bag ring lines',
      'Complimentary biometric fitness tracking',
      'Free Knockout Athletic Gym Bag',
    ],
  },
  {
    id: 'yearly',
    name: 'YEARLY',
    subtitle: '12 Months Commitment',
    badge: 'Maximum Value',
    price: 8999,
    duration: '12 Months',
    popular: false,
    features: [
      'Complete All-Access VIP Facility Pass',
      'Unlimited Contrast Sauna & Cryo Recovery',
      '4 Complimentary 1-on-1 PT Sessions',
      'Nutrition & Metabolic Consultation',
      '1 Month Membership Freeze Allowance',
      'Official Knockout Fighter Welcome Kit',
    ],
  },
];

export default function MembershipPage() {
  return (
    <div className="w-full flex flex-col">
      {/* Header Banner */}
      <section className="relative w-full max-w-[1440px] mx-auto px-margin-mobile md:px-margin pt-space-xl pb-space-2xl text-center flex flex-col items-center">
        <div className="inline-flex items-center gap-space-xs px-space-sm py-1 rounded bg-surface-container-high mb-space-md border border-surface-container-highest">
          <span className="w-2 h-2 rounded-full bg-primary-container animate-pulse"></span>
          <span className="font-heading text-xs uppercase tracking-widest text-on-surface-variant">
            2024 ATHLETIC ADMISSIONS OPEN
          </span>
        </div>

        <h1 className="font-heading text-4xl sm:text-6xl md:text-7xl uppercase tracking-tight text-on-surface max-w-4xl font-bold">
          INVEST IN YOUR <span className="text-primary-container">STRENGTH.</span>
        </h1>
        <p className="font-sans text-base sm:text-lg text-on-surface-variant max-w-2xl mt-space-sm">
          Transparent, flexible memberships. No hidden lock-ins. Pure athletic commitment.
        </p>

        {/* Key Metrics Strip */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-gutter w-full max-w-4xl mt-space-2xl p-space-md bg-surface-container rounded-lg border border-surface-container-high">
          <div className="flex flex-col items-center justify-center p-space-sm text-center">
            <span className="font-heading text-2xl md:text-3xl font-bold text-on-surface">
              22,000<span className="text-primary-container text-base ml-1">SQ FT</span>
            </span>
            <span className="font-heading text-[11px] uppercase text-on-surface-variant tracking-wider mt-1">
              Arena Floor
            </span>
          </div>

          <div className="flex flex-col items-center justify-center p-space-sm text-center">
            <span className="font-heading text-2xl md:text-3xl font-bold text-on-surface">
              1 : 4
            </span>
            <span className="font-heading text-[11px] uppercase text-on-surface-variant tracking-wider mt-1">
              Coach-to-Athlete
            </span>
          </div>

          <div className="flex flex-col items-center justify-center p-space-sm text-center">
            <span className="font-heading text-2xl md:text-3xl font-bold text-on-surface">
              3&deg;C / 90&deg;C
            </span>
            <span className="font-heading text-[11px] uppercase text-on-surface-variant tracking-wider mt-1">
              Contrast Therapy
            </span>
          </div>

          <div className="flex flex-col items-center justify-center p-space-sm text-center">
            <span className="font-heading text-2xl md:text-3xl font-bold text-primary-container">
              0%
            </span>
            <span className="font-heading text-[11px] uppercase text-on-surface-variant tracking-wider mt-1">
              Hidden Fees
            </span>
          </div>
        </div>
      </section>

      {/* Pricing Matrix Cards */}
      <section className="w-full max-w-[1440px] mx-auto px-margin-mobile md:px-margin pb-space-3xl">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-gutter items-stretch">
          {plansData.map((plan) => (
            <div
              key={plan.id}
              className={`flex flex-col justify-between rounded-xl p-space-xl relative transition-all duration-300 ${
                plan.popular
                  ? 'bg-surface-container border-2 border-primary-container shadow-[0_0_35px_rgba(227,27,35,0.3)] scale-[1.02] z-10'
                  : 'bg-surface-container-low border border-surface-container-high hover:bg-surface-container'
              }`}
            >
              {plan.popular && (
                <div className="absolute -top-3.5 right-6 bg-primary-container text-on-primary-container font-heading text-xs uppercase tracking-wider px-3.5 py-1 rounded font-bold shadow-md">
                  Most Popular
                </div>
              )}

              <div>
                <div className="flex items-center justify-between pb-space-sm mb-space-md border-b border-surface-container-high/60">
                  <span className="font-heading text-xs uppercase tracking-widest text-on-surface-variant">
                    {plan.badge}
                  </span>
                  <span className="font-heading text-xs uppercase px-2 py-0.5 rounded bg-surface-container-high text-on-surface-variant">
                    {plan.duration}
                  </span>
                </div>

                <h2 className="font-heading text-3xl uppercase font-bold text-on-surface">
                  {plan.name}
                </h2>
                <p className="font-sans text-xs text-on-surface-variant mt-1">
                  {plan.subtitle}
                </p>

                <div className="my-space-lg flex items-baseline gap-1">
                  <span className="font-heading text-2xl text-on-surface font-semibold">
                    ₹
                  </span>
                  <span className="font-heading text-5xl font-bold text-on-surface tracking-tight">
                    {plan.price.toLocaleString('en-IN')}
                  </span>
                  <span className="font-sans text-xs text-on-surface-variant ml-2">
                    / {plan.id === 'yearly' ? 'year' : plan.id === 'half-yearly' ? '6 mos' : 'month'}
                  </span>
                </div>

                <div className="space-y-3 pt-space-sm">
                  <span className="font-heading text-xs uppercase tracking-wider text-on-surface block">
                    What's Included:
                  </span>
                  {plan.features.map((feature, idx) => (
                    <div
                      key={idx}
                      className="flex items-start gap-2.5 text-xs text-on-surface-variant font-sans"
                    >
                      <Check className="w-4 h-4 text-primary-container shrink-0 mt-0.5" />
                      <span>{feature}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="mt-8 pt-6 border-t border-surface-container-high/60">
                <Button
                  to="/register"
                  variant={plan.popular ? 'primary' : 'secondary'}
                  size="lg"
                  className="w-full flex items-center justify-center gap-2"
                >
                  <span>Select {plan.name}</span>
                </Button>
                <p className="text-[10px] text-center text-on-surface-variant mt-2 font-sans">
                  Razorpay Secure Checkout &bull; Instant Activation
                </p>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
