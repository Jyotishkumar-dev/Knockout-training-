import React, { useState } from 'react';
import { Dumbbell, Flame, HeartPulse, UserCheck, ArrowRight, Clock, Users, Zap } from 'lucide-react';
import Button from '../components/Button';

const programsData = [
  {
    id: 'strength',
    category: 'strength',
    title: 'Strength & Power Training',
    tagline: 'Heavy Compound Dominance',
    description:
      'Master the barbell fundamentals. Heavy squats, deadlifts, bench presses, and explosive Olympic lifts structured in progressive periodization blocks.',
    duration: '60 - 75 Mins',
    capacity: 'Max 8 Athletes',
    intensity: 'High / Maximal',
    icon: Dumbbell,
    features: [
      'Eleiko competition barbells and calibrated plates',
      'Velocity-based training tracking',
      'CNS recovery & mobility protocols',
    ],
  },
  {
    id: 'weight',
    category: 'strength',
    title: 'Weight & Hypertrophy Training',
    tagline: 'Sculpt Dense, Functional Muscle',
    description:
      'Targeted hypertrophy training using specialized cable angles, dumbell racks up to 60kg, and mechanical tension circuits to stimulate muscular growth.',
    duration: '60 Mins',
    capacity: 'Open Floor',
    intensity: 'Moderate / High',
    icon: Zap,
    features: [
      'Custom biomechanical pin and plate-loaded machines',
      'Targeted muscle group splits',
      'Structured volume and rep tracking',
    ],
  },
  {
    id: 'cardio',
    category: 'cardio',
    title: 'Combat Cardio & Conditioning',
    tagline: 'Aerobic Threshold Expansion',
    description:
      'High-output anaerobic conditioning combining heavy bag intervals, assault air bikes, Concept2 rowers, sled pushes, and fight-pace sprint intervals.',
    duration: '45 Mins',
    capacity: 'Max 12 Athletes',
    intensity: 'Extreme High',
    icon: HeartPulse,
    features: [
      'Heart rate zone telemetry tracking',
      'Fight-round timed intervals (3 min work, 1 min rest)',
      'Sub-zero cryo cool down option',
    ],
  },
  {
    id: 'personal',
    category: 'personal',
    title: '1-on-1 Personal Coaching',
    tagline: 'Customized Athletic Evolution',
    description:
      'Direct one-on-one mentorship with a Master Combat and Strength Trainer. Tailored nutritional plans, movement screening, and kinetic biomechanics.',
    duration: 'Custom / 60 Mins',
    capacity: 'Dedicated 1:1',
    intensity: 'Personalized',
    icon: UserCheck,
    features: [
      'Comprehensive movement & mobility assessment',
      'Personalized strength and combat roadmap',
      'Weekly progress & nutrition audits',
    ],
  },
];

export default function ProgramsPage() {
  const [activeFilter, setActiveFilter] = useState('all');

  const filteredPrograms =
    activeFilter === 'all'
      ? programsData
      : programsData.filter((p) => p.category === activeFilter);

  return (
    <div className="w-full flex flex-col">
      {/* Header Banner */}
      <section className="relative w-full overflow-hidden bg-surface-container-lowest py-space-2xl md:py-space-3xl">
        <div className="absolute -top-32 -left-20 w-96 h-96 rounded-full bg-primary-container/10 blur-[120px] pointer-events-none"></div>
        <div className="absolute top-1/2 -right-24 w-80 h-80 rounded-full bg-secondary-container/10 blur-[100px] pointer-events-none"></div>

        <div className="w-full max-w-[1440px] mx-auto px-margin-mobile md:px-margin relative z-10">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-space-xl">
            <div className="max-w-3xl">
              <div className="inline-flex items-center gap-space-xs px-space-sm py-1 bg-surface-container rounded mb-space-md border border-surface-container-high">
                <span className="w-2 h-2 rounded-full bg-primary-container animate-pulse"></span>
                <span className="font-heading text-xs uppercase tracking-widest text-primary-fixed">
                  CHAMPIONSHIP DISCIPLINE CODES
                </span>
              </div>
              <h1 className="font-heading text-4xl sm:text-6xl md:text-7xl uppercase text-on-surface tracking-tight leading-none mb-space-md font-bold">
                CHOOSE YOUR <span className="text-primary-container">BATTLEFIELD.</span>
              </h1>
              <p className="font-sans text-base sm:text-lg text-on-surface-variant max-w-2xl leading-relaxed">
                Engineered training regimens designed by elite strength coaches and professional combat athletes. Structured for sheer physical dominance, metabolic threshold expansion, and unwavering mental fortitude.
              </p>
            </div>

            {/* Telemetry Quick Readout */}
            <div className="flex items-center gap-space-lg bg-surface-container-low p-space-lg rounded-xl shadow-xl border border-surface-container-high/40">
              <div className="flex flex-col">
                <span className="font-heading text-xs text-on-surface-variant uppercase tracking-wider">
                  Active Regimens
                </span>
                <span className="font-heading text-2xl font-bold text-on-surface">
                  4 CORE DISCIPLINES
                </span>
              </div>
              <div className="w-px h-10 bg-surface-container-highest"></div>
              <div className="flex flex-col">
                <span className="font-heading text-xs text-on-surface-variant uppercase tracking-wider">
                  Coach-to-Athlete
                </span>
                <span className="font-heading text-2xl font-bold text-primary-container">
                  1 : 8 MAX
                </span>
              </div>
            </div>
          </div>

          {/* Filter Controls Bar */}
          <div className="mt-space-2xl flex flex-wrap items-center gap-2">
            {[
              { id: 'all', label: 'All Programs' },
              { id: 'strength', label: 'Strength & Power' },
              { id: 'cardio', label: 'Cardio & Conditioning' },
              { id: 'personal', label: '1-on-1 Coaching' },
            ].map((filter) => (
              <button
                key={filter.id}
                type="button"
                onClick={() => setActiveFilter(filter.id)}
                className={`px-4 py-2 rounded font-heading text-xs uppercase tracking-wider transition-all ${
                  activeFilter === filter.id
                    ? 'bg-primary-container text-on-primary-container shadow-[0_0_16px_rgba(227,27,35,0.4)]'
                    : 'bg-surface-container text-tertiary-fixed hover:bg-surface-container-high'
                }`}
              >
                {filter.label}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Programs Cards Grid */}
      <section className="w-full bg-background py-space-3xl">
        <div className="w-full max-w-[1440px] mx-auto px-margin-mobile md:px-margin">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-space-xl">
            {filteredPrograms.map((prog) => {
              const IconComponent = prog.icon;
              return (
                <div
                  key={prog.id}
                  className="bg-surface-container-low rounded-xl p-space-xl border border-surface-container-high hover:border-primary-container/60 transition-all flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-center justify-between mb-4">
                      <div className="w-12 h-12 rounded bg-surface-container flex items-center justify-center text-primary-container">
                        <IconComponent className="w-6 h-6" />
                      </div>
                      <span className="font-heading text-xs uppercase tracking-wider px-3 py-1 rounded bg-surface-container text-primary-fixed">
                        {prog.intensity}
                      </span>
                    </div>

                    <h3 className="font-heading text-2xl sm:text-3xl uppercase font-bold text-on-surface mb-1">
                      {prog.title}
                    </h3>
                    <p className="font-heading text-xs uppercase tracking-widest text-primary-container mb-4">
                      {prog.tagline}
                    </p>
                    <p className="font-sans text-sm text-on-surface-variant leading-relaxed mb-6">
                      {prog.description}
                    </p>

                    <div className="flex flex-wrap gap-4 py-3 border-y border-surface-container-high/60 text-xs text-on-surface-variant font-sans mb-6">
                      <div className="flex items-center gap-1.5">
                        <Clock className="w-4 h-4 text-primary" />
                        <span>{prog.duration}</span>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <Users className="w-4 h-4 text-primary" />
                        <span>{prog.capacity}</span>
                      </div>
                    </div>

                    <div className="space-y-2">
                      <span className="font-heading text-xs uppercase tracking-wider text-on-surface block mb-1">
                        Program Highlights:
                      </span>
                      {prog.features.map((feature, idx) => (
                        <div
                          key={idx}
                          className="flex items-start gap-2 text-xs text-on-surface-variant font-sans"
                        >
                          <span className="w-1.5 h-1.5 rounded-full bg-primary-container mt-1.5 shrink-0"></span>
                          <span>{feature}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="mt-8 pt-4 border-t border-surface-container-high flex items-center justify-between">
                    <Button to="/membership" variant="primary" size="md">
                      Enroll in Program
                    </Button>
                    <Button to="/contact" variant="ghost" size="md">
                      Request Details
                    </Button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>
    </div>
  );
}
