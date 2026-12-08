import React from 'react';
import { ShieldAlert, Award, Sparkles, HeartHandshake, AlertOctagon, CheckSquare } from 'lucide-react';

export default function MemberConductPage() {
  return (
    <div className="w-full flex-1 py-space-2xl md:py-space-3xl relative z-10">
      <div className="w-full max-w-[1000px] mx-auto px-margin-mobile md:px-margin">
        {/* Header */}
        <div className="mb-space-2xl border-b border-surface-container-high pb-space-lg">
          <div className="flex items-center gap-2 mb-2">
            <span className="w-2 h-2 rounded-full bg-primary-container" />
            <span className="font-heading text-xs uppercase tracking-widest text-primary-container font-bold">
              Code of the Ring
            </span>
          </div>
          <h1 className="font-heading text-3xl sm:text-4xl md:text-5xl uppercase font-bold text-on-surface tracking-tight">
            Member Conduct &amp; Arena Standards
          </h1>
          <p className="font-sans text-xs text-on-surface-variant mt-2">
            The standard of discipline, respect, and mutual integrity demanded of every athlete.
          </p>
        </div>

        {/* Content Sections */}
        <div className="flex flex-col gap-space-xl font-sans text-sm text-on-surface-variant leading-relaxed">
          {/* Section 1 */}
          <section className="p-space-lg rounded-xl bg-surface-container-low border border-surface-container-high/60">
            <h2 className="font-heading text-xl uppercase font-bold text-on-surface mb-3 flex items-center gap-2">
              <Award className="w-5 h-5 text-primary-container" />
              1. The Culture of Mutual Respect
            </h2>
            <p className="mb-3">
              Knockout Training is founded on the ancient martial principle of mutual respect. Whether you are a novice stepping onto the mats for the first time or a seasoned tournament fighter, every individual deserves dignity, encouragement, and fair treatment.
            </p>
            <ul className="list-disc list-inside space-y-1.5 ml-2">
              <li>Check your ego at the arena doors. Arrogance and bullying have zero tolerance in our camp.</li>
              <li>Encourage your sparring partners. Sparring is for technical refinement and tactical awareness, never gratuitous injury.</li>
              <li>Acknowledge trainer instructions and abide by the coaching authority in the ring.</li>
            </ul>
          </section>

          {/* Section 2 */}
          <section className="p-space-lg rounded-xl bg-surface-container-low border border-surface-container-high/60">
            <h2 className="font-heading text-xl uppercase font-bold text-on-surface mb-3 flex items-center gap-2">
              <CheckSquare className="w-5 h-5 text-primary-container" />
              2. Equipment Handling & Re-racking Etiquette
            </h2>
            <p className="mb-3">
              Our facilities house world-class combat equipment, calibrated power bars, and championship heavy bags. Treating equipment with care preserves safety for all athletes:
            </p>
            <ul className="list-disc list-inside space-y-1.5 ml-2">
              <li><strong>Re-rack Your Iron:</strong> Always return barbells, dumbbells, bumper plates, and kettlebells to their designated storage slots immediately upon completing a set.</li>
              <li><strong>Barbell Collar Locks:</strong> Always secure barbell collars when performing Olympic lifts or heavy compound movements.</li>
              <li><strong>Proper Combat Gear:</strong> Hand wraps and regulation boxing gloves are mandatory during heavy bag sessions to protect wrist and finger joints.</li>
            </ul>
          </section>

          {/* Section 3 */}
          <section className="p-space-lg rounded-xl bg-surface-container-low border border-surface-container-high/60">
            <h2 className="font-heading text-xl uppercase font-bold text-on-surface mb-3 flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-primary-container" />
              3. Hygiene & Arena Cleanliness
            </h2>
            <p className="mb-3">
              Combat contact sports demand the highest standards of personal and facility hygiene:
            </p>
            <ul className="list-disc list-inside space-y-1.5 ml-2">
              <li>Wear clean athletic training attire for every session.</li>
              <li>Wipe down benches, upholstery, and machines using the disinfectant stations provided throughout the facility.</li>
              <li>Never wear outdoor footwear onto the boxing canvas, wrestling mats, or sprint turf.</li>
              <li>Maintain clean, trimmed fingernails and toenails for sparring safety.</li>
            </ul>
          </section>

          {/* Section 4 */}
          <section className="p-space-lg rounded-xl bg-surface-container-low border border-surface-container-high/60">
            <h2 className="font-heading text-xl uppercase font-bold text-on-surface mb-3 flex items-center gap-2">
              <AlertOctagon className="w-5 h-5 text-primary-container" />
              4. Prohibited Conduct & Zero-Tolerance Harassment
            </h2>
            <p className="mb-3">
              The following behaviors constitute a direct violation of our charter and will result in immediate termination of membership:
            </p>
            <ul className="list-disc list-inside space-y-1.5 ml-2">
              <li>Verbal, physical, or sexual harassment of any athlete, staff member, or visitor.</li>
              <li>Intentional striking outside the bounds of supervised, controlled sparring.</li>
              <li>Possession or use of illicit performance-enhancing substances, alcohol, or narcotics on facility grounds.</li>
              <li>Theft, vandalism, or willful destruction of gym property or another member's personal effects.</li>
            </ul>
          </section>

          {/* Section 5 */}
          <section className="p-space-lg rounded-xl bg-surface-container-low border border-surface-container-high/60">
            <h2 className="font-heading text-xl uppercase font-bold text-on-surface mb-3 flex items-center gap-2">
              <ShieldAlert className="w-5 h-5 text-primary-container" />
              5. Enforcement & Consequences
            </h2>
            <p>
              Facility management and coaching staff hold full authority to issue verbal warnings, temporarily remove members from training floors, or permanently revoke membership without refund in the event of severe or repeated conduct violations.
            </p>
          </section>
        </div>
      </div>
    </div>
  );
}
