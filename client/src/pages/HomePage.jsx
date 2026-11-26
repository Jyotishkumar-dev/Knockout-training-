import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  ShieldCheck,
  Dumbbell,
  Flame,
  Award,
  Zap,
  Check,
} from 'lucide-react';
import Button from '../components/Button';

export default function HomePage() {
  const [memberCount, setMemberCount] = useState(13800);

  // Micro-interaction animated member count
  useEffect(() => {
    const target = 15000;
    const step = Math.ceil((target - memberCount) / 30);
    const timer = setInterval(() => {
      setMemberCount((prev) => {
        if (prev + step >= target) {
          clearInterval(timer);
          return target;
        }
        return prev + step;
      });
    }, 40);
    return () => clearInterval(timer);
  }, []);

  return (
    <div className="w-full flex flex-col">
      {/* HERO SECTION */}
      <section className="relative w-full overflow-hidden bg-surface-container-lowest -mt-20 pt-36 pb-space-3xl flex flex-col justify-between min-h-[92vh]">
        {/* Atmospheric ambient lighting & gradient overlays */}
        <div className="absolute inset-0 bg-gradient-to-t from-background via-background/70 to-surface-container-lowest/80 pointer-events-none z-0"></div>
        <div className="absolute -top-40 -right-40 w-96 h-96 bg-primary-container/20 rounded-full blur-[140px] pointer-events-none"></div>
        <div className="absolute top-1/2 -left-32 w-80 h-80 bg-primary-container/10 rounded-full blur-[120px] pointer-events-none"></div>

        <div className="relative w-full max-w-[1440px] mx-auto px-margin-mobile md:px-margin z-10 my-auto py-space-xl">
          <div className="max-w-4xl flex flex-col gap-space-md">
            {/* Live Status Pill */}
            <div className="inline-flex items-center gap-space-xs bg-surface-container-high/90 backdrop-blur-md px-space-md py-1.5 rounded-full w-fit border border-surface-container-highest">
              <span className="w-2.5 h-2.5 rounded-full bg-primary-container animate-pulse"></span>
              <span className="font-heading text-xs uppercase tracking-widest text-on-surface">
                ARENA CAMP ACTIVE &bull; ADMISSIONS OPEN
              </span>
            </div>

            {/* Main Headline */}
            <h1 className="font-heading text-5xl sm:text-6xl md:text-7xl lg:text-8xl uppercase tracking-tight text-on-surface leading-[0.92] font-bold">
              BUILT THROUGH <br />
              <span className="text-primary-container relative inline-block">
                DISCIPLINE.
                <span className="absolute -bottom-2 left-0 w-full h-[6px] bg-primary-container opacity-80"></span>
              </span>
            </h1>

            {/* Subheading */}
            <p className="font-sans text-base sm:text-lg md:text-xl text-tertiary-fixed max-w-2xl mt-space-xs leading-relaxed">
              Push beyond your limits. Build raw explosive strength. Refine
              uncompromising combat discipline and become unstoppable under
              elite championship guidance.
            </p>

            {/* Hero CTAs */}
            <div className="flex flex-wrap items-center gap-space-md mt-space-lg">
              <Button to="/membership" variant="primary" size="lg">
                Join Now
              </Button>
              <Button
                to="/programs"
                variant="secondary"
                size="lg"
                className="group flex items-center gap-2"
              >
                <span>Explore Programs</span>
                <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
              </Button>
            </div>
          </div>
        </div>

        {/* Live Counter Metrics Bar */}
        <div className="relative w-full max-w-[1440px] mx-auto px-margin-mobile md:px-margin z-10 pt-space-xl">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-gutter bg-surface-container-low/95 backdrop-blur-xl p-space-lg rounded-xl shadow-2xl border border-surface-container-high/40">
            <div className="flex flex-col gap-1">
              <div className="flex items-baseline gap-1">
                <span className="font-heading text-3xl md:text-4xl font-bold text-on-surface">
                  {memberCount.toLocaleString()}
                </span>
                <span className="font-heading text-2xl text-primary-container font-bold">
                  +
                </span>
              </div>
              <span className="font-heading text-xs uppercase tracking-widest text-on-surface-variant">
                Active Fighters &amp; Athletes
              </span>
            </div>

            <div className="flex flex-col gap-1">
              <div className="flex items-baseline gap-1">
                <span className="font-heading text-3xl md:text-4xl font-bold text-on-surface">
                  45
                </span>
                <span className="font-heading text-2xl text-primary-container font-bold">
                  +
                </span>
              </div>
              <span className="font-heading text-xs uppercase tracking-widest text-on-surface-variant">
                Master Combat Trainers
              </span>
            </div>

            <div className="flex flex-col gap-1">
              <div className="flex items-baseline gap-1">
                <span className="font-heading text-3xl md:text-4xl font-bold text-on-surface">
                  99.4
                </span>
                <span className="font-heading text-2xl text-primary-container font-bold">
                  %
                </span>
              </div>
              <span className="font-heading text-xs uppercase tracking-widest text-on-surface-variant">
                Target Milestone Rate
              </span>
            </div>

            <div className="flex flex-col gap-1">
              <div className="flex items-baseline gap-1">
                <span className="font-heading text-3xl md:text-4xl font-bold text-on-surface">
                  24/7
                </span>
                <span className="font-heading text-xs text-primary-container font-semibold uppercase ml-1">
                  Unlimited
                </span>
              </div>
              <span className="font-heading text-xs uppercase tracking-widest text-on-surface-variant">
                Biometric Facility Access
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* CORE HIGHLIGHTS SECTION */}
      <section className="w-full bg-background py-space-3xl relative">
        <div className="w-full max-w-[1440px] mx-auto px-margin-mobile md:px-margin">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-space-2xl border-b border-surface-container-high pb-8">
            <div>
              <div className="flex items-center gap-2 text-primary-container font-heading text-xs uppercase tracking-widest mb-2">
                <Flame className="w-4 h-4" />
                <span>Engineered For Dominance</span>
              </div>
              <h2 className="font-heading text-3xl sm:text-4xl md:text-5xl font-bold uppercase text-on-surface tracking-tight">
                WHY ATHLETES CHOOSE <span className="text-primary-container">KNOCKOUT</span>
              </h2>
            </div>
            <p className="font-sans text-sm text-on-surface-variant max-w-md">
              From championship rings to state-of-the-art contrast recovery suites, our entire facility is tuned for serious results.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-gutter">
            {/* Feature 1 */}
            <div className="bg-surface-container-low p-space-xl rounded-xl border border-surface-container-high hover:border-primary-container/40 transition-colors flex flex-col justify-between">
              <div>
                <div className="w-12 h-12 rounded bg-surface-container flex items-center justify-center text-primary-container mb-space-md">
                  <Dumbbell className="w-6 h-6" />
                </div>
                <h3 className="font-heading text-2xl uppercase font-semibold text-on-surface mb-2">
                  World-Class Rigs &amp; Iron
                </h3>
                <p className="font-sans text-sm text-on-surface-variant leading-relaxed">
                  Eleiko calibrated competition plates, custom power cages, and professional heavy bag lines engineered for impact.
                </p>
              </div>
              <div className="mt-6 pt-4 border-t border-surface-container-high/60 flex items-center text-xs font-heading uppercase tracking-wider text-primary">
                <span>Olympic Grade Equipment</span>
              </div>
            </div>

            {/* Feature 2 */}
            <div className="bg-surface-container-low p-space-xl rounded-xl border border-surface-container-high hover:border-primary-container/40 transition-colors flex flex-col justify-between">
              <div>
                <div className="w-12 h-12 rounded bg-surface-container flex items-center justify-center text-primary-container mb-space-md">
                  <Award className="w-6 h-6" />
                </div>
                <h3 className="font-heading text-2xl uppercase font-semibold text-on-surface mb-2">
                  Championship Coaching
                </h3>
                <p className="font-sans text-sm text-on-surface-variant leading-relaxed">
                  Certified combat trainers and kinetic sports scientists dedicated to dialing in your technique and preventing injury.
                </p>
              </div>
              <div className="mt-6 pt-4 border-t border-surface-container-high/60 flex items-center text-xs font-heading uppercase tracking-wider text-primary">
                <span>1 : 4 Coaching Ratio</span>
              </div>
            </div>

            {/* Feature 3 */}
            <div className="bg-surface-container-low p-space-xl rounded-xl border border-surface-container-high hover:border-primary-container/40 transition-colors flex flex-col justify-between">
              <div>
                <div className="w-12 h-12 rounded bg-surface-container flex items-center justify-center text-primary-container mb-space-md">
                  <Zap className="w-6 h-6" />
                </div>
                <h3 className="font-heading text-2xl uppercase font-semibold text-on-surface mb-2">
                  Cryo &amp; Infrared Recovery
                </h3>
                <p className="font-sans text-sm text-on-surface-variant leading-relaxed">
                  Sub-zero ice tubs and 90°C dry saunas designed to optimize nervous system recovery and accelerate muscular regeneration.
                </p>
              </div>
              <div className="mt-6 pt-4 border-t border-surface-container-high/60 flex items-center text-xs font-heading uppercase tracking-wider text-primary">
                <span>Contrast Therapy Included</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* MEMBERSHIP PLANS PREVIEW CTA */}
      <section className="w-full bg-surface-container-lowest py-space-3xl relative">
        <div className="w-full max-w-[1440px] mx-auto px-margin-mobile md:px-margin text-center">
          <div className="max-w-2xl mx-auto mb-space-2xl">
            <span className="font-heading text-xs uppercase tracking-widest text-primary-container font-semibold">
              TRANSPARENT MEMBERSHIPS
            </span>
            <h2 className="font-heading text-3xl sm:text-4xl md:text-5xl font-bold uppercase text-on-surface mt-2">
              JOIN THE <span className="text-primary-container">CAMP TODAY</span>
            </h2>
            <p className="font-sans text-sm text-on-surface-variant mt-3">
              Monthly, Half-Yearly, and Yearly membership tiers with full arena access and no hidden charges.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-gutter text-left max-w-5xl mx-auto">
            {/* Monthly */}
            <div className="bg-surface-container-low p-space-lg rounded-xl border border-surface-container-high flex flex-col justify-between">
              <div>
                <div className="flex justify-between items-center mb-2">
                  <span className="font-heading text-xs uppercase tracking-wider text-on-surface-variant">
                    Monthly Plan
                  </span>
                  <span className="text-xs px-2 py-0.5 rounded bg-surface-container text-on-surface-variant">
                    1 Month
                  </span>
                </div>
                <div className="flex items-baseline gap-1 my-3">
                  <span className="font-heading text-xl text-on-surface">₹</span>
                  <span className="font-heading text-4xl font-bold text-on-surface">999</span>
                  <span className="text-xs text-on-surface-variant ml-1">/ month</span>
                </div>
                <ul className="space-y-2 text-xs text-on-surface-variant mt-4">
                  <li className="flex items-center gap-2">
                    <Check className="w-4 h-4 text-primary-container" />
                    <span>Full Gym &amp; Arena Floor Access</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <Check className="w-4 h-4 text-primary-container" />
                    <span>Locker &amp; Shower Access</span>
                  </li>
                </ul>
              </div>
              <Button to="/membership" variant="secondary" size="md" className="mt-6 w-full">
                Choose Monthly
              </Button>
            </div>

            {/* Half-Yearly */}
            <div className="bg-surface-container p-space-lg rounded-xl border-2 border-primary-container flex flex-col justify-between relative shadow-[0_0_30px_rgba(227,27,35,0.25)]">
              <div className="absolute -top-3 right-6 bg-primary-container text-on-primary-container font-heading text-[10px] uppercase tracking-wider px-3 py-1 rounded font-bold">
                Most Popular
              </div>
              <div>
                <div className="flex justify-between items-center mb-2">
                  <span className="font-heading text-xs uppercase tracking-wider text-primary">
                    Half-Yearly Plan
                  </span>
                  <span className="text-xs px-2 py-0.5 rounded bg-primary-container/20 text-primary-fixed">
                    6 Months
                  </span>
                </div>
                <div className="flex items-baseline gap-1 my-3">
                  <span className="font-heading text-xl text-on-surface">₹</span>
                  <span className="font-heading text-4xl font-bold text-on-surface">4,999</span>
                  <span className="text-xs text-on-surface-variant ml-1">/ 6 mos</span>
                </div>
                <ul className="space-y-2 text-xs text-on-surface-variant mt-4">
                  <li className="flex items-center gap-2">
                    <Check className="w-4 h-4 text-primary-container" />
                    <span>All Monthly Features</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <Check className="w-4 h-4 text-primary-container" />
                    <span>1 Complimentary 1-on-1 PT Session</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <Check className="w-4 h-4 text-primary-container" />
                    <span>Sauna &amp; Recovery Lounge</span>
                  </li>
                </ul>
              </div>
              <Button to="/membership" variant="primary" size="md" className="mt-6 w-full">
                Choose Half-Yearly
              </Button>
            </div>

            {/* Yearly */}
            <div className="bg-surface-container-low p-space-lg rounded-xl border border-surface-container-high flex flex-col justify-between">
              <div>
                <div className="flex justify-between items-center mb-2">
                  <span className="font-heading text-xs uppercase tracking-wider text-on-surface-variant">
                    Yearly Plan
                  </span>
                  <span className="text-xs px-2 py-0.5 rounded bg-surface-container text-on-surface-variant">
                    12 Months
                  </span>
                </div>
                <div className="flex items-baseline gap-1 my-3">
                  <span className="font-heading text-xl text-on-surface">₹</span>
                  <span className="font-heading text-4xl font-bold text-on-surface">8,999</span>
                  <span className="text-xs text-on-surface-variant ml-1">/ year</span>
                </div>
                <ul className="space-y-2 text-xs text-on-surface-variant mt-4">
                  <li className="flex items-center gap-2">
                    <Check className="w-4 h-4 text-primary-container" />
                    <span>Complete All-Access Pass</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <Check className="w-4 h-4 text-primary-container" />
                    <span>Unlimited Contrast Therapy</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <Check className="w-4 h-4 text-primary-container" />
                    <span>Knockout Fighter Welcome Pack</span>
                  </li>
                </ul>
              </div>
              <Button to="/membership" variant="secondary" size="md" className="mt-6 w-full">
                Choose Yearly
              </Button>
            </div>
          </div>

          <div className="mt-12">
            <Link
              to="/membership"
              className="inline-flex items-center gap-2 font-heading text-sm uppercase tracking-wider text-primary hover:text-white transition-colors"
            >
              <span>Compare all tiers and plan perks</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* FINAL CALL TO ACTION BANNER */}
      <section className="w-full bg-background py-space-3xl relative">
        <div className="w-full max-w-[1440px] mx-auto px-margin-mobile md:px-margin">
          <div className="relative rounded-2xl overflow-hidden bg-surface-container p-space-xl md:p-space-3xl shadow-2xl flex flex-col lg:flex-row items-center justify-between gap-space-2xl border border-surface-container-high">
            <div className="absolute -right-20 -bottom-20 w-80 h-80 bg-primary-container/20 rounded-full blur-[100px] pointer-events-none"></div>

            <div className="relative z-10 max-w-2xl flex flex-col gap-space-sm text-center lg:text-left">
              <span className="font-heading text-xs uppercase tracking-widest text-primary-container font-semibold">
                Immediate Enlistment
              </span>
              <h2 className="font-heading text-3xl sm:text-4xl md:text-5xl uppercase text-on-surface leading-tight font-bold">
                STOP WAITING. <br />
                <span className="text-primary-container">START CONQUERING.</span>
              </h2>
              <p className="font-sans text-sm md:text-base text-on-surface-variant">
                Your first step onto the canvas begins today. Claim your membership, step inside the arena, and unlock your true physical peak.
              </p>
            </div>

            <div className="relative z-10 flex flex-col sm:flex-row items-center gap-space-md w-full lg:w-auto">
              <Button
                to="/membership"
                variant="primary"
                size="lg"
                className="w-full sm:w-auto"
              >
                Join The Camp Now
              </Button>
              <Button
                to="/contact"
                variant="secondary"
                size="lg"
                className="w-full sm:w-auto"
              >
                Book Arena Tour
              </Button>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
