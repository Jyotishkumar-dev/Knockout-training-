import React from 'react';
import { Link } from 'react-router-dom';
import {
  Shield,
  Zap,
  Award,
  Flame,
  ArrowRight,
  MapPin,
  Clock,
  Phone,
  Mail,
  CheckCircle2,
  Dumbbell
} from 'lucide-react';

const facilities = [
  {
    title: 'Olympic Strength Zone',
    badge: 'Heavy Steel',
    desc: 'Eleiko calibrated competition bumper plates, Texas deadlift bars, and bespoke Rogue monster power cages rated up to 1,500 lbs.',
    image: '/images/gym/about/facility-olympic-zone.webp'
  },
  {
    title: 'The Iron Cavern',
    badge: 'Hypertrophy Sector',
    desc: 'Dual cable crossover columns, plate-loaded Iso-Lateral hammer strength machines, and dumbbells up to 150 lbs.',
    image: '/images/gym/about/facility-iron-cavern.webp'
  },
  {
    title: 'Combat Arena & Rings',
    badge: 'Full Canvas',
    desc: '20ft elevated competition boxing ring, 30 heavy tear-drop & banana leather bags, speed bags, and slip walls.',
    image: '/images/gym/about/facility-combat-arena.webp'
  },
  {
    title: '50m Sprint Turf Track',
    badge: 'Metabolic Sector',
    desc: 'Prowler sled lanes, sprint lanes, Concept2 rowers, ski ergs, and Rogue echo assault bikes for explosive anaerobic output.',
    image: '/images/gym/about/facility-sprint-turf.webp'
  },
  {
    title: 'Cryo & Hydro Recovery Suite',
    badge: 'Regeneration',
    desc: 'Sub-zero stainless steel cold immersion tubs at 3°C and Finnish cedar dry infrared saunas for central nervous recovery.',
    image: '/images/gym/about/facility-cryo-recovery.webp'
  }
];

const trainers = [
  {
    name: 'Viktor Kovalev',
    role: 'Head Combat Director & Master Corner-Man',
    credentials: 'Ex-National Champion & 14-Year Pro Coach',
    desc: 'Specializes in kinetic striking chains, head movement biomechanics, and championship camp fight preparation.',
    image: '/images/gym/trainers/viktor-kovalev.webp'
  },
  {
    name: 'Sarah Jenkins',
    role: 'Director of Strength & Conditioning',
    credentials: 'CSCS & Master of Sports Physiology',
    desc: 'Leads periodized barbell strength cycles, Olympic weightlifting technique, and neuromuscular power progression.',
    image: '/images/gym/trainers/sarah-jenkins.webp'
  },
  {
    name: 'Damon Cross',
    role: 'Head of Biometrics & Recovery Science',
    credentials: 'FMS Certified & Elite Human Performance Specialist',
    desc: 'Designs VO2 max protocols, metabolic conditioning, and cold immersion adaptation cycles for combat endurance.',
    image: '/images/gym/trainers/damon-cross.webp'
  }
];

export default function AboutPage() {
  return (
    <div className="w-full flex flex-col bg-background text-on-background">
      {/* =========================================================================
          SECTION 1: HERO / BANNER
      ========================================================================= */}
      <section className="relative w-full overflow-hidden bg-surface-container-lowest py-space-3xl md:py-32">
        <div className="absolute -top-32 -left-20 w-96 h-96 bg-primary-container/20 rounded-full blur-[140px] pointer-events-none" />
        <div className="absolute top-1/2 -right-32 w-[30rem] h-[30rem] bg-primary-container/10 rounded-full blur-[160px] pointer-events-none" />

        <div className="w-full max-w-[1440px] mx-auto px-margin-mobile md:px-margin relative z-10">
          <div className="flex flex-col max-w-4xl">
            <div className="flex items-center gap-space-sm mb-space-md">
              <span className="inline-block w-2.5 h-2.5 rounded-full bg-primary-container animate-pulse" />
              <span className="font-heading text-xs uppercase tracking-widest text-primary font-semibold">
                Est. 2014 &bull; Central Compound
              </span>
            </div>

            <h1 className="font-heading text-4xl sm:text-6xl md:text-7xl lg:text-8xl uppercase text-on-surface tracking-tight font-bold mb-space-md leading-[0.95] break-words">
              WE DON&apos;T DO <span className="text-primary-container">AVERAGE.</span>
            </h1>

            <p className="font-sans text-sm sm:text-lg md:text-xl text-tertiary-fixed max-w-2xl leading-relaxed">
              Founded on the principles of iron, relentless grit, and uncompromised athletic science. We built an unapologetic arena for those who refuse complacency and choose to conquer their limits daily.
            </p>

            {/* Metric Stat Strip */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-space-md mt-space-xl sm:mt-space-2xl pt-space-md sm:pt-space-lg">
              <div className="p-3.5 sm:p-space-md bg-surface-container-low rounded-xl border border-surface-container-high/40">
                <span className="font-heading text-2xl sm:text-3xl md:text-4xl font-bold text-on-surface leading-none block">
                  25,000
                </span>
                <span className="font-heading text-[10px] sm:text-[11px] uppercase tracking-wider text-on-surface-variant block mt-1.5 font-semibold">
                  SQ FT Arena Floor
                </span>
              </div>

              <div className="p-3.5 sm:p-space-md bg-surface-container-low rounded-xl border border-surface-container-high/40">
                <span className="font-heading text-2xl sm:text-3xl md:text-4xl font-bold text-primary-container leading-none block">
                  30+
                </span>
                <span className="font-heading text-[10px] sm:text-[11px] uppercase tracking-wider text-on-surface-variant block mt-1.5 font-semibold">
                  Pro Heavy Bags
                </span>
              </div>

              <div className="p-3.5 sm:p-space-md bg-surface-container-low rounded-xl border border-surface-container-high/40">
                <span className="font-heading text-2xl sm:text-3xl md:text-4xl font-bold text-on-surface leading-none block">
                  15,000+
                </span>
                <span className="font-heading text-[10px] sm:text-[11px] uppercase tracking-wider text-on-surface-variant block mt-1.5 font-semibold">
                  Athletes Transformed
                </span>
              </div>

              <div className="p-3.5 sm:p-space-md bg-surface-container-low rounded-xl border border-surface-container-high/40">
                <span className="font-heading text-2xl sm:text-3xl md:text-4xl font-bold text-primary-container leading-none block">
                  100%
                </span>
                <span className="font-heading text-[10px] sm:text-[11px] uppercase tracking-wider text-on-surface-variant block mt-1.5 font-semibold">
                  Commitment to Iron
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* =========================================================================
          SECTION 2: GENESIS & STORY
      ========================================================================= */}
      <section className="w-full py-space-3xl bg-surface border-t border-surface-container-high/30">
        <div className="w-full max-w-[1440px] mx-auto px-margin-mobile md:px-margin">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-space-xl items-center">
            {/* Story Text */}
            <div className="lg:col-span-6 flex flex-col gap-space-md">
              <div className="flex items-center gap-space-xs">
                <span className="font-heading text-xs uppercase tracking-widest text-primary-container font-semibold">
                  01 / GENESIS
                </span>
                <div className="h-0.5 w-12 bg-primary-container" />
              </div>

              <h2 className="font-heading text-2xl sm:text-4xl lg:text-5xl uppercase text-on-surface tracking-wide font-bold leading-tight">
                FROM A TWO-CAR GARAGE TO A 25,000 SQ FT CATHEDRAL
              </h2>

              <p className="font-sans text-sm sm:text-base text-tertiary-fixed leading-relaxed">
                In 2014, Knockout Training opened inside a grease-stained auto garage equipped with two dented squat stands, a taped-together heavy bag, and an unyielding commitment to physical mastery. We weren&apos;t seeking mass-market appeal; we sought fighters, powerlifters, and athletes who took pride in calloused hands and blood-and-sweat grit.
              </p>

              <p className="font-sans text-sm sm:text-base text-on-surface-variant leading-relaxed">
                Over a decade later, our facility has grown into a multi-discipline compound spanning Olympic powerlifting platforms, high-contrast boxing rings, biomechanical testing labs, and recovery hydrotherapy suites. Our location grew; our ethos remained unshakeable.
              </p>

              <div className="flex flex-wrap items-center gap-4 sm:gap-space-lg pt-space-sm">
                <div>
                  <span className="font-heading text-xs uppercase text-on-surface-variant tracking-wider block">
                    Established
                  </span>
                  <span className="font-heading text-xl sm:text-2xl font-bold text-on-surface">2014</span>
                </div>
                <div className="hidden sm:block h-8 w-px bg-surface-container-high" />
                <div>
                  <span className="font-heading text-xs uppercase text-on-surface-variant tracking-wider block">
                    Facility Dimensions
                  </span>
                  <span className="font-heading text-xl sm:text-2xl font-bold text-on-surface">25,000 SQ FT</span>
                </div>
                <div className="hidden sm:block h-8 w-px bg-surface-container-high" />
                <div>
                  <span className="font-heading text-xs uppercase text-on-surface-variant tracking-wider block">
                    Fighter Certifications
                  </span>
                  <span className="font-heading text-xl sm:text-2xl font-bold text-primary-container">PRO / CSCS</span>
                </div>
              </div>
            </div>

            {/* Story Image */}
            <div className="lg:col-span-6 relative">
              <div className="relative rounded-2xl overflow-hidden shadow-2xl border border-surface-container-high/60 group">
                <img
                  src="/images/gym/about/about-philosophy-boxer.webp"
                  alt="High contrast photograph of an athletic boxer with wrapped hands"
                  className="w-full h-72 sm:h-[450px] md:h-[520px] object-cover group-hover:scale-105 transition-transform duration-700"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-background via-transparent to-transparent opacity-80" />
                <div className="absolute bottom-3 left-3 right-3 sm:bottom-6 sm:left-6 sm:right-6 p-3 sm:p-4 rounded-xl bg-surface-container-low/90 backdrop-blur-md border border-surface-container-high">
                  <span className="font-heading text-[10px] sm:text-xs uppercase tracking-widest text-primary-container font-semibold block">
                    Core Philosophy
                  </span>
                  <span className="font-heading text-sm sm:text-base uppercase text-on-surface font-semibold">
                    &ldquo;Strength is not given. It is torn from the resistance.&rdquo;
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* =========================================================================
          SECTION 3: MISSION STATEMENT (PULL QUOTE)
      ========================================================================= */}
      <section className="w-full py-space-2xl bg-surface-container-lowest border-y border-surface-container-high/40">
        <div className="w-full max-w-[1440px] mx-auto px-margin-mobile md:px-margin text-center">
          <div className="max-w-4xl mx-auto flex flex-col items-center gap-space-sm">
            <span className="font-heading text-xs uppercase tracking-widest text-primary-container font-semibold">
              The Knockout Creed
            </span>
            <blockquote className="font-heading text-2xl sm:text-3xl md:text-4xl uppercase text-on-surface tracking-wide leading-snug font-bold">
              &ldquo;To forge physical resilience, unshakeable mental fortitude, and peak athletic longevity for every individual who steps through our doors.&rdquo;
            </blockquote>
            <span className="font-sans text-xs text-on-surface-variant mt-2 uppercase tracking-widest font-semibold">
              Knockout Training Manifesto &bull; Central Compound
            </span>
          </div>
        </div>
      </section>

      {/* =========================================================================
          SECTION 4: WHY WE ARE DIFFERENT (CORE PILLARS)
      ========================================================================= */}
      <section className="w-full py-space-3xl bg-surface">
        <div className="w-full max-w-[1440px] mx-auto px-margin-mobile md:px-margin">
          <div className="flex flex-col mb-space-2xl text-center max-w-2xl mx-auto">
            <span className="font-heading text-xs uppercase tracking-widest text-primary-container font-semibold mb-space-xs">
              02 / FOUNDATIONAL PILLARS
            </span>
            <h2 className="font-heading text-3xl sm:text-4xl lg:text-5xl uppercase text-on-surface tracking-wide font-bold">
              WHY WE ARE DIFFERENT
            </h2>
            <p className="font-sans text-sm sm:text-base text-on-surface-variant mt-space-xs leading-relaxed">
              Commercial gyms rent access to machines. We cultivate an environment calibrated strictly for transformation.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-gutter">
            <div className="p-space-lg bg-surface-container rounded-xl flex flex-col justify-between border border-surface-container-high/40 hover:border-primary-container/40 transition-all">
              <div>
                <div className="w-12 h-12 rounded bg-surface-container-high flex items-center justify-center text-primary-container mb-space-md">
                  <Shield className="w-6 h-6" />
                </div>
                <h3 className="font-heading text-xl uppercase text-on-surface mb-space-xs font-semibold">
                  Biomechanical Precision
                </h3>
                <p className="font-sans text-xs sm:text-sm text-on-surface-variant leading-relaxed">
                  We reject sloppy volume. Every movement pattern is screened and refined to build maximal athletic output without destroying your joints.
                </p>
              </div>
              <div className="mt-space-md pt-space-xs text-[11px] font-heading uppercase text-primary-container tracking-wider">
                Joint Integrity First
              </div>
            </div>

            <div className="p-space-lg bg-surface-container rounded-xl flex flex-col justify-between border border-surface-container-high/40 hover:border-primary-container/40 transition-all">
              <div>
                <div className="w-12 h-12 rounded bg-surface-container-high flex items-center justify-center text-primary-container mb-space-md">
                  <Flame className="w-6 h-6" />
                </div>
                <h3 className="font-heading text-xl uppercase text-on-surface mb-space-xs font-semibold">
                  The Zero-Ego Standard
                </h3>
                <p className="font-sans text-xs sm:text-sm text-on-surface-variant leading-relaxed">
                  No egos, no posers, no mirror vanity. From day-one beginners to championship title holders, respect is earned through discipline and effort alone.
                </p>
              </div>
              <div className="mt-space-md pt-space-xs text-[11px] font-heading uppercase text-primary-container tracking-wider">
                Relentless Humility
              </div>
            </div>

            <div className="p-space-lg bg-surface-container rounded-xl flex flex-col justify-between border border-surface-container-high/40 hover:border-primary-container/40 transition-all">
              <div>
                <div className="w-12 h-12 rounded bg-surface-container-high flex items-center justify-center text-primary-container mb-space-md">
                  <Zap className="w-6 h-6" />
                </div>
                <h3 className="font-heading text-xl uppercase text-on-surface mb-space-xs font-semibold">
                  Elite Sports Science
                </h3>
                <p className="font-sans text-xs sm:text-sm text-on-surface-variant leading-relaxed">
                  We blend old-school pugilistic grit with heart-rate zone tracking, velocity-based powerlifting, and cold shock protein activation.
                </p>
              </div>
              <div className="mt-space-md pt-space-xs text-[11px] font-heading uppercase text-primary-container tracking-wider">
                Measurable Progression
              </div>
            </div>

            <div className="p-space-lg bg-surface-container rounded-xl flex flex-col justify-between border border-surface-container-high/40 hover:border-primary-container/40 transition-all">
              <div>
                <div className="w-12 h-12 rounded bg-surface-container-high flex items-center justify-center text-primary-container mb-space-md">
                  <Award className="w-6 h-6" />
                </div>
                <h3 className="font-heading text-xl uppercase text-on-surface mb-space-xs font-semibold">
                  True High-Tension Culture
                </h3>
                <p className="font-sans text-xs sm:text-sm text-on-surface-variant leading-relaxed">
                  You are surrounded by people pushing past perceived ceilings. That collective athletic energy lifts your standards higher than you could alone.
                </p>
              </div>
              <div className="mt-space-md pt-space-xs text-[11px] font-heading uppercase text-primary-container tracking-wider">
                Shared Athletic Drive
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* =========================================================================
          SECTION 5: ELITE FACILITIES SHOWCASE
      ========================================================================= */}
      <section className="w-full py-space-3xl bg-surface-container-lowest border-t border-surface-container-high/40">
        <div className="w-full max-w-[1440px] mx-auto px-margin-mobile md:px-margin">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-space-md mb-space-2xl">
            <div>
              <span className="font-heading text-xs uppercase tracking-widest text-primary-container font-semibold">
                03 / THE COMPOUND
              </span>
              <h2 className="font-heading text-3xl sm:text-4xl lg:text-5xl uppercase text-on-surface tracking-wide font-bold mt-1">
                ELITE FACILITIES SHOWCASE
              </h2>
            </div>
            <p className="font-sans text-sm sm:text-base text-on-surface-variant max-w-md leading-relaxed">
              Every square inch designed for athletic excellence. From heavy iron platforms to restorative hydrotherapy suites.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-gutter">
            {facilities.map((fac, idx) => (
              <div
                key={idx}
                className="bg-surface-container-low rounded-xl overflow-hidden flex flex-col group border border-surface-container-high/40 hover:border-primary-container/40 transition-all"
              >
                <div className="relative h-60 overflow-hidden">
                  <img
                    src={fac.image}
                    alt={fac.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-surface-container-low via-transparent to-transparent opacity-90" />
                  <span className="absolute top-4 left-4 px-2.5 py-1 rounded bg-primary-container font-heading text-[10px] uppercase font-bold tracking-wider text-on-primary-container">
                    {fac.badge}
                  </span>
                </div>
                <div className="p-space-lg flex flex-col justify-between flex-grow">
                  <div>
                    <h3 className="font-heading text-xl uppercase text-on-surface mb-2 font-bold group-hover:text-primary-container transition-colors">
                      {fac.title}
                    </h3>
                    <p className="font-sans text-xs sm:text-sm text-on-surface-variant leading-relaxed">
                      {fac.desc}
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* =========================================================================
          SECTION 6: MASTER TRAINING STAFF
      ========================================================================= */}
      <section className="w-full py-space-3xl bg-surface border-t border-surface-container-high/30">
        <div className="w-full max-w-[1440px] mx-auto px-margin-mobile md:px-margin">
          <div className="flex flex-col mb-space-2xl text-center max-w-2xl mx-auto">
            <span className="font-heading text-xs uppercase tracking-widest text-primary-container font-semibold mb-space-xs">
              04 / ELITE MENTORSHIP
            </span>
            <h2 className="font-heading text-3xl sm:text-4xl lg:text-5xl uppercase text-on-surface tracking-wide font-bold">
              MASTER TRAINING STAFF
            </h2>
            <p className="font-sans text-sm sm:text-base text-on-surface-variant mt-space-xs leading-relaxed">
              Every Knockout coach carries national-level competition credentials and certified sports science accreditations. No generic fitness interns.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-space-lg">
            {trainers.map((t, idx) => (
              <div
                key={idx}
                className="bg-surface-container rounded-xl overflow-hidden flex flex-col group border border-surface-container-high/40 hover:border-primary-container/40 transition-all"
              >
                <div className="relative h-80 sm:h-96 w-full overflow-hidden bg-surface-container-high">
                  <img
                    src={t.image}
                    alt={t.name}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-surface-container via-surface-container/20 to-transparent opacity-95" />
                  <div className="absolute bottom-4 left-4 right-4">
                    <span className="font-heading text-[11px] uppercase tracking-wider text-primary-container font-semibold block">
                      {t.credentials}
                    </span>
                    <h3 className="font-heading text-2xl uppercase text-on-surface font-bold">
                      {t.name}
                    </h3>
                    <p className="font-sans text-xs text-on-surface-variant mt-0.5">
                      {t.role}
                    </p>
                  </div>
                </div>

                <div className="p-space-lg flex-grow flex flex-col justify-between">
                  <p className="font-sans text-xs sm:text-sm text-tertiary-fixed leading-relaxed mb-4">
                    {t.desc}
                  </p>
                  <div className="flex items-center gap-2 text-xs font-heading uppercase tracking-wider text-primary-container font-semibold pt-3 border-t border-surface-container-high/40">
                    <CheckCircle2 className="w-4 h-4" />
                    <span>Active Competition Corner</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* =========================================================================
          SECTION 7: THE COMPOUND GROUNDS
      ========================================================================= */}
      <section className="w-full py-space-3xl bg-surface-container-lowest border-t border-surface-container-high/40">
        <div className="w-full max-w-[1440px] mx-auto px-margin-mobile md:px-margin">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-space-xl items-center">
            <div className="lg:col-span-5 flex flex-col gap-space-md">
              <span className="font-heading text-xs uppercase tracking-widest text-primary-container font-semibold">
                05 / CENTRAL FACILITY
              </span>
              <h2 className="font-heading text-3xl sm:text-4xl lg:text-5xl uppercase text-on-surface tracking-wide font-bold">
                THE COMPOUND GROUNDS
              </h2>
              <p className="font-sans text-sm sm:text-base text-tertiary-fixed leading-relaxed">
                Positioned near SAGE University in Indore, our compound operates across two levels of relentless conditioning space, secure parking, and athlete regeneration lounges.
              </p>

              <div className="space-y-space-sm pt-space-sm font-sans text-sm text-on-surface">
                <div className="flex items-center gap-space-sm">
                  <MapPin className="w-5 h-5 text-primary-container shrink-0" />
                  <span>Near SAGE University, Indore, Madhya Pradesh</span>
                </div>
                <div className="flex items-center gap-space-sm">
                  <Clock className="w-5 h-5 text-primary-container shrink-0" />
                  <span>Monday - Saturday: 05:00 - 23:00 &bull; Sunday: 06:00 - 21:00</span>
                </div>
                <div className="flex items-center gap-space-sm">
                  <Mail className="w-5 h-5 text-primary-container shrink-0" />
                  <span className="break-all sm:break-normal">contact@knockouttraining.com</span>
                </div>
              </div>

              <div className="pt-space-md">
                <Link
                  to="/contact"
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-space-xl py-3.5 rounded bg-primary-container text-on-primary-container font-heading text-xs uppercase tracking-wider font-bold hover:bg-[#ff343b] transition-all shadow-[0_0_20px_rgba(227,27,35,0.4)]"
                >
                  <span>Book In-Person Facility Tour</span>
                  <ArrowRight className="w-4 h-4 shrink-0" />
                </Link>
              </div>
            </div>

            {/* Compound Visual / Arena Interior Representation */}
            <div className="lg:col-span-7">
              <div className="w-full h-72 sm:h-96 bg-surface-container rounded-2xl shadow-2xl relative overflow-hidden flex items-end p-5 sm:p-space-lg border border-surface-container-high/60">
                <img
                  src="/images/gym/facilities/panoramic-arena.webp"
                  alt="Knockout Training Arena Floor"
                  className="absolute inset-0 w-full h-full object-cover opacity-60"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-background via-background/40 to-transparent" />
                <div className="relative z-10 flex flex-col gap-1">
                  <span className="font-heading text-xs uppercase tracking-widest text-primary-container font-semibold">
                    Live Arena Status
                  </span>
                  <h4 className="font-heading text-xl uppercase text-on-surface font-bold">
                    Main Arena Open 7 Days / Week
                  </h4>
                  <p className="font-sans text-xs text-on-surface-variant">
                    Ring sparring sessions scheduled daily. Biometric card key access for active members.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* =========================================================================
          SECTION 8: EXPERIENCE THE FACILITY (FINAL CTA)
      ========================================================================= */}
      <section className="w-full py-space-3xl bg-surface relative overflow-hidden border-t border-surface-container-high/30">
        <div className="absolute inset-0 bg-gradient-to-r from-surface-container-lowest via-surface-container to-surface-container-lowest opacity-95" />
        <div className="w-full max-w-[1440px] mx-auto px-margin-mobile md:px-margin relative z-10">
          <div className="max-w-4xl mx-auto text-center flex flex-col items-center">
            <span className="font-heading text-xs uppercase tracking-widest text-primary-container font-semibold mb-space-sm">
              Zero Obligation &bull; Full Access
            </span>
            <h2 className="font-heading text-3xl sm:text-5xl lg:text-6xl uppercase text-on-surface tracking-tight font-bold mb-space-md">
              EXPERIENCE THE FACILITY
            </h2>
            <p className="font-sans text-sm sm:text-lg text-tertiary-fixed max-w-2xl mb-space-xl leading-relaxed">
              Tour the 25,000 sq ft arena, consult 1-on-1 with our Master Coaching staff, and test the recovery suite before committing.
            </p>

            <div className="flex flex-col sm:flex-row flex-wrap items-center justify-center gap-3 sm:gap-space-md w-full sm:w-auto">
              <Link
                to="/membership"
                className="w-full sm:w-auto h-12 sm:h-14 px-6 sm:px-8 bg-primary-container text-on-primary-container font-heading text-sm uppercase tracking-wider rounded flex items-center justify-center font-bold shadow-[0_0_30px_rgba(227,27,35,0.6)] hover:bg-[#ff343b] active:scale-[0.98] transition-all"
              >
                View Membership Plans
              </Link>
              <Link
                to="/contact"
                className="w-full sm:w-auto h-12 sm:h-14 px-6 sm:px-8 bg-surface-container-highest text-on-surface font-heading text-sm uppercase tracking-wider rounded flex items-center justify-center border border-surface-container-high hover:bg-surface-bright transition-colors font-semibold"
              >
                Schedule Private Arena Tour
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
