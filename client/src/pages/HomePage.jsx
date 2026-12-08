import React, { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Flame,
  Shield,
  Zap,
  Check,
  Star,
  Activity,
  Award,
  Clock,
  Dumbbell,
  Swords,
  Timer
} from 'lucide-react';

const programsData = [
  {
    id: 'boxing-conditioning',
    category: 'combat',
    title: 'Championship Boxing',
    intensity: 'High Intensity',
    duration: '60 Min',
    image: '/images/gym/programs/boxing-hook.webp',
    alt: 'Championship Boxing bag session',
    desc: 'Footwork, heavy bag combinations, and kinetic counter-striking drills led by veteran corner-men.'
  },
  {
    id: 'heavy-iron',
    category: 'strength',
    title: 'Heavy Iron Powerlifting',
    intensity: 'Extreme Load',
    duration: '75 Min',
    image: '/images/gym/programs/deadlift.webp',
    alt: 'Powerlifter performing deadlift',
    desc: 'Periodized barbell programming focused on maximal force production across squat, bench, and deadlift.'
  },
  {
    id: 'hypertrophy-physique',
    category: 'strength',
    title: 'Hypertrophy & Physique',
    intensity: 'Targeted Volume',
    duration: '60 Min',
    image: '/images/gym/programs/physique-curls.webp',
    alt: 'Bodybuilder performing cable curls',
    desc: 'Biomechanically optimized muscle building designed for density, symmetry, and metabolic stress.'
  },
  {
    id: 'metabolic-conditioning',
    category: 'conditioning',
    title: 'Metabolic Conditioning',
    intensity: 'Anaerobic Peak',
    duration: '45 Min',
    image: '/images/gym/programs/sprint-treadmill.webp',
    alt: 'Athlete sprinting on curved treadmill',
    desc: 'Curved runners, assault bikes, and prowler sled intervals designed to shatter your VO2 max plateau.'
  },
  {
    id: 'combat-mitts',
    category: 'combat',
    title: 'Elite Focus Mitts',
    intensity: 'Precision Speed',
    duration: '50 Min',
    image: '/images/gym/programs/punch-mitts.webp',
    alt: 'Personal coach holding punch mitts',
    desc: '1-on-1 hand speed, slipping angles, and defensive reaction drills inside the championship ring.'
  }
];

const FIGHTERS_START = 13000;
const FIGHTERS_TARGET = 15000;
const TRAINERS_START = 10;
const TRAINERS_TARGET = 45;
// Previous animation ran ~1200ms (30 steps x 40ms); +2 seconds = 3200ms
const STATS_ANIMATION_DURATION_MS = 3200;

export default function HomePage() {
  const [activeCategory, setActiveCategory] = useState('all');
  const [memberCount, setMemberCount] = useState(FIGHTERS_START);
  const [trainerCount, setTrainerCount] = useState(TRAINERS_START);
  const statsRef = useRef(null);
  const hasAnimatedRef = useRef(false);

  // Smooth, accessibility-aware counting animation triggered once when visible
  useEffect(() => {
    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReducedMotion) {
      hasAnimatedRef.current = true;
      setMemberCount(FIGHTERS_TARGET);
      setTrainerCount(TRAINERS_TARGET);
      return;
    }

    let animationFrameId = null;

    const startCountingAnimation = () => {
      if (hasAnimatedRef.current) return;
      hasAnimatedRef.current = true;

      const startTime = performance.now();

      const animate = (currentTime) => {
        const elapsed = currentTime - startTime;
        const progress = Math.min(elapsed / STATS_ANIMATION_DURATION_MS, 1);
        // Gentle ease-out keeps counting natural and prevents abrupt stops
        const eased = 1 - Math.pow(1 - progress, 2);

        const nextMember = Math.round(
          FIGHTERS_START + (FIGHTERS_TARGET - FIGHTERS_START) * eased
        );
        const nextTrainer = Math.round(
          TRAINERS_START + (TRAINERS_TARGET - TRAINERS_START) * eased
        );

        setMemberCount(nextMember);
        setTrainerCount(nextTrainer);

        if (progress < 1) {
          animationFrameId = requestAnimationFrame(animate);
        } else {
          setMemberCount(FIGHTERS_TARGET);
          setTrainerCount(TRAINERS_TARGET);
        }
      };

      animationFrameId = requestAnimationFrame(animate);
    };

    const statsElement = statsRef.current;
    if (!statsElement || typeof IntersectionObserver === 'undefined') {
      startCountingAnimation();
      return () => {
        if (animationFrameId) cancelAnimationFrame(animationFrameId);
      };
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          observer.disconnect();
          startCountingAnimation();
        }
      },
      { threshold: 0.2 }
    );

    observer.observe(statsElement);

    return () => {
      observer.disconnect();
      if (animationFrameId) {
        cancelAnimationFrame(animationFrameId);
      }
    };
  }, []);

  const filteredPrograms =
    activeCategory === 'all'
      ? programsData
      : programsData.filter((p) => p.category === activeCategory);

  return (
    <div className="w-full flex flex-col bg-background text-on-background">
      {/* =========================================================================
          SECTION 1: HERO SECTION
      ========================================================================= */}
      <section className="relative w-full overflow-hidden bg-surface-container-lowest -mt-20 pt-24 sm:pt-28 pb-space-2xl sm:pb-space-3xl flex flex-col justify-between min-h-[88vh] sm:min-h-[92vh]">
        {/* Background Image with Stitch blend modes */}
        <div
          className="absolute inset-0 bg-cover bg-center mix-blend-luminosity opacity-35 scale-105 pointer-events-none transition-transform duration-1000 ease-out"
          style={{ backgroundImage: "url('/images/gym/hero/hero-bg.webp')" }}
        />
        <div className="absolute inset-0 bg-gradient-to-t from-background via-background/70 to-surface-container-lowest/80 pointer-events-none" />
        <div className="absolute -top-40 -right-40 w-96 h-96 bg-primary-container/20 rounded-full blur-[140px] pointer-events-none" />
        <div className="absolute top-1/2 -left-32 w-80 h-80 bg-primary-container/10 rounded-full blur-[120px] pointer-events-none" />

        {/* Hero Content */}
        <div className="relative w-full max-w-[1440px] mx-auto px-margin-mobile md:px-margin z-10 my-auto py-space-lg sm:py-space-xl">
          <div className="max-w-4xl flex flex-col gap-space-md">
            {/* Live Pill */}
            <div className="inline-flex items-center gap-2 bg-surface-container-high/90 backdrop-blur-md px-3 sm:px-space-md py-1.5 rounded-full w-fit max-w-full border border-surface-container-highest">
              <span className="w-2 h-2 rounded-full bg-primary-container animate-pulse shrink-0" />
              <span className="font-heading text-[10px] sm:text-xs uppercase tracking-widest text-on-surface leading-tight">
                ARENA CAMP ACTIVE &bull; ADMISSIONS OPEN
              </span>
            </div>

            {/* Display Headline */}
            <h1 className="font-heading text-4xl sm:text-6xl md:text-7xl lg:text-8xl uppercase tracking-tight text-on-surface leading-[0.94] font-bold break-words">
              BUILT THROUGH <br />
              <span className="text-primary-container relative inline-block">
                DISCIPLINE.
                <span className="absolute -bottom-1.5 sm:-bottom-2 left-0 w-full h-[4px] sm:h-[6px] bg-primary-container opacity-80" />
              </span>
            </h1>

            {/* Subtitle */}
            <p className="font-sans text-sm sm:text-lg md:text-xl text-tertiary-fixed max-w-2xl mt-space-xs leading-relaxed">
              Push beyond your limits. Build raw explosive strength. Refine uncompromising combat discipline and become unstoppable under elite championship guidance.
            </p>

            {/* Call To Actions */}
            <div className="flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-3 sm:gap-space-md mt-space-md sm:mt-space-lg">
              <Link
                to="/membership"
                className="h-12 px-space-xl bg-primary-container text-on-primary-container font-heading text-sm uppercase tracking-wider rounded flex items-center justify-center font-bold shadow-[0_0_28px_rgba(227,27,35,0.55)] hover:bg-[#ff343b] hover:shadow-[0_0_36px_rgba(227,27,35,0.75)] active:scale-[0.98] transition-all"
              >
                Join Now
              </Link>
              <a
                href="#programs-grid"
                className="h-12 px-space-xl bg-surface-container font-heading text-sm uppercase tracking-wider text-on-surface rounded flex items-center justify-center gap-space-xs hover:bg-surface-container-high transition-colors group font-semibold"
              >
                <span>Explore Programs</span>
                <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </a>
            </div>
          </div>
        </div>

        {/* Live Metrics Counter Bar */}
        <div
          ref={statsRef}
          className="relative w-full max-w-[1440px] mx-auto px-margin-mobile md:px-margin z-10 pt-space-lg sm:pt-space-xl"
        >
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-gutter bg-surface-container-low/95 backdrop-blur-xl p-4 sm:p-space-lg rounded-xl shadow-2xl border border-surface-container-high/40">
            <div className="flex flex-col gap-1 min-w-0">
              <div className="flex items-baseline gap-0.5 sm:gap-1">
                <span className="font-heading text-2xl sm:text-4xl lg:text-5xl font-bold text-on-surface tracking-normal tabular-nums">
                  {memberCount.toLocaleString('en-US')}
                </span>
                <span className="font-heading text-xl sm:text-2xl font-bold text-primary-container">+</span>
              </div>
              <span className="font-heading text-[10px] sm:text-xs uppercase tracking-wider sm:tracking-widest text-on-surface-variant leading-snug">
                Active Fighters &amp; Athletes
              </span>
            </div>
            <div className="flex flex-col gap-1 min-w-0">
              <div className="flex items-baseline gap-0.5 sm:gap-1">
                <span className="font-heading text-2xl sm:text-4xl lg:text-5xl font-bold text-on-surface tracking-normal tabular-nums">
                  {trainerCount}
                </span>
                <span className="font-heading text-xl sm:text-2xl font-bold text-primary-container">+</span>
              </div>
              <span className="font-heading text-[10px] sm:text-xs uppercase tracking-wider sm:tracking-widest text-on-surface-variant leading-snug">
                Master Combat Trainers
              </span>
            </div>
            <div className="flex flex-col gap-1 min-w-0">
              <div className="flex items-baseline gap-0.5 sm:gap-1">
                <span className="font-heading text-2xl sm:text-4xl lg:text-5xl font-bold text-on-surface tracking-normal tabular-nums">
                  99.4
                </span>
                <span className="font-heading text-xl sm:text-2xl font-bold text-primary-container">%</span>
              </div>
              <span className="font-heading text-[10px] sm:text-xs uppercase tracking-wider sm:tracking-widest text-on-surface-variant leading-snug">
                Target Milestone Rate
              </span>
            </div>
            <div className="flex flex-col gap-1 min-w-0">
              <div className="flex flex-wrap items-baseline gap-x-1 gap-y-0">
                <span className="font-heading text-2xl sm:text-4xl lg:text-5xl font-bold text-on-surface tracking-normal tabular-nums">
                  24/7
                </span>
                <span className="font-heading text-xs sm:text-sm font-bold text-primary-container uppercase">
                  Unlimited
                </span>
              </div>
              <span className="font-heading text-[10px] sm:text-xs uppercase tracking-wider sm:tracking-widest text-on-surface-variant leading-snug">
                Biometric Facility Access
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* =========================================================================
          SECTION 2: WHERE BRUTE STRENGTH MEETS COMBAT MASTERY
      ========================================================================= */}
      <section className="w-full bg-background py-space-2xl sm:py-space-3xl relative overflow-hidden border-t border-surface-container-high/30">
        <div className="w-full max-w-[1440px] mx-auto px-margin-mobile md:px-margin grid grid-cols-1 lg:grid-cols-12 gap-y-space-xl sm:gap-y-space-2xl gap-x-gutter items-center">
          <div className="lg:col-span-5 flex flex-col gap-space-md">
            <div className="flex items-center gap-space-xs text-primary-container font-heading text-xs uppercase tracking-widest font-semibold">
              <span className="w-6 h-[2px] bg-primary-container" />
              <span>The Knockout Ethos</span>
            </div>
            <h2 className="font-heading text-2xl sm:text-4xl lg:text-5xl uppercase text-on-surface leading-tight font-bold">
              WHERE BRUTE STRENGTH MEETS <span className="text-primary-container">COMBAT MASTERY</span>.
            </h2>
            <p className="font-sans text-sm sm:text-base text-on-surface-variant leading-relaxed">
              Born out of subterranean fight clubs and Olympic training facilities, Knockout Training exists for those who demand transformation without compromise. We stripped away fitness gimmicks to build a temple of heavy iron, calibrated ring canvas, and science-backed recovery protocols.
            </p>
            <p className="font-sans text-sm sm:text-base text-on-surface-variant leading-relaxed">
              Every drill is engineered by champion corner-men and sports physiologists to sharpen reflexes, develop explosive kinetic punching chain power, and build psychological grit that holds under intense pressure.
            </p>

            {/* Dynamic Stat Sparkline Visual */}
            <div className="bg-surface-container p-4 sm:p-space-md rounded-lg flex flex-col sm:flex-row sm:items-center justify-between gap-2 mt-space-sm border border-surface-container-high/50">
              <div>
                <span className="font-heading text-xs uppercase tracking-wider text-on-surface-variant block">
                  Average Power Output Increase
                </span>
                <span className="font-heading text-2xl font-bold text-primary-container">+34.8%</span>
              </div>
              <div className="flex items-center gap-1.5 text-xs text-on-surface-variant font-sans">
                <Activity className="w-4 h-4 text-primary-container shrink-0" />
                <span>Verified over 90-day cycles</span>
              </div>
            </div>
          </div>

          <div className="lg:col-span-7 relative">
            <div className="relative rounded-2xl overflow-hidden shadow-2xl border border-surface-container-high/60 group">
              <img
                src="/images/gym/programs/boxing-hook.webp"
                alt="Female boxer throwing powerful hook against heavy bag"
                className="w-full h-72 sm:h-[420px] md:h-[500px] object-cover object-center group-hover:scale-105 transition-transform duration-700"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-background via-transparent to-transparent opacity-80" />
              <div className="absolute bottom-3 left-3 right-3 sm:bottom-6 sm:left-6 sm:right-6 p-3 sm:p-4 rounded-xl bg-surface-container-low/90 backdrop-blur-md border border-surface-container-high flex flex-wrap items-center justify-between gap-2">
                <div>
                  <span className="font-heading text-[10px] sm:text-xs uppercase tracking-widest text-primary-container block">
                    Precision Biometrics
                  </span>
                  <span className="font-heading text-sm sm:text-base uppercase text-on-surface font-semibold">
                    Live Strike Speed &amp; Impact Tracking
                  </span>
                </div>
                <div className="px-2.5 sm:px-3 py-1 sm:py-1.5 rounded bg-primary-container text-on-primary-container font-heading text-[10px] sm:text-xs uppercase font-bold tracking-wider shrink-0">
                  Pro Grade
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* =========================================================================
          SECTION 3: WHY ATHLETES CHOOSE US
      ========================================================================= */}
      <section className="w-full bg-surface-container-lowest py-space-2xl sm:py-space-3xl relative border-t border-surface-container-high/40">
        <div className="w-full max-w-[1440px] mx-auto px-margin-mobile md:px-margin">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-space-md mb-space-xl sm:mb-space-2xl">
            <div className="flex flex-col gap-space-xs max-w-xl">
              <span className="text-primary-container font-heading text-xs uppercase tracking-widest font-semibold">
                Uncompromising Standards
              </span>
              <h2 className="font-heading text-2xl sm:text-4xl lg:text-5xl uppercase text-on-surface font-bold">
                WHY ATHLETES CHOOSE US
              </h2>
            </div>
            <p className="font-sans text-sm sm:text-base text-on-surface-variant max-w-md leading-relaxed">
              Standard health clubs cater to casual crowds. We engineered an athletic sanctum calibrated strictly for measurable human progression.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-gutter">
            {/* Feature 1 */}
            <div className="bg-surface-container-low p-space-lg rounded-xl flex flex-col justify-between hover:bg-surface-container transition-all group duration-300 border border-surface-container-high/40 hover:border-primary-container/40">
              <div>
                <div className="w-12 h-12 rounded bg-surface-container-high flex items-center justify-center text-primary-container mb-space-lg group-hover:bg-primary-container group-hover:text-on-primary-container transition-all shadow-md">
                  <Dumbbell className="w-6 h-6" />
                </div>
                <h3 className="font-heading text-xl uppercase text-on-surface mb-space-xs font-semibold">
                  Olympic Grade Equipment
                </h3>
                <p className="font-sans text-xs sm:text-sm text-on-surface-variant leading-relaxed">
                  Eleiko calibrated steel competition discs, Texas power bars, and bespoke Rogue monster power racks rated to 1,500 lbs.
                </p>
              </div>
              <div className="mt-space-lg pt-space-sm border-t border-surface-container-high/30 text-xs font-heading uppercase text-primary-container tracking-wider">
                Heavy Calibrated Steel
              </div>
            </div>

            {/* Feature 2 */}
            <div className="bg-surface-container-low p-space-lg rounded-xl flex flex-col justify-between hover:bg-surface-container transition-all group duration-300 border border-surface-container-high/40 hover:border-primary-container/40">
              <div>
                <div className="w-12 h-12 rounded bg-surface-container-high flex items-center justify-center text-primary-container mb-space-lg group-hover:bg-primary-container group-hover:text-on-primary-container transition-all shadow-md">
                  <Swords className="w-6 h-6" />
                </div>
                <h3 className="font-heading text-xl uppercase text-on-surface mb-space-xs font-semibold">
                  Pro Boxing Arena
                </h3>
                <p className="font-sans text-xs sm:text-sm text-on-surface-variant leading-relaxed">
                  Full-dimension 20ft elevated championship boxing ring, water-filled heavy bags, tear-drop leather bags, and slip bags.
                </p>
              </div>
              <div className="mt-space-lg pt-space-sm border-t border-surface-container-high/30 text-xs font-heading uppercase text-primary-container tracking-wider">
                Full-Size Combat Ring
              </div>
            </div>

            {/* Feature 3 */}
            <div className="bg-surface-container-low p-space-lg rounded-xl flex flex-col justify-between hover:bg-surface-container transition-all group duration-300 border border-surface-container-high/40 hover:border-primary-container/40">
              <div>
                <div className="w-12 h-12 rounded bg-surface-container-high flex items-center justify-center text-primary-container mb-space-lg group-hover:bg-primary-container group-hover:text-on-primary-container transition-all shadow-md">
                  <Award className="w-6 h-6" />
                </div>
                <h3 className="font-heading text-xl uppercase text-on-surface mb-space-xs font-semibold">
                  Championship Coaches
                </h3>
                <p className="font-sans text-xs sm:text-sm text-on-surface-variant leading-relaxed">
                  Every trainer holds active professional fight credentials, CSCS certifications, and battle-tested corner experience.
                </p>
              </div>
              <div className="mt-space-lg pt-space-sm border-t border-surface-container-high/30 text-xs font-heading uppercase text-primary-container tracking-wider">
                Battle-Tested Mentors
              </div>
            </div>

            {/* Feature 4 */}
            <div className="bg-surface-container-low p-space-lg rounded-xl flex flex-col justify-between hover:bg-surface-container transition-all group duration-300 border border-surface-container-high/40 hover:border-primary-container/40">
              <div>
                <div className="w-12 h-12 rounded bg-surface-container-high flex items-center justify-center text-primary-container mb-space-lg group-hover:bg-primary-container group-hover:text-on-primary-container transition-all shadow-md">
                  <Zap className="w-6 h-6" />
                </div>
                <h3 className="font-heading text-xl uppercase text-on-surface mb-space-xs font-semibold">
                  Cryo & Hydro Recovery
                </h3>
                <p className="font-sans text-xs sm:text-sm text-on-surface-variant leading-relaxed">
                  Sub-zero stainless cold plunges (3°C) and cedar dry infrared saunas to accelerate central nervous system restoration.
                </p>
              </div>
              <div className="mt-space-lg pt-space-sm border-t border-surface-container-high/30 text-xs font-heading uppercase text-primary-container tracking-wider">
                Rapid Tissue Repair
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* =========================================================================
          SECTION 4: FEATURED TRAINING PROGRAMS
      ========================================================================= */}
      <section className="w-full bg-background py-space-2xl sm:py-space-3xl border-t border-surface-container-high/30" id="programs-grid">
        <div className="w-full max-w-[1440px] mx-auto px-margin-mobile md:px-margin">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-space-md mb-space-xl sm:mb-space-2xl">
            <div>
              <span className="text-primary-container font-heading text-xs uppercase tracking-widest font-semibold">
                Targeted Disciplines
              </span>
              <h2 className="font-heading text-2xl sm:text-4xl lg:text-5xl uppercase text-on-surface font-bold">
                FEATURED TRAINING PROGRAMS
              </h2>
            </div>
            {/* Filter buttons */}
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setActiveCategory('all')}
                className={`px-3.5 sm:px-4 py-2 rounded font-heading text-xs uppercase tracking-wider transition-all ${
                  activeCategory === 'all'
                    ? 'bg-primary-container text-on-primary-container font-semibold'
                    : 'bg-surface-container text-on-surface-variant hover:text-on-surface'
                }`}
              >
                All Disciplines
              </button>
              <button
                type="button"
                onClick={() => setActiveCategory('combat')}
                className={`px-3.5 sm:px-4 py-2 rounded font-heading text-xs uppercase tracking-wider transition-all ${
                  activeCategory === 'combat'
                    ? 'bg-primary-container text-on-primary-container font-semibold'
                    : 'bg-surface-container text-on-surface-variant hover:text-on-surface'
                }`}
              >
                Combat Sports
              </button>
              <button
                type="button"
                onClick={() => setActiveCategory('strength')}
                className={`px-3.5 sm:px-4 py-2 rounded font-heading text-xs uppercase tracking-wider transition-all ${
                  activeCategory === 'strength'
                    ? 'bg-primary-container text-on-primary-container font-semibold'
                    : 'bg-surface-container text-on-surface-variant hover:text-on-surface'
                }`}
              >
                Heavy Iron
              </button>
              <button
                type="button"
                onClick={() => setActiveCategory('conditioning')}
                className={`px-3.5 sm:px-4 py-2 rounded font-heading text-xs uppercase tracking-wider transition-all ${
                  activeCategory === 'conditioning'
                    ? 'bg-primary-container text-on-primary-container font-semibold'
                    : 'bg-surface-container text-on-surface-variant hover:text-on-surface'
                }`}
              >
                Conditioning
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-gutter">
            {filteredPrograms.map((program) => (
              <div
                key={program.id}
                className="bg-surface-container-low rounded-xl overflow-hidden flex flex-col group border border-surface-container-high/40 hover:border-primary-container/40 transition-all duration-300"
              >
                <div className="relative h-56 sm:h-64 overflow-hidden">
                  <img
                    src={program.image}
                    alt={program.alt}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-surface-container-low via-transparent to-transparent opacity-90" />
                  <div className="absolute top-4 left-4 flex gap-2">
                    <span className="px-2.5 py-1 rounded bg-surface-container-highest/90 backdrop-blur-md font-heading text-[10px] uppercase font-bold tracking-wider text-on-surface">
                      {program.intensity}
                    </span>
                    <span className="px-2.5 py-1 rounded bg-primary-container font-heading text-[10px] uppercase font-bold tracking-wider text-on-primary-container">
                      {program.duration}
                    </span>
                  </div>
                </div>

                <div className="p-space-lg flex flex-col justify-between flex-grow">
                  <div>
                    <h3 className="font-heading text-xl uppercase text-on-surface mb-2 font-bold group-hover:text-primary-container transition-colors">
                      {program.title}
                    </h3>
                    <p className="font-sans text-xs sm:text-sm text-on-surface-variant leading-relaxed mb-4">
                      {program.desc}
                    </p>
                  </div>
                  <Link
                    to="/programs"
                    className="flex items-center justify-between text-xs font-heading uppercase tracking-wider text-primary-container pt-3 border-t border-surface-container-high/40 font-semibold group-hover:text-[#ff343b]"
                  >
                    <span>View Curriculum</span>
                    <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                  </Link>
                </div>
              </div>
            ))}
          </div>

          <div className="mt-space-2xl text-center">
            <Link
              to="/programs"
              className="inline-flex items-center gap-2 px-space-xl py-3.5 rounded bg-surface-container border border-surface-container-high font-heading text-sm uppercase tracking-wider text-on-surface hover:text-primary-container hover:bg-surface-container-high transition-colors font-semibold"
            >
              <span>Explore All 12 Tactical Programs</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* =========================================================================
          SECTION 5: CHAMPIONSHIP TRAINING ARENA (FACILITIES)
      ========================================================================= */}
      <section className="w-full bg-surface-container-lowest py-space-2xl sm:py-space-3xl border-t border-surface-container-high/40">
        <div className="w-full max-w-[1440px] mx-auto px-margin-mobile md:px-margin">
          <div className="max-w-2xl mb-space-xl sm:mb-space-2xl">
            <span className="text-primary-container font-heading text-xs uppercase tracking-widest font-semibold">
              Built For Combat
            </span>
            <h2 className="font-heading text-2xl sm:text-4xl lg:text-5xl uppercase text-on-surface font-bold mt-1">
              CHAMPIONSHIP TRAINING ARENA
            </h2>
            <p className="font-sans text-sm sm:text-base text-on-surface-variant mt-space-xs leading-relaxed">
              Over 25,000 square feet of high-contrast athletic architecture divided into precision-engineered combat and strength zones.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-gutter">
            {/* Main Arena Large Tile */}
            <div className="md:col-span-2 lg:col-span-7 relative h-72 sm:h-96 lg:h-[480px] rounded-2xl overflow-hidden group border border-surface-container-high/40">
              <img
                src="/images/gym/facilities/panoramic-arena.webp"
                alt="Grand panoramic dark athletic training facility with boxing ring"
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-background via-background/30 to-transparent opacity-90" />
              <div className="absolute bottom-4 left-4 right-4 sm:bottom-6 sm:left-6 sm:right-6">
                <span className="font-heading text-xs uppercase tracking-widest text-primary-container block font-semibold">
                  Main Arena Floor
                </span>
                <h3 className="font-heading text-xl sm:text-3xl uppercase text-on-surface font-bold">
                  The Central Ring &amp; Iron Platform
                </h3>
                <p className="font-sans text-xs sm:text-sm text-on-surface-variant mt-1 max-w-lg leading-relaxed">
                  Championship competition rings, heavy bag tracks, and Olympic lifting decks engineered for high-impact loads.
                </p>
              </div>
            </div>

            {/* Right Column with 2 stacked tiles */}
            <div className="md:col-span-2 lg:col-span-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-gutter">
              {/* Tile 1: Heavy Bags */}
              <div className="relative h-48 sm:h-56 lg:h-[232px] rounded-2xl overflow-hidden group border border-surface-container-high/40">
                <img
                  src="/images/gym/facilities/heavy-bags-row.webp"
                  alt="Row of heavy teardrop leather boxing bags"
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-background via-background/40 to-transparent opacity-90" />
                <div className="absolute bottom-4 left-4 right-4">
                  <span className="font-heading text-[10px] uppercase tracking-widest text-primary-container font-semibold">
                    Strike Mechanics Bay
                  </span>
                  <h4 className="font-heading text-lg sm:text-xl uppercase text-on-surface font-bold">
                    30 Heavy Leather Punch Bags
                  </h4>
                </div>
              </div>

              {/* Tile 2: Dumbbells & Calibrated Steel */}
              <div className="relative h-48 sm:h-56 lg:h-[232px] rounded-2xl overflow-hidden group border border-surface-container-high/40">
                <img
                  src="/images/gym/facilities/dumbbells-row.webp"
                  alt="Calibrated steel dumbbells and Olympic plates"
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-background via-background/40 to-transparent opacity-90" />
                <div className="absolute bottom-4 left-4 right-4">
                  <span className="font-heading text-[10px] uppercase tracking-widest text-primary-container font-semibold">
                    Free Weight Sector
                  </span>
                  <h4 className="font-heading text-lg sm:text-xl uppercase text-on-surface font-bold">
                    Calibrated Steel Up to 150 Lbs
                  </h4>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* =========================================================================
          SECTION 6: MEMBERSHIP TIERS (PREVIEW)
      ========================================================================= */}
      <section className="w-full bg-background py-space-2xl sm:py-space-3xl relative border-t border-surface-container-high/30" id="membership-matrix">
        <div className="w-full max-w-[1440px] mx-auto px-margin-mobile md:px-margin">
          <div className="text-center max-w-2xl mx-auto mb-space-xl sm:mb-space-2xl">
            <span className="text-primary-container font-heading text-xs uppercase tracking-widest font-semibold">
              Transparent Commitments
            </span>
            <h2 className="font-heading text-2xl sm:text-4xl lg:text-5xl uppercase text-on-surface font-bold mt-1">
              MEMBERSHIP TIERS
            </h2>
            <p className="font-sans text-sm sm:text-base text-on-surface-variant mt-space-xs leading-relaxed">
              Choose the level of intensity that aligns with your ambition. No hidden initiation fees, cancel anytime after your cycle.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-y-8 gap-x-gutter items-stretch">
            {/* Monthly Plan */}
            <div className="bg-surface-container-low p-5 sm:p-space-lg rounded-xl flex flex-col justify-between border border-surface-container-high/40 hover:border-surface-container-high transition-all">
              <div>
                <span className="font-heading text-xs uppercase tracking-widest text-on-surface-variant">
                  Monthly Fighter Pass
                </span>
                <h3 className="font-heading text-2xl uppercase text-on-surface font-bold mt-1">
                  Monthly Plan
                </h3>
                <div className="flex items-baseline gap-1 my-4">
                  <span className="font-heading text-4xl font-bold text-on-surface">₹999</span>
                  <span className="font-sans text-xs text-on-surface-variant">/ month</span>
                </div>
                <p className="font-sans text-xs text-on-surface-variant mb-6 leading-relaxed">
                  Ideal for athletes beginning their combat conditioning journey or seasonal camp preparation.
                </p>
                <div className="flex flex-col gap-2.5 font-sans text-xs text-on-surface">
                  <div className="flex items-center gap-2">
                    <Check className="w-4 h-4 text-primary-container shrink-0" />
                    <span>Full Arena &amp; Iron Access</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Check className="w-4 h-4 text-primary-container shrink-0" />
                    <span>Locker Room &amp; Showers</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Check className="w-4 h-4 text-primary-container shrink-0" />
                    <span>General Sparring Drills</span>
                  </div>
                </div>
              </div>
              <Link
                to="/membership"
                className="mt-8 w-full py-3 rounded bg-surface-container border border-surface-container-high font-heading text-xs uppercase tracking-wider text-on-surface hover:bg-surface-container-high text-center font-semibold transition-colors"
              >
                Select Monthly Pass
              </Link>
            </div>

            {/* Half-Yearly Plan (Featured) */}
            <div className="bg-surface-container p-5 sm:p-space-lg rounded-xl flex flex-col justify-between border-2 border-primary-container relative shadow-[0_0_30px_rgba(227,27,35,0.2)]">
              <div className="absolute -top-3.5 left-1/2 -translate-x-1/2 px-3 py-1 rounded-full bg-primary-container font-heading text-[10px] uppercase font-bold tracking-widest text-on-primary-container whitespace-nowrap">
                Most Popular &bull; Fighter Choice
              </div>
              <div className="pt-1">
                <span className="font-heading text-xs uppercase tracking-widest text-primary-container font-semibold">
                  6-Month Camp
                </span>
                <h3 className="font-heading text-2xl uppercase text-on-surface font-bold mt-1">
                  Half-Yearly Plan
                </h3>
                <div className="flex items-baseline gap-1 my-4">
                  <span className="font-heading text-4xl font-bold text-on-surface">₹4,999</span>
                  <span className="font-sans text-xs text-on-surface-variant">/ 6 months</span>
                </div>
                <p className="font-sans text-xs text-on-surface-variant mb-6 leading-relaxed">
                  Dedicated medium-range camp for significant muscle density, body re-composition, and tactical sparring refinement.
                </p>
                <div className="flex flex-col gap-2.5 font-sans text-xs text-on-surface">
                  <div className="flex items-center gap-2">
                    <Check className="w-4 h-4 text-primary-container shrink-0" />
                    <span>All Monthly Features Included</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Check className="w-4 h-4 text-primary-container shrink-0" />
                    <span>2x Monthly 1-on-1 Coach Mitt Sessions</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Check className="w-4 h-4 text-primary-container shrink-0" />
                    <span>Unlimited Cold Plunge &amp; Sauna</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Check className="w-4 h-4 text-primary-container shrink-0" />
                    <span>Quarterly Biometric Assessment</span>
                  </div>
                </div>
              </div>
              <Link
                to="/membership"
                className="mt-8 w-full py-3 rounded bg-primary-container font-heading text-xs uppercase tracking-wider text-on-primary-container hover:bg-[#ff343b] text-center font-bold shadow-[0_0_20px_rgba(227,27,35,0.4)] transition-all"
              >
                Join Half-Yearly Camp
              </Link>
            </div>

            {/* Yearly Plan */}
            <div className="md:col-span-2 lg:col-span-1 md:max-w-md md:mx-auto lg:max-w-none w-full bg-surface-container-low p-5 sm:p-space-lg rounded-xl flex flex-col justify-between border border-surface-container-high/40 hover:border-surface-container-high transition-all">
              <div>
                <span className="font-heading text-xs uppercase tracking-widest text-on-surface-variant">
                  Championship Commitment
                </span>
                <h3 className="font-heading text-2xl uppercase text-on-surface font-bold mt-1">
                  Yearly Plan
                </h3>
                <div className="flex items-baseline gap-1 my-4">
                  <span className="font-heading text-4xl font-bold text-on-surface">₹8,999</span>
                  <span className="font-sans text-xs text-on-surface-variant">/ year</span>
                </div>
                <p className="font-sans text-xs text-on-surface-variant mb-6 leading-relaxed">
                  Ultimate continuous athletic development with priority ring bookings, full nutrition blueprints, and unlimited recovery.
                </p>
                <div className="flex flex-col gap-2.5 font-sans text-xs text-on-surface">
                  <div className="flex items-center gap-2">
                    <Check className="w-4 h-4 text-primary-container shrink-0" />
                    <span>All Half-Yearly Features Included</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Check className="w-4 h-4 text-primary-container shrink-0" />
                    <span>Weekly 1-on-1 Sparring &amp; Conditioning</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Check className="w-4 h-4 text-primary-container shrink-0" />
                    <span>Personalized Fight Nutrition Blueprint</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Check className="w-4 h-4 text-primary-container shrink-0" />
                    <span>Knockout Training Official Gear Kit</span>
                  </div>
                </div>
              </div>
              <Link
                to="/membership"
                className="mt-8 w-full py-3 rounded bg-surface-container border border-surface-container-high font-heading text-xs uppercase tracking-wider text-on-surface hover:bg-surface-container-high text-center font-semibold transition-colors"
              >
                Select Yearly Elite
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* =========================================================================
          SECTION 7: PROVEN IN THE RING (TESTIMONIALS)
      ========================================================================= */}
      <section className="w-full bg-surface-container-lowest py-space-2xl sm:py-space-3xl border-t border-surface-container-high/40">
        <div className="w-full max-w-[1440px] mx-auto px-margin-mobile md:px-margin">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-space-md mb-space-xl sm:mb-space-2xl">
            <div>
              <span className="text-primary-container font-heading text-xs uppercase tracking-widest font-semibold">
                Real Fighters, Real Results
              </span>
              <h2 className="font-heading text-2xl sm:text-4xl lg:text-5xl uppercase text-on-surface font-bold mt-1">
                PROVEN IN THE RING
              </h2>
            </div>
            <div className="flex flex-wrap items-center gap-1 text-primary-container">
              {[...Array(5)].map((_, i) => (
                <Star key={i} className="w-4 h-4 sm:w-5 sm:h-5 fill-current" />
              ))}
              <span className="font-heading text-xs uppercase text-on-surface-variant ml-1 sm:ml-2 font-semibold">
                4.98 / 5 Verified Rating
              </span>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-gutter">
            {/* Testimonial 1 */}
            <div className="bg-surface-container-low p-5 sm:p-space-lg rounded-xl flex flex-col justify-between border border-surface-container-high/40">
              <p className="font-sans text-sm text-on-surface-variant italic leading-relaxed mb-6">
                &ldquo;I spent four years at commercial big-box gyms spinning my wheels. Six months at Knockout under coach Viktor added 40kg to my deadlift and tightened my hook defense to championship standard.&rdquo;
              </p>
              <div className="flex items-center gap-space-md pt-4 border-t border-surface-container-high/40">
                <img
                  src="/images/gym/testimonials/marcus-vance.webp"
                  alt="Marcus Vance"
                  className="w-12 h-12 rounded-full object-cover border border-primary-container shrink-0"
                />
                <div className="min-w-0">
                  <h4 className="font-heading text-base uppercase text-on-surface font-bold">
                    Marcus Vance
                  </h4>
                  <span className="font-heading text-xs text-primary-container uppercase tracking-wider">
                    Light Heavyweight Competitor
                  </span>
                </div>
              </div>
            </div>

            {/* Testimonial 2 */}
            <div className="bg-surface-container-low p-5 sm:p-space-lg rounded-xl flex flex-col justify-between border border-surface-container-high/40">
              <p className="font-sans text-sm text-on-surface-variant italic leading-relaxed mb-6">
                &ldquo;The culture here is unmatched. Nobody looks at their phone between sets. You come through those double doors to put in the work. The recovery cold plunge suite is a game-changer for daily output.&rdquo;
              </p>
              <div className="flex items-center gap-space-md pt-4 border-t border-surface-container-high/40">
                <img
                  src="/images/gym/testimonials/elena-rostova.webp"
                  alt="Elena Rostova"
                  className="w-12 h-12 rounded-full object-cover border border-primary-container shrink-0"
                />
                <div className="min-w-0">
                  <h4 className="font-heading text-base uppercase text-on-surface font-bold">
                    Elena Rostova
                  </h4>
                  <span className="font-heading text-xs text-primary-container uppercase tracking-wider">
                    Hyrox &amp; Combat Athlete
                  </span>
                </div>
              </div>
            </div>

            {/* Testimonial 3 */}
            <div className="md:col-span-2 lg:col-span-1 bg-surface-container-low p-5 sm:p-space-lg rounded-xl flex flex-col justify-between border border-surface-container-high/40">
              <p className="font-sans text-sm text-on-surface-variant italic leading-relaxed mb-6">
                &ldquo;Knockout Training is where mental toughness gets forged. The programming is scientifically backed, brutal, and effective. If you are serious about genuine athletic conditioning, there is nowhere else.&rdquo;
              </p>
              <div className="flex items-center gap-space-md pt-4 border-t border-surface-container-high/40">
                <img
                  src="/images/gym/testimonials/tariq-al-mansoor.webp"
                  alt="Tariq Al-Mansoor"
                  className="w-12 h-12 rounded-full object-cover border border-primary-container shrink-0"
                />
                <div className="min-w-0">
                  <h4 className="font-heading text-base uppercase text-on-surface font-bold">
                    Tariq Al-Mansoor
                  </h4>
                  <span className="font-heading text-xs text-primary-container uppercase tracking-wider">
                    Powerlifter &amp; Boxer
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* =========================================================================
          SECTION 8: HIGH-VOLTAGE FINAL CTA BANNER
      ========================================================================= */}
      <section className="w-full bg-background py-space-2xl sm:py-space-3xl relative overflow-hidden border-t border-surface-container-high/30">
        <div className="w-full max-w-[1440px] mx-auto px-margin-mobile md:px-margin">
          <div className="relative rounded-2xl overflow-hidden bg-surface-container p-6 sm:p-space-xl md:p-space-3xl shadow-2xl flex flex-col lg:flex-row items-center justify-between gap-space-xl lg:gap-space-2xl border border-surface-container-high/60">
            {/* Background wrap-hands athlete */}
            <div
              className="absolute inset-0 bg-cover bg-center mix-blend-overlay opacity-25"
              style={{ backgroundImage: "url('/images/gym/cta/cta-wrap-hands.webp')" }}
            />
            <div className="relative z-10 max-w-2xl flex flex-col gap-space-sm text-center lg:text-left">
              <span className="text-primary-container font-heading text-xs uppercase tracking-widest font-bold">
                Zero Excuses &bull; Pure Execution
              </span>
              <h2 className="font-heading text-3xl sm:text-5xl lg:text-6xl uppercase text-on-surface leading-tight font-bold">
                STOP WAITING. <br />
                <span className="text-primary-container">START CONQUERING.</span>
              </h2>
              <p className="font-sans text-sm sm:text-base text-on-surface-variant max-w-xl leading-relaxed">
                Your first training cycle starts the moment you step into the ring. Claim your spot in the championship camp today.
              </p>
            </div>

            <div className="relative z-10 flex flex-col sm:flex-row items-center gap-3 sm:gap-space-md shrink-0 w-full lg:w-auto">
              <Link
                to="/membership"
                className="w-full sm:w-auto h-12 sm:h-14 px-6 sm:px-8 bg-primary-container text-on-primary-container font-heading text-sm uppercase tracking-wider rounded flex items-center justify-center font-bold shadow-[0_0_30px_rgba(227,27,35,0.6)] hover:bg-[#ff343b] hover:shadow-[0_0_40px_rgba(227,27,35,0.8)] active:scale-[0.98] transition-all"
              >
                Claim Membership Tier
              </Link>
              <Link
                to="/contact"
                className="w-full sm:w-auto h-12 sm:h-14 px-6 sm:px-8 bg-surface-container-highest text-on-surface font-heading text-sm uppercase tracking-wider rounded flex items-center justify-center border border-surface-container-high hover:bg-surface-bright transition-colors font-semibold"
              >
                Tour The Arena
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
