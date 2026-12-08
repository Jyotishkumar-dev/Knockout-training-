import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Swords, MapPin, Video, ArrowRight, CheckCircle2, Linkedin, Github } from 'lucide-react';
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
    <footer className="w-full bg-surface-container-lowest py-space-xl md:py-space-2xl mt-auto relative z-10">
      <div className="w-full max-w-[1440px] mx-auto px-margin-mobile md:px-margin">
        {/* Brand Elevated Card Container with Website Palette */}
        <div className="rounded-2xl sm:rounded-3xl bg-gradient-to-b from-surface-container-low to-surface-container border border-surface-container-high/70 shadow-[0_25px_60px_-15px_rgba(0,0,0,0.7)] p-5 sm:p-space-xl md:p-space-2xl relative overflow-hidden">
          {/* Subtle Background Glow Elements */}
          <div className="absolute -top-24 -right-24 w-72 h-72 bg-primary-container/10 rounded-full blur-3xl pointer-events-none" />
          <div className="absolute -bottom-24 -left-24 w-72 h-72 bg-primary-container/5 rounded-full blur-3xl pointer-events-none" />

          {/* Top Grid Area */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-y-8 sm:gap-y-space-xl lg:gap-y-space-2xl gap-x-gutter mb-space-xl sm:mb-space-2xl relative z-10">
            {/* Brand & Mission Column */}
            <div className="sm:col-span-2 lg:col-span-4 flex flex-col gap-space-md min-w-0">
              <Logo />
              <p className="font-sans text-sm text-on-surface-variant max-w-sm leading-relaxed">
                Championship-grade athletic conditioning, elite combat sports, and
                relentless dedication to human performance. Forged in grit,
                refined in power.
              </p>
              {/* Athletic Badges */}
              <div className="flex items-center gap-space-md mt-space-xs">
                <Link
                  to="/programs"
                  aria-label="Combat Training"
                  className="w-10 h-10 rounded-lg bg-surface-container-high flex items-center justify-center text-on-surface-variant hover:text-on-primary-container hover:bg-primary-container transition-all"
                >
                  <Swords className="w-5 h-5" />
                </Link>
                <Link
                  to="/contact"
                  aria-label="Arena Location"
                  className="w-10 h-10 rounded-lg bg-surface-container-high flex items-center justify-center text-on-surface-variant hover:text-on-primary-container hover:bg-primary-container transition-all"
                >
                  <MapPin className="w-5 h-5" />
                </Link>
                <Link
                  to="/about"
                  aria-label="Championship Facilities"
                  className="w-10 h-10 rounded-lg bg-surface-container-high flex items-center justify-center text-on-surface-variant hover:text-on-primary-container hover:bg-primary-container transition-all"
                >
                  <Video className="w-5 h-5" />
                </Link>
              </div>
            </div>

            {/* Quick Navigation Column */}
            <div className="lg:col-span-2 flex flex-col gap-space-sm">
              <span className="font-heading text-lg uppercase text-on-surface tracking-wider mb-space-xs font-bold">
                Navigation
              </span>
              <Link
                to="/"
                className="font-sans text-sm text-on-surface-variant hover:text-primary-container transition-colors"
              >
                Home
              </Link>
              <Link
                to="/about"
                className="font-sans text-sm text-on-surface-variant hover:text-primary-container transition-colors"
              >
                About Us
              </Link>
              <Link
                to="/programs"
                className="font-sans text-sm text-on-surface-variant hover:text-primary-container transition-colors"
              >
                Disciplines & Programs
              </Link>
              <Link
                to="/membership"
                className="font-sans text-sm text-on-surface-variant hover:text-primary-container transition-colors"
              >
                Membership Tiers
              </Link>
              <Link
                to="/contact"
                className="font-sans text-sm text-on-surface-variant hover:text-primary-container transition-colors"
              >
                Contact & Location
              </Link>
            </div>

            {/* Arena Schedule Column */}
            <div className="lg:col-span-3 flex flex-col gap-space-sm min-w-0">
              <span className="font-heading text-lg uppercase text-on-surface tracking-wider mb-space-xs font-bold">
                Arena Schedule
              </span>
              <div className="flex flex-col gap-space-xs font-sans text-xs text-on-surface-variant">
                <div className="flex justify-between gap-2 py-1.5 border-b border-surface-container-highest/40">
                  <span className="font-semibold text-on-surface">Monday - Saturday:</span>
                  <span className="shrink-0">05:00 - 23:00</span>
                </div>
                <div className="flex justify-between gap-2 py-1.5 border-b border-surface-container-highest/40">
                  <span className="font-semibold text-on-surface">Sunday:</span>
                  <span className="shrink-0">06:00 - 21:00</span>
                </div>
                <div className="mt-space-sm pt-space-xs">
                  <p className="text-on-surface font-semibold">Main Facility &amp; Rings</p>
                  <p className="text-on-surface-variant">Near SAGE University, Indore, Madhya Pradesh</p>
                  <p className="text-primary-container font-medium mt-1 break-all sm:break-normal">contact@knockouttraining.com</p>
                </div>
              </div>
            </div>

            {/* Newsletter Column */}
            <div className="sm:col-span-2 lg:col-span-3 flex flex-col gap-space-md min-w-0">
              <span className="font-heading text-lg uppercase text-on-surface tracking-wider font-bold">
                The Inner Ring
              </span>
              <p className="font-sans text-xs text-on-surface-variant leading-relaxed">
                Receive exclusive fight card schedules, training masterclasses, and facility announcements.
              </p>

              {subscribed ? (
                <div className="flex items-center gap-2 p-3 bg-surface-container-high rounded-xl border border-primary-container/40 text-xs text-primary-fixed">
                  <CheckCircle2 className="w-4 h-4 text-primary-container shrink-0" />
                  <span>You are registered for The Inner Ring updates.</span>
                </div>
              ) : (
                <form onSubmit={handleSubscribe} className="flex flex-col gap-space-xs">
                  <div className="flex min-w-0">
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="Enter athlete email"
                      className="h-12 w-full min-w-0 px-3 sm:px-space-md bg-surface-container-high text-on-surface font-sans text-sm placeholder:text-on-surface-variant/50 rounded-l-lg border border-surface-container-highest focus:outline-none focus:border-primary-container transition-colors"
                    />
                    <button
                      type="submit"
                      aria-label="Subscribe to newsletter"
                      className="h-12 px-4 sm:px-space-md bg-primary-container text-on-primary-container font-heading text-xs uppercase tracking-wider rounded-r-lg hover:bg-[#ff343b] transition-all flex items-center justify-center shrink-0 shadow-[0_0_15px_rgba(227,27,35,0.3)]"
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

          {/* Bottom Legal, Copyright & Attribution Bar */}
          <div className="pt-space-lg border-t border-surface-container-highest/60 flex flex-col md:flex-row items-center justify-between gap-y-4 gap-x-6 font-sans text-xs text-on-surface-variant relative z-10">
            {/* Copyright */}
            <p className="text-center md:text-left">
              &copy; {new Date().getFullYear()} <strong className="text-on-surface font-heading uppercase">Knockout Training</strong>. All Rights Reserved. Train Hard. Stay Strong. Never Back Down.
            </p>

            {/* Legal Links to dedicated routes */}
            <div className="flex flex-wrap items-center justify-center gap-x-6 gap-y-2">
              <Link to="/privacy-policy" className="hover:text-primary-container transition-colors">
                Privacy Policy
              </Link>
              <Link to="/terms" className="hover:text-primary-container transition-colors">
                Terms of Athletic Service
              </Link>
              <Link to="/member-conduct" className="hover:text-primary-container transition-colors">
                Member Conduct
              </Link>
            </div>

            {/* Tasteful Designer & Developer Attribution with Socials */}
            <div className="flex flex-wrap items-center justify-center gap-2.5">
              <div className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-surface-container-high/90 border border-surface-container-highest text-[11px] font-sans text-on-surface-variant">
                <span>Designed &amp; Developed by</span>
                <span className="font-heading font-bold uppercase tracking-wider text-primary-container">
                  Jyotish Verma
                </span>
              </div>
              <div className="flex items-center gap-1.5">
                <a
                  href="https://www.linkedin.com/in/jyotish-kr-verma-0601bb387"
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Jyotish Verma LinkedIn Profile"
                  className="w-7 h-7 rounded-full bg-surface-container-high border border-surface-container-highest flex items-center justify-center text-on-surface-variant hover:text-white hover:bg-[#0077b5] hover:border-[#0077b5] transition-all"
                  title="Connect on LinkedIn"
                >
                  <Linkedin className="w-3.5 h-3.5" />
                </a>
                <a
                  href="https://github.com/Jyotishkumar-dev"
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Jyotishkumar-dev GitHub Profile"
                  className="w-7 h-7 rounded-full bg-surface-container-high border border-surface-container-highest flex items-center justify-center text-on-surface-variant hover:text-white hover:bg-[#24292e] hover:border-[#24292e] transition-all"
                  title="View on GitHub"
                >
                  <Github className="w-3.5 h-3.5" />
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
