import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Swords, MapPin, Video, ArrowRight, CheckCircle2 } from 'lucide-react';
import Logo from './Logo';

export default function Footer() {
  const [email, setEmail] = useState('');
  const [subscribed, setSubscribed] = useState(false);

  const handleSubscribe = (e) => {
    e.preventDefault();
    if (email.trim()) {
      setSubscribed(true);
      setEmail('');
    }
  };

  return (
    <footer className="w-full bg-surface-container-lowest border-t border-surface-container-high/60 py-space-3xl mt-auto">
      <div className="w-full max-w-[1440px] mx-auto px-margin-mobile md:px-margin">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-y-space-2xl gap-x-gutter mb-space-2xl">
          {/* Brand & Mission Column */}
          <div className="lg:col-span-4 flex flex-col gap-space-md">
            <Logo />
            <p className="font-sans text-sm text-on-surface-variant max-w-sm leading-relaxed">
              Championship-grade athletic conditioning, elite combat sports, and
              relentless dedication to human performance. Forged in grit,
              refined in power.
            </p>
            {/* Athletic Badges */}
            <div className="flex items-center gap-space-md mt-space-xs">
              <a
                href="#combat"
                aria-label="Combat Training"
                className="w-10 h-10 rounded bg-surface-container flex items-center justify-center text-on-surface-variant hover:text-on-primary-container hover:bg-primary-container transition-all"
              >
                <Swords className="w-5 h-5" />
              </a>
              <Link
                to="/contact"
                aria-label="Arena Location"
                className="w-10 h-10 rounded bg-surface-container flex items-center justify-center text-on-surface-variant hover:text-on-primary-container hover:bg-primary-container transition-all"
              >
                <MapPin className="w-5 h-5" />
              </Link>
              <a
                href="#media"
                aria-label="Championship Media"
                className="w-10 h-10 rounded bg-surface-container flex items-center justify-center text-on-surface-variant hover:text-on-primary-container hover:bg-primary-container transition-all"
              >
                <Video className="w-5 h-5" />
              </a>
            </div>
          </div>

          {/* Quick Navigation Column */}
          <div className="lg:col-span-2 flex flex-col gap-space-sm">
            <span className="font-heading text-lg uppercase text-on-surface tracking-wider mb-space-xs">
              Navigation
            </span>
            <Link
              to="/"
              className="font-sans text-sm text-on-surface-variant hover:text-on-surface transition-colors"
            >
              Home
            </Link>
            <Link
              to="/about"
              className="font-sans text-sm text-on-surface-variant hover:text-on-surface transition-colors"
            >
              About Us
            </Link>
            <Link
              to="/programs"
              className="font-sans text-sm text-on-surface-variant hover:text-on-surface transition-colors"
            >
              Disciplines & Programs
            </Link>
            <Link
              to="/membership"
              className="font-sans text-sm text-on-surface-variant hover:text-on-surface transition-colors"
            >
              Membership Tiers
            </Link>
            <Link
              to="/contact"
              className="font-sans text-sm text-on-surface-variant hover:text-on-surface transition-colors"
            >
              Contact & Location
            </Link>
          </div>

          {/* Arena Schedule Column */}
          <div className="lg:col-span-3 flex flex-col gap-space-sm">
            <span className="font-heading text-lg uppercase text-on-surface tracking-wider mb-space-xs">
              Arena Schedule
            </span>
            <div className="flex flex-col gap-space-xs font-sans text-xs text-on-surface-variant">
              <div className="flex justify-between py-1 border-b border-surface-container-high/40">
                <span className="font-semibold text-on-surface">
                  Monday - Saturday:
                </span>
                <span>05:00 - 23:00</span>
              </div>
              <div className="flex justify-between py-1 border-b border-surface-container-high/40">
                <span className="font-semibold text-on-surface">Sunday:</span>
                <span>06:00 - 21:00</span>
              </div>
              <div className="mt-space-sm pt-space-xs">
                <p className="text-on-surface font-semibold">
                  Main Facility & Rings
                </p>
                <p className="text-on-surface-variant">
                  480 Ring St, Combat District
                </p>
                <p className="text-primary-container font-medium mt-1">
                  contact@knockouttraining.com
                </p>
              </div>
            </div>
          </div>

          {/* Newsletter Column */}
          <div className="lg:col-span-3 flex flex-col gap-space-md">
            <span className="font-heading text-lg uppercase text-on-surface tracking-wider">
              The Inner Ring
            </span>
            <p className="font-sans text-xs text-on-surface-variant leading-relaxed">
              Receive exclusive fight card schedules, training masterclasses,
              and facility announcements.
            </p>

            {subscribed ? (
              <div className="flex items-center gap-2 p-3 bg-surface-container rounded border border-primary-container/40 text-xs text-primary-fixed">
                <CheckCircle2 className="w-4 h-4 text-primary-container" />
                <span>You are registered for The Inner Ring updates.</span>
              </div>
            ) : (
              <form onSubmit={handleSubscribe} className="flex flex-col gap-space-xs">
                <div className="flex">
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="Enter athlete email"
                    className="h-12 w-full px-space-md bg-surface-container text-on-surface font-sans text-sm placeholder:text-on-surface-variant/50 rounded-l border border-surface-container-high focus:outline-none focus:border-primary-container"
                  />
                  <button
                    type="submit"
                    aria-label="Subscribe to newsletter"
                    className="h-12 px-space-md bg-primary-container text-on-primary-container font-heading text-xs uppercase tracking-wider rounded-r hover:bg-[#ff343b] transition-all flex items-center justify-center shrink-0"
                  >
                    <ArrowRight className="w-5 h-5" />
                  </button>
                </div>
                <span className="font-heading text-[10px] uppercase text-on-surface-variant opacity-70">
                  Zero spam. Championship discipline only.
                </span>
              </form>
            )}
          </div>
        </div>

        {/* Bottom Legal / Copyright Bar */}
        <div className="pt-space-xl border-t border-surface-container-high/50 flex flex-col sm:flex-row items-center justify-between gap-space-md font-sans text-xs text-on-surface-variant">
          <p>
            &copy; {new Date().getFullYear()} KNOCKOUT TRAINING. All Rights
            Reserved. Train Hard. Stay Strong. Never Back Down.
          </p>
          <div className="flex items-center gap-space-lg">
            <a href="#privacy" className="hover:text-on-surface transition-colors">
              Privacy Policy
            </a>
            <a href="#terms" className="hover:text-on-surface transition-colors">
              Terms of Athletic Service
            </a>
            <a href="#conduct" className="hover:text-on-surface transition-colors">
              Member Conduct
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
