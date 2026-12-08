import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Clock,
  Flame,
  Shield,
  ArrowRight,
  CheckCircle2,
  Calendar,
  Users,
  ChevronDown,
  ChevronUp,
  Activity,
  Zap,
  Target
} from 'lucide-react';

const programsList = [
  {
    id: 'strength',
    category: 'strength',
    title: 'Strength Training',
    subtitle: 'Compound Barbell Force & Power Development',
    image: '/images/gym/programs/program-iron-hypertrophy.webp',
    alt: 'Athlete performing heavy barbell back squat in dark gym',
    badge: 'Heavy Calibrated Steel',
    duration: '60 - 75 MIN',
    intensity: 'High / Extreme',
    desc: 'Periodized barbell programming focused on maximal force production across squat, bench, and deadlift. Built for raw structural density, neural drive, and progressive overload.',
    focusPoints: [
      'Velocity-Based Barbell Tracking',
      'Posterior Chain & Kinetic Power Transfer',
      'Advanced Biomechanical Video Screening',
      'CNS Fatigue Management & Deload Cycles'
    ],
    idealFor: 'Powerlifters, strength athletes, and combat competitors seeking pure explosive kinetic mass.'
  },
  {
    id: 'boxing',
    category: 'boxing',
    title: 'Boxing Fundamentals & Ring Tactics',
    subtitle: 'Pugilistic Mechanics, Defense & Kinetic Chains',
    image: '/images/gym/programs/program-boxing-fundamentals.webp',
    alt: 'Athletes working with heavy dumbbells and cable machines',
    badge: 'Championship Ring Standard',
    duration: '60 MIN',
    intensity: 'High Kinetic',
    desc: 'Master the science of the sweet science. Footwork angles, defensive head movement, heavy bag combinations, and mitt drills taught by seasoned corner-men and professional fighters.',
    focusPoints: [
      'Stance Transition, Angles & Lateral Pivot Geometry',
      'Punch Velocity, Kinetic Chain Impact & Recovery',
      'Slipping, Rolling & Counter-Punching Trajectories',
      'Technical Sparring Under Regulated Corner Supervision'
    ],
    idealFor: 'Aspiring fighters, tactical athletes, and anyone demanding high-level boxing technical competence.'
  },
  {
    id: 'conditioning',
    category: 'conditioning',
    title: 'High-Intensity Conditioning',
    subtitle: 'Anaerobic Threshold & Engine Building',
    image: '/images/gym/programs/program-metabolic-conditioning.webp',
    alt: 'Athletic training floor with heavy battle ropes and air bikes',
    badge: 'Metabolic Peak Output',
    duration: '45 MIN',
    intensity: 'Maximum Effort',
    desc: 'Curved runners, Concept2 rowers, assault bikes, heavy battle ropes, and prowler sleds arranged in ruthless interval protocols. Shatter your VO2 max ceiling and forge mental stamina.',
    focusPoints: [
      'Heart Rate Zone 4/5 Interval Thresholds',
      'Lactate Clearance & Fast-Twitch Energy Systems',
      'Sled Pushes, Battle Ropes & Assault Ergometers',
      'Biometric Telemetry Telemetry Monitoring'
    ],
    idealFor: 'Athletes wanting an unbreakable gas tank and relentless physical endurance under pressure.'
  },
  {
    id: 'sparring',
    category: 'boxing',
    title: 'Championship Camp Sparring',
    subtitle: 'Full-Gear Tactical Arena Simulation',
    image: '/images/gym/programs/program-championship-camp.webp',
    alt: 'Master combat conditioning coach coaching a fighter 1-on-1 with focus mitts',
    badge: 'Pro Fight Camp Tier',
    duration: '75 MIN',
    intensity: 'Combat Live',
    desc: 'Controlled, full-gear sparring inside the elevated 20ft championship ring. Corner-men call tactical adjustments in real-time, analyzing timing, distance management, and ring control.',
    focusPoints: [
      '16oz Glove & Full Headgear Protocol Required',
      'Referee & Head Coach Controlled Ring Environment',
      'Live Round Clock (3 Min Work / 1 Min Rest)',
      'Biometric Telemetry Post-Fight Debrief'
    ],
    idealFor: 'Advanced competitors, amateur tournament fighters, and experienced combat athletes.'
  }
];

const scheduleData = {
  Mon: [
    { time: '06:00 - 07:15', title: 'Heavy Barbell Strength', coach: 'Sarah Jenkins', room: 'Strength Zone', spots: '4 spots left', category: 'strength' },
    { time: '08:00 - 09:00', title: 'Boxing Strike Mechanics', coach: 'Viktor Kovalev', room: 'Combat Arena', spots: '2 spots left', category: 'boxing' },
    { time: '17:30 - 18:15', title: 'Metabolic Conditioning', coach: 'Damon Cross', room: 'Turf Track', spots: 'Filling Fast', category: 'conditioning' },
    { time: '19:00 - 20:15', title: 'Technical Ring Sparring', coach: 'Viktor Kovalev', room: 'Ring 1', spots: 'Members Only', category: 'boxing' },
  ],
  Tue: [
    { time: '06:30 - 07:30', title: 'VO2 Max Engine Protocol', coach: 'Damon Cross', room: 'Turf Track', spots: '5 spots left', category: 'conditioning' },
    { time: '09:00 - 10:15', title: 'Hypertrophy & Kinetic Drive', coach: 'Sarah Jenkins', room: 'Strength Zone', spots: 'Available', category: 'strength' },
    { time: '18:00 - 19:00', title: 'Focus Mitt Combos & Angles', coach: 'Viktor Kovalev', room: 'Combat Arena', spots: '1 spot left', category: 'boxing' },
  ],
  Wed: [
    { time: '06:00 - 07:15', title: 'Heavy Deadlift & Pulls', coach: 'Sarah Jenkins', room: 'Strength Zone', spots: 'Available', category: 'strength' },
    { time: '08:00 - 09:00', title: 'Footwork & Defensive Angles', coach: 'Viktor Kovalev', room: 'Ring 1', spots: 'Available', category: 'boxing' },
    { time: '17:30 - 18:15', title: 'Prowler Sleds & Anaerobic Ropes', coach: 'Damon Cross', room: 'Turf Track', spots: 'Full (Waitlist)', category: 'conditioning' },
  ],
  Thu: [
    { time: '07:00 - 08:00', title: 'Boxing Slip & Counter Drills', coach: 'Viktor Kovalev', room: 'Combat Arena', spots: 'Available', category: 'boxing' },
    { time: '18:00 - 19:15', title: 'Olympic Squat & Kinetic Drive', coach: 'Sarah Jenkins', room: 'Strength Zone', spots: '3 spots left', category: 'strength' },
    { time: '19:30 - 20:30', title: 'Recovery Hydro & Mobility', coach: 'Damon Cross', room: 'Recovery Suite', spots: 'Unlimited', category: 'recovery' },
  ],
  Fri: [
    { time: '06:00 - 07:00', title: 'Metabolic Conditioning Peak', coach: 'Damon Cross', room: 'Turf Track', spots: '2 spots left', category: 'conditioning' },
    { time: '08:00 - 09:15', title: 'Power Output & CNS Max', coach: 'Sarah Jenkins', room: 'Strength Zone', spots: 'Available', category: 'strength' },
    { time: '18:00 - 19:30', title: 'Friday Night Fight Simulation', coach: 'Viktor Kovalev', room: 'Main Ring', spots: 'Invite / Regulated', category: 'boxing' },
  ],
  Sat: [
    { time: '08:00 - 09:30', title: 'Open Combat Sparring & Bags', coach: 'Viktor & Sarah', room: 'All Arena', spots: 'Open Access', category: 'all' },
    { time: '10:00 - 11:30', title: 'Heavy Iron Masterclass', coach: 'Sarah Jenkins', room: 'Strength Zone', spots: '6 spots left', category: 'strength' },
  ],
  Sun: [
    { time: '09:00 - 11:00', title: 'Active Regeneration & Cold Plunge', coach: 'Damon Cross', room: 'Recovery Suite', spots: 'Open All Day', category: 'recovery' },
  ]
};

const faqs = [
  {
    q: 'Can beginners join the combat or strength programs?',
    a: 'Absolutely. Every program features structured progressive scaling. Our coaches assess your baseline movement mechanics and ensure you master proper form and punch execution before increasing load or intensity.'
  },
  {
    q: 'Do I need my own boxing gloves and wraps?',
    a: 'Hand wraps are mandatory for safety and available at the front desk. We provide sterilized training gloves for introductory sessions, but recommend investing in personal 14oz or 16oz gloves for consistent training.'
  },
  {
    q: 'Is sparring required in the boxing program?',
    a: 'No. Technical bag work, focus mitt drills, and defensive footwork do not involve head strikes. Sparring is strictly optional and restricted to controlled sessions with mandatory headgear, mouthguard, and coach approval.'
  },
  {
    q: 'Can I combine multiple disciplines during my membership cycle?',
    a: 'Yes. All Knockout Training memberships grant access across both combat sports and strength sectors, allowing you to develop true multidimensional athletic performance.'
  }
];

export default function ProgramsPage() {
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [selectedDay, setSelectedDay] = useState('Mon');
  const [openFaq, setOpenFaq] = useState(0);

  const filteredPrograms =
    selectedCategory === 'all'
      ? programsList
      : programsList.filter((p) => p.category === selectedCategory);

  return (
    <div className="w-full flex flex-col bg-background text-on-background">
      {/* =========================================================================
          SECTION 1: HERO
      ========================================================================= */}
      <section className="relative w-full overflow-hidden bg-surface-container-lowest py-space-2xl md:py-space-3xl">
        <div className="absolute -top-32 -left-20 w-96 h-96 rounded-full bg-primary-container/10 blur-[120px] pointer-events-none" />
        <div className="absolute top-1/2 -right-24 w-80 h-80 rounded-full bg-secondary-container/10 blur-[100px] pointer-events-none" />

        <div className="w-full max-w-[1440px] mx-auto px-margin-mobile md:px-margin relative z-10">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-space-xl">
            <div className="max-w-3xl">
              <div className="inline-flex items-center gap-space-xs px-space-sm py-1 bg-surface-container rounded mb-space-md border border-surface-container-high/40">
                <span className="w-2 h-2 rounded-full bg-primary-container animate-pulse" />
                <span className="font-heading text-xs uppercase tracking-widest text-primary-fixed font-semibold">
                  CHAMPIONSHIP DISCIPLINE CODES
                </span>
              </div>
              <h1 className="font-heading text-3xl sm:text-5xl md:text-6xl lg:text-7xl uppercase text-on-surface tracking-tight leading-none mb-space-md font-bold break-words">
                CHOOSE YOUR BATTLEFIELD. <br />
                <span className="text-primary-container">MASTER YOUR CRAFT.</span>
              </h1>
              <p className="font-sans text-base sm:text-lg text-on-surface-variant max-w-2xl leading-relaxed">
                Four battle-tested curriculums forged for combat fighters, powerlifters, and high-performance athletes. No fluff, no fitness fads—pure execution.
              </p>
            </div>

            {/* Filter buttons */}
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setSelectedCategory('all')}
                className={`px-4 py-2 rounded font-heading text-xs uppercase tracking-wider transition-all ${
                  selectedCategory === 'all'
                    ? 'bg-primary-container text-on-primary-container font-bold shadow-[0_0_15px_rgba(227,27,35,0.4)]'
                    : 'bg-surface-container text-on-surface-variant hover:text-on-surface'
                }`}
              >
                All Programs
              </button>
              <button
                type="button"
                onClick={() => setSelectedCategory('boxing')}
                className={`px-4 py-2 rounded font-heading text-xs uppercase tracking-wider transition-all ${
                  selectedCategory === 'boxing'
                    ? 'bg-primary-container text-on-primary-container font-bold shadow-[0_0_15px_rgba(227,27,35,0.4)]'
                    : 'bg-surface-container text-on-surface-variant hover:text-on-surface'
                }`}
              >
                Combat & Boxing
              </button>
              <button
                type="button"
                onClick={() => setSelectedCategory('strength')}
                className={`px-4 py-2 rounded font-heading text-xs uppercase tracking-wider transition-all ${
                  selectedCategory === 'strength'
                    ? 'bg-primary-container text-on-primary-container font-bold shadow-[0_0_15px_rgba(227,27,35,0.4)]'
                    : 'bg-surface-container text-on-surface-variant hover:text-on-surface'
                }`}
              >
                Heavy Iron
              </button>
              <button
                type="button"
                onClick={() => setSelectedCategory('conditioning')}
                className={`px-4 py-2 rounded font-heading text-xs uppercase tracking-wider transition-all ${
                  selectedCategory === 'conditioning'
                    ? 'bg-primary-container text-on-primary-container font-bold shadow-[0_0_15px_rgba(227,27,35,0.4)]'
                    : 'bg-surface-container text-on-surface-variant hover:text-on-surface'
                }`}
              >
                Conditioning
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* =========================================================================
          SECTION 2: DETAILED PROGRAM CARDS
      ========================================================================= */}
      <section className="w-full max-w-[1440px] mx-auto px-margin-mobile md:px-margin py-space-2xl">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-gutter" id="programs-grid">
          {filteredPrograms.map((prog) => (
            <article
              key={prog.id}
              className="flex flex-col justify-between bg-surface-container-low rounded-xl overflow-hidden shadow-xl border border-surface-container-high/40 hover:border-primary-container/40 transition-all duration-300 group"
            >
              <div>
                <div className="relative h-56 sm:h-72 w-full overflow-hidden bg-surface-container-highest">
                  <img
                    src={prog.image}
                    alt={prog.alt}
                    className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-surface-container-low via-surface-container-low/40 to-transparent" />
                  <div className="absolute top-3 left-3 sm:top-4 sm:left-4 flex gap-2">
                    <span className="px-2.5 sm:px-3 py-1 rounded bg-primary-container text-on-primary-container font-heading text-[10px] uppercase font-bold tracking-wider">
                      {prog.badge}
                    </span>
                  </div>
                  <div className="absolute bottom-3 left-3 right-3 sm:bottom-4 sm:left-4 sm:right-4 flex flex-wrap items-center justify-between gap-2 text-xs font-heading uppercase tracking-wider text-on-surface">
                    <div className="flex items-center gap-1.5 bg-surface-container-high/80 px-2.5 py-1 rounded backdrop-blur-md">
                      <Clock className="w-3.5 h-3.5 text-primary-container shrink-0" />
                      <span>{prog.duration}</span>
                    </div>
                    <div className="flex items-center gap-1.5 bg-surface-container-high/80 px-2.5 py-1 rounded backdrop-blur-md">
                      <Flame className="w-3.5 h-3.5 text-primary-container shrink-0" />
                      <span>{prog.intensity}</span>
                    </div>
                  </div>
                </div>

                <div className="p-5 sm:p-space-lg md:p-space-xl flex flex-col gap-space-md">
                  <div>
                    <span className="font-heading text-xs uppercase tracking-widest text-primary-container font-semibold block">
                      {prog.subtitle}
                    </span>
                    <h3 className="font-heading text-2xl md:text-3xl uppercase text-on-surface font-bold mt-1">
                      {prog.title}
                    </h3>
                  </div>

                  <p className="font-sans text-sm text-on-surface-variant leading-relaxed">
                    {prog.desc}
                  </p>

                  <div className="pt-space-xs">
                    <span className="font-heading text-xs uppercase tracking-wider text-on-surface font-semibold block mb-2">
                      Key Technical Focus:
                    </span>
                    <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {prog.focusPoints.map((fp, i) => (
                        <li key={i} className="flex items-start gap-2 text-xs font-sans text-tertiary-fixed">
                          <CheckCircle2 className="w-3.5 h-3.5 text-primary-container shrink-0 mt-0.5" />
                          <span>{fp}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="p-3 rounded bg-surface-container border border-surface-container-high/40 text-xs font-sans text-on-surface-variant">
                    <strong className="text-on-surface font-semibold font-heading uppercase tracking-wider mr-1">
                      Ideal For:
                    </strong>
                    {prog.idealFor}
                  </div>
                </div>
              </div>

              <div className="p-5 sm:p-space-lg md:p-space-xl pt-4 border-t border-surface-container-high/30 mt-2 flex flex-wrap items-center justify-between gap-3">
                <Link
                  to="/membership"
                  className="px-6 py-2.5 rounded bg-primary-container text-on-primary-container font-heading text-xs uppercase tracking-wider font-bold hover:bg-[#ff343b] transition-all"
                >
                  Join This Program
                </Link>
                <a
                  href="#arena-schedule"
                  className="flex items-center gap-1 text-xs font-heading uppercase tracking-wider text-on-surface-variant hover:text-on-surface transition-colors font-semibold"
                >
                  <span>View Timetable</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </a>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* =========================================================================
          SECTION 3: ARENA CLASS SCHEDULE
      ========================================================================= */}
      <section className="w-full bg-surface-container-low py-space-3xl relative border-t border-surface-container-high/40" id="arena-schedule">
        <div className="w-full max-w-[1440px] mx-auto px-margin-mobile md:px-margin">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-space-md mb-space-xl">
            <div>
              <span className="font-heading text-xs uppercase tracking-widest text-primary-container font-bold">
                GRID DISPATCH
              </span>
              <h2 className="font-heading text-3xl sm:text-4xl uppercase text-on-surface tracking-tight font-bold mt-1">
                Arena Class Schedule
              </h2>
              <p className="font-sans text-sm text-on-surface-variant max-w-xl mt-1 leading-relaxed">
                Live occupancy tracking. Filter by day to secure your combat training slot.
              </p>
            </div>

            {/* Day Selector Segmented Control */}
            <div className="flex items-center overflow-x-auto max-w-full pb-2 md:pb-0 gap-1 bg-surface-container p-1 rounded-lg border border-surface-container-high/40">
              {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((day) => (
                <button
                  key={day}
                  type="button"
                  onClick={() => setSelectedDay(day)}
                  className={`px-3 sm:px-3.5 py-2 rounded font-heading text-xs uppercase tracking-wider transition-all font-semibold shrink-0 ${
                    selectedDay === day
                      ? 'bg-primary-container text-on-primary-container shadow'
                      : 'text-on-surface-variant hover:text-on-surface'
                  }`}
                >
                  {day}
                </button>
              ))}
            </div>
          </div>

          {/* Schedule Table */}
          <div className="bg-surface-container rounded-xl overflow-hidden border border-surface-container-high/40">
            <div className="divide-y divide-surface-container-high/40">
              {(scheduleData[selectedDay] || []).map((session, idx) => (
                <div
                  key={idx}
                  className="p-space-md md:p-space-lg flex flex-col sm:flex-row sm:items-center justify-between gap-space-md hover:bg-surface-container-high/40 transition-colors"
                >
                  <div className="flex flex-col sm:flex-row sm:items-center gap-space-md md:gap-space-xl">
                    <div className="flex items-center gap-2 text-primary-container font-heading text-base font-bold min-w-[140px]">
                      <Clock className="w-4 h-4" />
                      <span>{session.time}</span>
                    </div>
                    <div>
                      <h4 className="font-heading text-lg uppercase text-on-surface font-bold">
                        {session.title}
                      </h4>
                      <p className="font-sans text-xs text-on-surface-variant">
                        Coach: <span className="text-on-surface font-medium">{session.coach}</span> &bull; {session.room}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center justify-between sm:justify-end gap-space-md">
                    <span className="font-heading text-xs uppercase tracking-wider text-on-surface-variant font-medium">
                      {session.spots}
                    </span>
                    <Link
                      to="/membership"
                      className="px-4 py-2 rounded bg-surface-container-highest border border-surface-container-high font-heading text-xs uppercase tracking-wider text-on-surface hover:bg-primary-container hover:text-on-primary-container hover:border-primary-container transition-all font-semibold"
                    >
                      Book Slot
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* =========================================================================
          SECTION 4: PROGRESSION METRIC ARCHITECTURE
      ========================================================================= */}
      <section className="w-full max-w-[1440px] mx-auto px-margin-mobile md:px-margin py-space-3xl">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter items-center bg-surface-container-low p-space-lg md:p-space-2xl rounded-2xl border border-surface-container-high/40">
          <div className="lg:col-span-5 flex flex-col gap-space-md">
            <span className="font-heading text-xs text-primary-container uppercase tracking-widest font-bold">
              DATA-DRIVEN METHODOLOGY
            </span>
            <h2 className="font-heading text-3xl sm:text-4xl uppercase text-on-surface tracking-tight font-bold">
              PROGRESSION METRIC ARCHITECTURE
            </h2>
            <p className="font-sans text-sm sm:text-base text-on-surface-variant leading-relaxed">
              We don't guess; we quantify. Every discipline at KNOCKOUT TRAINING connects with biometric telemetry and progressive overload tracking to ensure peak athletic outcome.
            </p>
            <div className="flex items-center gap-space-md pt-2">
              <Link
                to="/membership"
                className="inline-flex items-center gap-2 px-6 py-3 rounded bg-primary-container text-on-primary-container font-heading text-xs uppercase tracking-wider font-bold hover:bg-[#ff343b] transition-all"
              >
                <span>Enroll in Next Cycle</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>

          <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-space-md">
            <div className="p-space-md bg-surface-container rounded-xl border border-surface-container-high/40">
              <div className="w-10 h-10 rounded bg-primary-container/20 flex items-center justify-center text-primary-container mb-3">
                <Target className="w-5 h-5" />
              </div>
              <h4 className="font-heading text-base uppercase text-on-surface font-bold mb-1">
                Biomechanical Screening
              </h4>
              <p className="font-sans text-xs text-on-surface-variant leading-relaxed">
                Initial joint mobility and kinetic chain video assessment to identify asymmetries and prevent injury.
              </p>
            </div>

            <div className="p-space-md bg-surface-container rounded-xl border border-surface-container-high/40">
              <div className="w-10 h-10 rounded bg-primary-container/20 flex items-center justify-center text-primary-container mb-3">
                <Activity className="w-5 h-5" />
              </div>
              <h4 className="font-heading text-base uppercase text-on-surface font-bold mb-1">
                Velocity & Impact Tracking
              </h4>
              <p className="font-sans text-xs text-on-surface-variant leading-relaxed">
                Accelerometer-calibrated sensors to measure punching acceleration and barbell concentric bar speed.
              </p>
            </div>

            <div className="p-space-md bg-surface-container rounded-xl border border-surface-container-high/40">
              <div className="w-10 h-10 rounded bg-primary-container/20 flex items-center justify-center text-primary-container mb-3">
                <Zap className="w-5 h-5" />
              </div>
              <h4 className="font-heading text-base uppercase text-on-surface font-bold mb-1">
                Lactate & VO2 Optimization
              </h4>
              <p className="font-sans text-xs text-on-surface-variant leading-relaxed">
                Structured interval conditioning targeting anaerobic threshold expansion for endurance athletes.
              </p>
            </div>

            <div className="p-space-md bg-surface-container rounded-xl border border-surface-container-high/40">
              <div className="w-10 h-10 rounded bg-primary-container/20 flex items-center justify-center text-primary-container mb-3">
                <Shield className="w-5 h-5" />
              </div>
              <h4 className="font-heading text-base uppercase text-on-surface font-bold mb-1">
                CNS Recovery Index
              </h4>
              <p className="font-sans text-xs text-on-surface-variant leading-relaxed">
                Cold plunge hydrotherapy paired with biometric deload protocols to prevent overreaching burnout.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* =========================================================================
          SECTION 5: FAQ
      ========================================================================= */}
      <section className="w-full max-w-[1440px] mx-auto px-margin-mobile md:px-margin py-space-2xl border-t border-surface-container-high/40">
        <div className="flex flex-col items-center text-center max-w-2xl mx-auto mb-space-2xl">
          <span className="font-heading text-xs uppercase tracking-widest text-primary-container font-bold">
            INTEL & PREPARATION
          </span>
          <h2 className="font-heading text-3xl sm:text-4xl uppercase text-on-surface tracking-tight font-bold mt-1">
            Frequently Asked Questions
          </h2>
          <p className="font-sans text-sm text-on-surface-variant mt-space-xs">
            Everything you need to know before stepping foot on the training floor.
          </p>
        </div>

        <div className="max-w-3xl mx-auto space-y-space-sm">
          {faqs.map((faq, idx) => (
            <div
              key={idx}
              className="bg-surface-container-low rounded-xl overflow-hidden border border-surface-container-high/40"
            >
              <button
                type="button"
                onClick={() => setOpenFaq(openFaq === idx ? -1 : idx)}
                className="w-full p-space-md text-left flex items-center justify-between gap-4 font-heading text-base uppercase text-on-surface font-bold hover:text-primary-container transition-colors"
              >
                <span>{faq.q}</span>
                {openFaq === idx ? (
                  <ChevronUp className="w-5 h-5 text-primary-container shrink-0" />
                ) : (
                  <ChevronDown className="w-5 h-5 text-on-surface-variant shrink-0" />
                )}
              </button>
              {openFaq === idx && (
                <div className="px-space-md pb-space-md font-sans text-xs sm:text-sm text-on-surface-variant leading-relaxed border-t border-surface-container-high/30 pt-3">
                  {faq.a}
                </div>
              )}
            </div>
          ))}
        </div>
      </section>

      {/* =========================================================================
          SECTION 6: NOT SURE WHICH PROGRAM FITS? (FINAL CTA)
      ========================================================================= */}
      <section className="w-full bg-surface-container-low py-space-3xl border-t border-surface-container-high/40">
        <div className="w-full max-w-[1440px] mx-auto px-margin-mobile md:px-margin text-center">
          <div className="max-w-3xl mx-auto flex flex-col items-center gap-space-sm">
            <span className="font-heading text-xs uppercase tracking-widest text-primary-container font-bold">
              Personalized Assessment
            </span>
            <h2 className="font-heading text-2xl sm:text-4xl md:text-5xl uppercase text-on-surface tracking-tight font-bold">
              NOT SURE WHICH PROGRAM FITS?
            </h2>
            <p className="font-sans text-sm sm:text-base text-on-surface-variant max-w-xl leading-relaxed mb-space-md">
              Speak directly with our Master Coaching staff. We&apos;ll run a 15-minute diagnostic on your athletic goals, past training history, and match you to the ideal curriculum.
            </p>
            <div className="flex flex-col sm:flex-row flex-wrap items-center justify-center gap-3 sm:gap-space-md w-full sm:w-auto">
              <Link
                to="/membership"
                className="w-full sm:w-auto h-12 px-8 bg-primary-container text-on-primary-container font-heading text-xs uppercase tracking-wider rounded flex items-center justify-center font-bold shadow-[0_0_20px_rgba(227,27,35,0.4)] hover:bg-[#ff343b] transition-all"
              >
                Enroll Today
              </Link>
              <Link
                to="/contact"
                className="w-full sm:w-auto h-12 px-8 bg-surface-container-highest text-on-surface font-heading text-xs uppercase tracking-wider rounded flex items-center justify-center border border-surface-container-high hover:bg-surface-bright transition-colors font-semibold"
              >
                Schedule Coach Consultation
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
