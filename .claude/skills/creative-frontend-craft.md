---
name: creative-frontend-craft
description: Design rules for any new section, component or project added to this portfolio. Use before writing UI so it keeps the Chiaroscuro Gallery language (charcoal and alabaster rooms, editorial serif, no boxes).
---

# Creative frontend craft: the Chiaroscuro Gallery

The site is a living art installation and an editorial monograph, not a dashboard. Two rooms, one sculpture, no boxes.

## Rooms and tokens (`app/globals.css`)
- Void room: `--bg-void #0E0D0C` (warm volcanic charcoal, never `#000`), ink `--ink-light #F2EDE4`.
- Gallery room: `--bg-gallery #EAE5DC` (museum alabaster), ink `--ink-dark #141312`.
- Accents: `--accent-vermilion #FF4D2D` (focal points, cursor core, errors) and `--accent-ochre #D9A05B` (3D rim light, hairlines). Never use either as body text on alabaster (contrast).
- Surfaces read the live pair `var(--page-bg)` / `var(--page-ink)`. Never hard-code a background or text colour in a section. Declare the room with `data-room="void|gallery"` on the section; `RoomInversion` cross-fades the pair as that section rises.
- A fixed 3.5% grain layer sits at z-index 60. The preloader is 100, the cursor 110, overlays 55.

## Type
- Display serif: Instrument Serif, roman or italic, oversized (`.t-display`, `.t-serif-lg`).
- Architectural sans: Syne, bold, uppercase (`.t-syne`). Body: Space Grotesk 17px / 1.7.
- Space Mono only for catalog indexes (`[ 01 ]`, `FIG. 02`) via `.t-catalog`. Nothing else.
- The custom classes live in `@layer components` so Tailwind utilities still override them.

## No boxes
- No cards, badges, pills, bordered tiles or generic icon grids. Structure comes from 1px hairlines (`<Rule />`), whitespace and scale.
- No neon gradients, glow orbs, or Lucide icon grids. Arrows are text (`→ ↗ ↓`).
- Lists are Swiss index rows. Inline lists use a `/` separator with a space either side (the spaces are the line-break opportunities).

## Motion
- Reveals are masked rises (`KineticTextMask`: yPercent 105 to 0, 1.15s, `power4.out`, 0.07 stagger). Never fade text in.
- CSS uses `var(--ease-gallery)` = `cubic-bezier(0.16, 1, 0.3, 1)`. Plain `ease`, `ease-in-out` and `linear` are banned (the seamless ribbon is the one exception).
- `motion/react` springs: cursor and magnetic pulls `stiffness 320, damping 24`.
- Panels open with a `clip-path` wipe, not an opacity fade.

## Scroll-synced WebGL
- One persistent canvas (`components/webgl/Scene.tsx`), transparent, behind the DOM. `lib/scrollStore.ts` carries scroll, Lenis velocity, pointer and `light` into it. Never put 60fps state in React state.
- Any element that must blend with the canvas (`mix-blend-mode: difference`) must not sit inside a z-indexed or fixed wrapper, or the blend cannot see the page. `<main>` has no z-index for this reason; sections are `relative`.
- Project artwork uses `ProjectArtwork` (CSS `scale3d` + clip-path frame). No per-card WebGL. See `webgl-60fps-perf.md`.

## Honesty
- All content comes from Convex or the verified README write-ups in `lib/caseStudies.ts`. Never invent metrics. Status labels are derived in `lib/projectStatus.ts` (Live, Offline Archive, Prototype, Source only, Confidential).

## Always
- Respect `prefers-reduced-motion` in GSAP (`gsap.matchMedia`), Lenis (not created), motion and Three.js (on-demand frames, no breathing).
- Touch devices keep the native cursor. The case-study and certificate overlays stop Lenis (`useDialog`), close on Escape and trap focus.
- Read `convex/_generated/ai/guidelines.md` before touching Convex code.
