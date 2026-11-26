---
name: Knockout Athletic
colors:
  surface: '#131313'
  surface-dim: '#131313'
  surface-bright: '#3a3939'
  surface-container-lowest: '#0e0e0e'
  surface-container-low: '#1c1b1b'
  surface-container: '#201f1f'
  surface-container-high: '#2a2a2a'
  surface-container-highest: '#353534'
  on-surface: '#e5e2e1'
  on-surface-variant: '#e7bdb8'
  inverse-surface: '#e5e2e1'
  inverse-on-surface: '#313030'
  outline: '#ae8883'
  outline-variant: '#5d3f3c'
  surface-tint: '#ffb4ac'
  primary: '#ffb4ac'
  on-primary: '#690006'
  primary-container: '#e31b23'
  on-primary-container: '#fff9f8'
  inverse-primary: '#c00015'
  secondary: '#ffb3ad'
  on-secondary: '#68000a'
  secondary-container: '#d20321'
  on-secondary-container: '#ffe1df'
  tertiary: '#c8c6c5'
  on-tertiary: '#313030'
  tertiary-container: '#747373'
  on-tertiary-container: '#fdfaf9'
  error: '#ffb4ab'
  on-error: '#690005'
  error-container: '#93000a'
  on-error-container: '#ffdad6'
  primary-fixed: '#ffdad6'
  primary-fixed-dim: '#ffb4ac'
  on-primary-fixed: '#410002'
  on-primary-fixed-variant: '#93000d'
  secondary-fixed: '#ffdad7'
  secondary-fixed-dim: '#ffb3ad'
  on-secondary-fixed: '#410004'
  on-secondary-fixed-variant: '#930013'
  tertiary-fixed: '#e5e2e1'
  tertiary-fixed-dim: '#c8c6c5'
  on-tertiary-fixed: '#1b1b1b'
  on-tertiary-fixed-variant: '#474746'
  background: '#131313'
  on-background: '#e5e2e1'
  surface-variant: '#353534'
typography:
  display:
    fontFamily: Oswald
    fontSize: 72px
    fontWeight: '700'
    lineHeight: 76px
    letterSpacing: 0.02em
  display-mobile:
    fontFamily: Oswald
    fontSize: 44px
    fontWeight: '700'
    lineHeight: 48px
    letterSpacing: 0.02em
  headline-lg:
    fontFamily: Oswald
    fontSize: 48px
    fontWeight: '600'
    lineHeight: 54px
    letterSpacing: 0.01em
  headline-lg-mobile:
    fontFamily: Oswald
    fontSize: 32px
    fontWeight: '600'
    lineHeight: 38px
    letterSpacing: 0.01em
  headline-md:
    fontFamily: Oswald
    fontSize: 32px
    fontWeight: '600'
    lineHeight: 38px
    letterSpacing: 0.01em
  headline-md-mobile:
    fontFamily: Oswald
    fontSize: 24px
    fontWeight: '600'
    lineHeight: 30px
    letterSpacing: 0.01em
  headline-sm:
    fontFamily: Oswald
    fontSize: 20px
    fontWeight: '500'
    lineHeight: 26px
    letterSpacing: 0.02em
  body-lg:
    fontFamily: Inter
    fontSize: 18px
    fontWeight: '400'
    lineHeight: 28px
  body-md:
    fontFamily: Inter
    fontSize: 15px
    fontWeight: '400'
    lineHeight: 24px
  body-sm:
    fontFamily: Inter
    fontSize: 13px
    fontWeight: '400'
    lineHeight: 20px
  label-lg:
    fontFamily: Oswald
    fontSize: 15px
    fontWeight: '600'
    lineHeight: 18px
    letterSpacing: 0.08em
  label-md:
    fontFamily: Oswald
    fontSize: 12px
    fontWeight: '600'
    lineHeight: 16px
    letterSpacing: 0.1em
  label-sm:
    fontFamily: Oswald
    fontSize: 10px
    fontWeight: '600'
    lineHeight: 14px
    letterSpacing: 0.12em
rounded:
  sm: 0.125rem
  DEFAULT: 0.25rem
  md: 0.375rem
  lg: 0.5rem
  xl: 0.75rem
  full: 9999px
spacing:
  gutter: 1.5rem
  gutter-mobile: 1rem
  margin: 3rem
  margin-mobile: 1.25rem
  space-xs: 0.25rem
  space-sm: 0.5rem
  space-md: 1rem
  space-lg: 1.5rem
  space-xl: 2.5rem
  space-2xl: 4rem
  space-3xl: 6rem
---

## Brand & Style

This design system embodies the ethos of high-performance athletics, elite combat sports conditioning, and luxury fitness hospitality. It sits at the intersection of championship-tier discipline and luxury sanctuary—channeling the raw grit of a championship boxing camp refined through the architectural polish of an ultra-premium athletic club.

### Brand Personality
- **Disciplined & Unrelenting:** Form follows intent. Layouts are precise, measured, and uncompromising.
- **Electric & High-Impact:** Vivid crimson accents pierce the darkness, signaling power, kinetic energy, and urgency.
- **Cinematic & Moody:** Deep, ink-black backdrops evoke the atmosphere of an empty, spotlighted ring under arena lights.
- **Premium & Curated:** Tactile materials, razor-thin structural framing, and sophisticated typographical balance distinguish it from standard gyms.

### Design Aesthetic
The aesthetic leverages high-contrast neo-athletic minimalism. It avoids generic tech-SaaS rounded cards and playful gradients. Instead, it relies on strict dark surfaces, subtle 1px mechanical wireframes, uppercase condensed editorial headlines, and luminous red focal points that direct member momentum.

## Colors

The system operates strictly within a curated dark-mode environment to preserve cinematic focus and night-session intensity.

### Palette Architecture
- **Primary Accent (`#E31B23`):** High-velocity athletic crimson. Reserved strictly for primary calls-to-action, key live session indicators, and active milestones.
- **Secondary Accent (`#FF343B`):** Radiant red-orange. Deployed exclusively for hover states, energetic metric highlights, and subtle radial inner glows.
- **Neutral Core (`#090909`):** Abyss Black. The foundational backdrop across canvas viewports, absorbing ambient distractions.
- **Secondary Surface (`#141414`):** Charcoal Obsidian. Used for page-level section partitioning and deep structural containers.
- **Tertiary Surface (`#1C1C1C`):** Matte Carbon. Applied to elevated interactive modules, cards, schedule drawers, and modal sheets.
- **Structural Outlines (`#292929`):** Low-key wireframe grey. Defines bounds and component geometry without producing light clutter.
- **Typographic System:**
  - **Headline / Primary Text (`#FFFFFF`):** High-legibility stark white for high-impact readability.
  - **Secondary / Supporting Text (`#A3A3A3`):** Neutral cool grey providing clear hierarchy without washing out the dark atmosphere.

## Typography

Typography establishes an athletic cadence: **Oswald** delivers impactful, heavy-gauge condensed forms reminiscent of championship fight bills and locker-room stencils, while **Inter** ensures crystal-clear utility across schedules, program metrics, and nutritional readouts.

### Usage Directives
- **Headlines & Display:** Always rendered in full uppercase (`text-transform: uppercase`) with tight, aggressive vertical line heights and slightly expanded letter-spacing to emphasize authority and momentum.
- **Body & Numerical Tracking:** Maintained in clean sentence case using Inter. Numerical data (reps, heart rate, timestamps) uses tabular figures (`font-variant-numeric: tabular-nums`) to maintain vertical scanning alignment.
- **Labels & Overlines:** Rendered in Oswald Uppercase with tracking between `0.08em` and `0.12em` to create high-visibility metadata badges and filter chips.

## Layout & Spacing

The structural layout utilizes a strict 12-column responsive fluid grid designed around architectural precision and expansive negative space.

### Breakpoints & Fluid Grid
- **Desktop (≥ 1280px):** 12 columns, `margin: 3rem`, `gutter: 1.5rem`. Max container width capped at `1440px` to maintain cinematic composition.
- **Tablet (768px – 1279px):** 8 columns, `margin: 2rem`, `gutter: 1.25rem`. Complex program schedules compress into tabbed segmentations.
- **Mobile (< 768px):** 4 columns, `margin: 1.25rem`, `gutter: 1rem`. Multi-column stat boards collapse into vertical stacked modules or horizontal snap-carousels.

### Layout Rhythms
- **Canvas Sections:** Major section offsets operate at `space-2xl` (64px) to `space-3xl` (96px) to let imagery and hero messaging command presence.
- **Component Enclosures:** Card paddings default to `space-lg` (24px) for desktop and `space-md` (16px) for compact mobile layouts, ensuring content never crowds border wireframes.

## Elevation & Depth

Rather than relying on floaty drop-shadows typical of generic software, this design system establishes depth through **tonal stratification, subtle perimeter wireframing, and directional arena rim lighting**.

### Surface Hierarchy
1. **Floor 0 (Canvas Base):** Solid `#090909` base.
2. **Floor 1 (Structural Sections):** `#141414` applied to alternating rhythm bands and structural sidebars.
3. **Floor 2 (Interactive Modules):** `#1C1C1C` base for cards, workout drills, and pricing tiers, framed with a continuous `1px solid #292929` stroke.
4. **Floor 3 (Overlays & Dialogs):** `#1C1C1C` elevated surface with `backdrop-filter: blur(16px)` when partially transparent, bounded by `1px solid rgba(255, 255, 255, 0.12)`.

### Rim Lighting & Glows
- **Primary CTA Ambient Glow:** On hover, primary buttons and key tier indicators emit an atmospheric red backlight: `0 0 24px rgba(227, 27, 35, 0.45)`.
- **Card Hover Elevation:** Instead of physical movement, cards deepen their border contrast from `#292929` to `rgba(227, 27, 35, 0.65)` with an interior micro-gradient highlight across the top edge.

## Shapes

The design system employs a **Soft Architectural (`roundedness: 1`)** geometry. 

- **Standard Radius:** Base elements (input fields, action buttons, metadata tags) utilize `0.25rem` (4px).
- **Cards & Outer Shells (`rounded-lg`):** Feature a clean `0.5rem` (8px) corner radius.
- **Dialogs & Modals (`rounded-xl`):** Capped at `0.75rem` (12px).

This slight softening prevents the harshness of raw brutalism while preserving an aggressive, chiselled industrial profile that complements combat sport training equipment and luxury gym architecture. Pill shapes are strictly forbidden, except for tiny circular status pips.

## Components

### Buttons
- **Primary Button:** `#E31B23` background, `#FFFFFF` text in uppercase `label-lg`, `height: 48px`, padding `0 24px`, `border-radius: 4px`. Hover transitions to `#FF343B` accompanied by a soft crimson bloom (`box-shadow: 0 0 20px rgba(227, 27, 35, 0.4)`). Active state applies a slight scale down (`scale: 0.98`).
- **Secondary / Outline Button:** `#141414` background with `1px solid #292929`, `#FFFFFF` text. Hover shifts border color to `#FFFFFF` with background elevating to `#1C1C1C`.
- **Ghost Action Button:** Transparent background, `#A3A3A3` text, `label-md`. Hover shifts text to `#FFFFFF` with a trailing animated chevron icon.

### Cards & Program Tiles
- **Structure:** Solid `#1C1C1C` surface encased in `1px solid #292929` with `8px` corner radius.
- **Imagery:** High-contrast, monochromatic or desaturated photography with an overlay vignette that fades into `#1C1C1C` at the base.
- **Hover State:** Border shifts from `#292929` to `#E31B23`. Imagery scales smoothly (`transform: scale(1.03)` within an `overflow: hidden` frame).

### Chips & Filter Badges
- **Display:** Oswald uppercase `label-sm`, padding `6px 12px`, `border-radius: 4px`.
- **Default State:** `#141414` surface, `1px solid #292929`, text `#A3A3A3`.
- **Active State:** `#E31B23` text, `1px solid #E31B23`, background tinted with `rgba(227, 27, 35, 0.1)`.

### Form Fields & Inputs
- **Base Input:** Height `48px`, background `#141414`, border `1px solid #292929`, text `#FFFFFF`, typography `body-md`. Padding `0 16px`.
- **Focus State:** Border shifts to `#E31B23`, outline none, subtle interior ambient glow (`box-shadow: 0 0 0 1px #E31B23`).
- **Placeholder:** `#A3A3A3` with 60% opacity.

### Checkboxes & Toggle Radios
- **Checkbox:** Square 18x18px container, `border-radius: 2px`, `border: 1px solid #292929`, background `#141414`.
- **Checked State:** Background `#E31B23`, border `#E31B23`, crisp white custom check mark.
- **Radio Button:** 18x18px circle, checked state reveals a solid `#E31B23` inner core ringed with an 8px dark halo.

### Lists & Timetable Row Items
- **Schedule Rows:** Separated by `1px solid #292929`, padding `16px 0`.
- **Grid Layout:** Columns anchor session time (`Oswald Bold`), training discipline (`Oswald Medium`), elite coach name (`Inter Regular`, `#A3A3A3`), and direct reservation button.
- **Row Interaction:** Row background subtly illuminates to `rgba(255, 255, 255, 0.02)` on hover with a 2px `#E31B23` accent line along the far-left border.

### Tier & Membership Matrix
- **Standard Tier:** `#1C1C1C` card, `1px solid #292929`.
- **Championship / Featured Tier:** Highlighted with a top-border accent of `3px solid #E31B23`, an ambient corner gradient badge (`"MOST POPULAR"`), and a primary red CTA.