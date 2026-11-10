# Design System & Implementation Reference
## Department of Metallurgical & Materials Engineering, IIT Kharagpur

This document records the design system, central tokens, architectural decisions, and visual concepts implemented from the approved visual presentation `IITKGP_MME_website_visual_concepts.pptx` and the structural information architecture of the IIT Kharagpur Mining Engineering website (`https://mining.iitkgp.ac.in/#/`).

---

## 1. Visual Aesthetics & Philosophy

The website combines:
1. **Molten-Copper & Charcoal Cinematic Editorial Design:** A visual language celebrating physical metallurgy, glowing molten alloys, high-temperature synthesis, and atomic electron microscopy.
2. **Strictly Rectilinear Architectural Geometry (No Rounded Corners):** All boxes, popovers, dropdowns, dialogs, buttons, search panels, and cards employ sharp, 90-degree editorial geometry (`rounded-none`). There are zero soft pill shapes or generic `rounded-xl` structures.
3. **Choreographed Hidden Box Entrance Animations:** Dropdown menus, modal dialogs, and mobile drawers appear using motion tokens (`MOTION.dropdown` / `EASE`), featuring a signature copper top border (`border-t-2 border-t-[var(--color-brand-copper)]`) and child item stagger.
4. **Clear Academic Destinations:** Uncluttered layout, immediate functional recognition of sections ("Research", "Our People", "Academics", "Laboratories", "News & Events").
5. **Data-Driven Architecture:** All colors, typography hierarchies, motion curves, navigation hierarchies, and content models are centralized.

---

## 2. Centralized Palette (`src/theme/palette.ts`)

All application colors originate from `src/theme/palette.ts`. Changing a semantic color token updates every component consuming that token.

### Core Swatches:
- **Primary Brand (Molten Copper):** `#C75B2B`
  - Hover state: `#B34E22`
  - Subtle tint: `rgba(199, 91, 43, 0.15)`
- **Secondary Accent (Amber / Light Copper):** `#E69A57`
  - Subtle tint: `rgba(230, 154, 87, 0.15)`
- **Deep Charcoal Dark:** `#0B141B` (Hero, research spotlight, facilities, footer)
- **Elevated Charcoal Surface:** `#15212A`
- **Warm Ivory Light:** `#F7F2EA` (Explore, legacy story, people, academics, news)
- **Crisp Card Surface:** `#FFFFFF`
- **Stone Dividers:** `#DDD4CA` (Light) / `rgba(255, 255, 255, 0.12)` (Dark)
- **Slate Text Muted:** `#68717A` (Light) / `#8E969B` (Dark)

---

## 3. Centralized Typography (`src/theme/typography.ts`)

Font pairings:
- **Editorial Headings:** Serif font hierarchy (`Georgia, "Times New Roman", Cambria, serif`).
- **Body & Telemetry:** Clean sans-serif (`Inter, system-ui, sans-serif`).
- **Telemetry Counters & Metadata:** Monospace (`ui-monospace, Menlo, monospace`).

### Classification Roles:
- `heroHeading`: 72px / 64px serif, tracking -0.02em, leading 1.08.
- `pageHeading`: 48px / 40px serif, tracking -0.015em, leading 1.15.
- `sectionHeading`: 36px / 32px serif, tracking -0.01em.
- `subsectionHeading`: 24px serif, medium weight.
- `cardTitle`: Sans-serif, bold, uppercase, tracking 0.08em.
- `editorialDisplay`: Serif italic, text-token-accent.
- `eyebrow`: Sans-serif, bold, uppercase, tracking 0.2em, text-token-accent (e.g. `01 / HOME`, `02 / HOME · DISCOVER`).
- `metadata`: Monospace, uppercase, tracking 0.12em.

---

## 4. Motion System Tokens (`src/motion/tokens.ts`)

All motion parameters reside in `src/motion/tokens.ts`. Changing tokens re-tunes the entire website.

```ts
export const EASE = [0.22, 1, 0.36, 1];

export const MOTION = {
  reveal: {
    duration: 0.9,
    y: 28,
    stagger: 0.08,
    viewport: { once: true, amount: 0.15 },
  },
  heroMask: {
    duration: 1.15,
    lineDelay: 0.3,
    lineStagger: 0.14,
    offsetY: "112%",
  },
  entrance: {
    nav: 0.2,
    navDistance: 16,
    telemetry: 0.15,
    image: 0.5,
    sub: 0.9,
    subDistance: 18,
    ctas: 1.05,
    stats: 1.25,
  },
  imageZoom: {
    from: 1.18,
    to: 1.08,
    duration: 1.8,
  },
  parallax: {
    from: "-4%",
    to: "6%",
  },
  hover: {
    titleShift: 8,
    iconShift: 4,
    zoom: 1.05,
    zoomDuration: 1.4,
    microDuration: 0.5,
  },
  spotlight: {
    stiffness: 140,
    damping: 22,
    mass: 0.6,
  },
  accordion: {
    duration: 0.55,
  },
  marquee: {
    seconds: 48,
  },
};
```

### Motion Accessibility Rules:
- Under `prefers-reduced-motion: reduce`:
  - Lenis smooth scroll is disabled; native scrolling is used.
  - Parallax transforms evaluate to static positions.
  - Hero masked text and image zooms render in final states immediately.
  - The marquee does not animate.
  - The cursor spotlight is disabled.

---

## 5. Information Architecture & Navigation

Follows the verified structure of IIT Kharagpur:
- `/` - Homepage with 11 modular sections.
- `/about` - 70-year legacy since 1954, vision, mission, administration.
- `/people` - Searchable directory of faculty, research scholars, and staff.
- `/people/[slug]` - Deep profile pages with education, research areas, publications, and courses.
- `/academics` - B.Tech, Dual Degree, M.Tech, Ph.D. curricula, core courses, and resources.
- `/research` - Physical metallurgy, energy materials, and processing & modelling pillars, sponsored projects, and publications.
- `/facilities` - Characterization (FEG-TEM, FEG-SEM with EBSD), Gleeble 3800 simulator, laser additive lab, video demonstrations.
- `/news` - Categorized bulletins, announcements, symposia, and honors.
- `/contact` - Official departmental location, contacts, and travel directions.

