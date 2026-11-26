import React from 'react';
import { Target, Shield, Flame, Award, Dumbbell, Clock } from 'lucide-react';
import Button from '../components/Button';

export default function AboutPage() {
  return (
    <div className="w-full flex flex-col">
      {/* Top Banner Section */}
      <section className="relative w-full overflow-hidden bg-surface-container-lowest py-space-3xl md:py-28">
        <div className="absolute -top-32 -left-20 w-96 h-96 bg-primary-container/20 rounded-full blur-[140px] pointer-events-none"></div>
        <div className="absolute top-1/2 -right-32 w-[30rem] h-[30rem] bg-primary-container/10 rounded-full blur-[160px] pointer-events-none"></div>

        <div className="w-full max-w-[1440px] mx-auto px-margin-mobile md:px-margin relative z-10">
          <div className="flex flex-col max-w-4xl">
            <div className="flex items-center gap-space-sm mb-space-md">
              <span className="inline-block w-2.5 h-2.5 rounded-full bg-primary-container animate-pulse"></span>
              <span className="font-heading text-xs uppercase tracking-widest text-primary">
                Est. 2014 &bull; Combat District
              </span>
            </div>

            <h1 className="font-heading text-4xl sm:text-6xl md:text-7xl uppercase text-on-surface tracking-tight font-bold mb-space-md">
              WE DON'T DO <span className="text-primary-container">AVERAGE.</span>
            </h1>

            <p className="font-sans text-base sm:text-lg text-tertiary-fixed max-w-2xl leading-relaxed">
              Founded on the principles of iron, relentless grit, and uncompromised athletic science. We built an unapologetic arena for those who refuse complacency and choose to conquer their limits daily.
            </p>

            {/* Metric Stat Strip */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-space-md mt-space-2xl pt-space-lg">
              <div className="p-space-md bg-surface-container-low rounded border border-surface-container-high/40">
                <span className="font-heading text-3xl md:text-4xl font-bold text-on-surface leading-none block">
                  25,000
                </span>
                <span className="font-heading text-[11px] uppercase tracking-wider text-on-surface-variant block mt-1">
                  SQ FT Arena Floor
                </span>
              </div>

              <div className="p-space-md bg-surface-container-low rounded border border-surface-container-high/40">
                <span className="font-heading text-3xl md:text-4xl font-bold text-primary-container leading-none block">
                  18+
                </span>
                <span className="font-heading text-[11px] uppercase tracking-wider text-on-surface-variant block mt-1">
                  Pro Heavy Bags
                </span>
              </div>

              <div className="p-space-md bg-surface-container-low rounded border border-surface-container-high/40">
                <span className="font-heading text-3xl md:text-4xl font-bold text-on-surface leading-none block">
                  4&deg;C
                </span>
                <span className="font-heading text-[11px] uppercase tracking-wider text-on-surface-variant block mt-1">
                  Cryo Ice Plunges
                </span>
              </div>

              <div className="p-space-md bg-surface-container-low rounded border border-surface-container-high/40">
                <span className="font-heading text-3xl md:text-4xl font-bold text-primary-container leading-none block">
                  6
                </span>
                <span className="font-heading text-[11px] uppercase tracking-wider text-on-surface-variant block mt-1">
                  Boxing Rings &amp; Cages
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Mission & Philosophy */}
      <section className="w-full bg-background py-space-3xl">
        <div className="w-full max-w-[1440px] mx-auto px-margin-mobile md:px-margin">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-space-2xl items-center">
            <div className="space-y-6">
              <span className="font-heading text-xs uppercase tracking-widest text-primary-container font-semibold">
                Our Foundation
              </span>
              <h2 className="font-heading text-3xl sm:text-4xl md:text-5xl uppercase font-bold text-on-surface">
                FORGED IN GRIT, <br />
                <span className="text-primary-container">REFINED IN POWER</span>
              </h2>
              <p className="font-sans text-sm md:text-base text-on-surface-variant leading-relaxed">
                Knockout Training was created to eliminate the distractions and superficial fluff of commercial gyms. Here, our focus is singular: building resilient bodies and indomitable minds through time-tested combat and strength disciplines.
              </p>
              <div className="space-y-4 pt-2">
                <div className="flex items-start gap-4 p-4 rounded bg-surface-container-low border border-surface-container-high">
                  <div className="p-2 rounded bg-surface-container text-primary-container">
                    <Target className="w-5 h-5" />
                  </div>
                  <div>
                    <h4 className="font-heading text-lg uppercase font-semibold text-on-surface">
                      Our Mission
                    </h4>
                    <p className="font-sans text-xs text-on-surface-variant mt-1">
                      To empower athletes, beginners, and fitness enthusiasts with elite training methodologies, professional coaching, and a culture of uncompromising dedication.
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-4 p-4 rounded bg-surface-container-low border border-surface-container-high">
                  <div className="p-2 rounded bg-surface-container text-primary-container">
                    <Shield className="w-5 h-5" />
                  </div>
                  <div>
                    <h4 className="font-heading text-lg uppercase font-semibold text-on-surface">
                      Our Vision
                    </h4>
                    <p className="font-sans text-xs text-on-surface-variant mt-1">
                      To lead the region in combat athletics and high-performance conditioning, fostering a community that trains hard, stays strong, and never backs down.
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Core Values Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="bg-surface-container-low p-6 rounded-xl border border-surface-container-high">
                <Flame className="w-8 h-8 text-primary-container mb-3" />
                <h3 className="font-heading text-xl uppercase font-bold text-on-surface mb-2">
                  Relentless Drive
                </h3>
                <p className="font-sans text-xs text-on-surface-variant leading-relaxed">
                  Every session challenges your mental threshold, building discipline that transcends the gym floor.
                </p>
              </div>

              <div className="bg-surface-container-low p-6 rounded-xl border border-surface-container-high">
                <Dumbbell className="w-8 h-8 text-primary-container mb-3" />
                <h3 className="font-heading text-xl uppercase font-bold text-on-surface mb-2">
                  Elite Equipment
                </h3>
                <p className="font-sans text-xs text-on-surface-variant leading-relaxed">
                  Only competition-grade rigs, certified dumbbells, and professional boxing gear enter our doors.
                </p>
              </div>

              <div className="bg-surface-container-low p-6 rounded-xl border border-surface-container-high">
                <Award className="w-8 h-8 text-primary-container mb-3" />
                <h3 className="font-heading text-xl uppercase font-bold text-on-surface mb-2">
                  Zero Ego Zone
                </h3>
                <p className="font-sans text-xs text-on-surface-variant leading-relaxed">
                  A supportive, high-energy environment where first-timers and veteran athletes train alongside one another.
                </p>
              </div>

              <div className="bg-surface-container-low p-6 rounded-xl border border-surface-container-high">
                <Clock className="w-8 h-8 text-primary-container mb-3" />
                <h3 className="font-heading text-xl uppercase font-bold text-on-surface mb-2">
                  24/7 Biometric Access
                </h3>
                <p className="font-sans text-xs text-on-surface-variant leading-relaxed">
                  Your schedule, your terms. Secure automated check-ins allow uninhibited training around the clock.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Footer Section */}
      <section className="w-full bg-surface-container-lowest py-space-2xl text-center">
        <div className="max-w-xl mx-auto px-4">
          <h2 className="font-heading text-3xl uppercase font-bold text-on-surface mb-3">
            READY TO EXPERIENCE THE ARENA?
          </h2>
          <p className="font-sans text-sm text-on-surface-variant mb-6">
            Join today or schedule an in-person facility walkthrough with our head conditioning coaches.
          </p>
          <div className="flex justify-center gap-4">
            <Button to="/membership" variant="primary" size="md">
              View Memberships
            </Button>
            <Button to="/contact" variant="secondary" size="md">
              Book Arena Tour
            </Button>
          </div>
        </div>
      </section>
    </div>
  );
}
