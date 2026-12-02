/**
 * Shared, mutable frame state for the WebGL scene and the kinetic UI.
 *
 * Written by Lenis / GSAP / pointer listeners (outside React), read every frame by
 * the Three.js objects and the cursor. It is deliberately not React state: nothing
 * here may trigger a re-render at 60fps.
 */
export const scrollStore = {
  /** Scroll position in px (Lenis' interpolated value) */
  scrollY: 0,
  /** 0..1 over the whole document */
  progress: 0,
  /** Lenis velocity in px/frame, raw */
  velocity: 0,
  /** Pointer in -1..1 (y up) */
  mouse: { x: 0, y: 0 },
  /** Pointer speed in viewport-heights per second, raw */
  mouseSpeed: 0,
  /** User asked for reduced motion: scene stays still */
  reduced: false,
  /** 0 = charcoal room, 1 = alabaster room. Tweened by ScrollTrigger as the page background inverts. */
  light: 0,
  /** 0..1 how much of the Dialogue (contact) section is on screen */
  dialogue: 0,
  /** 0..1 camera settle after the preloader curtain clears */
  settle: 0,
  /** 0..1 how much the sculpture is the subject (hero and dialogue), written by the scene each frame */
  presence: 0,
};
