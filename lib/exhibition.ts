import { gsap } from "@/lib/gsap";
import { scrollStore } from "@/lib/scrollStore";

/**
 * The hand-off between the preloader and the page. When the curtain clears (or is
 * skipped) the hero's masked typography reveals and the sculpture settles into frame.
 */
let ready = false;
const listeners = new Set<() => void>();

export const SEEN_KEY = "exhibition-seen";

export function isExhibitionReady() {
  return ready;
}

export function markExhibitionReady() {
  if (ready) return;
  ready = true;
  try {
    sessionStorage.setItem(SEEN_KEY, "1");
  } catch {
    /* storage can be blocked; the intro just replays next visit */
  }
  if (scrollStore.reduced) scrollStore.settle = 1;
  else gsap.to(scrollStore, { settle: 1, duration: 2.6, ease: "expo.out" });
  listeners.forEach((cb) => cb());
  listeners.clear();
}

/** Runs `cb` once the exhibition opens, or immediately if it already has. Returns an unsubscribe. */
export function onExhibitionReady(cb: () => void) {
  if (ready) {
    cb();
    return () => {};
  }
  listeners.add(cb);
  return () => {
    listeners.delete(cb);
  };
}
