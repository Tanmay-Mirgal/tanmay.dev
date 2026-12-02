---
name: webgl-60fps-perf
description: Performance budget for every animation or 3D change. Use before touching components/webgl, scroll code, cursor code or any blur or shader.
---

# 60fps rules

- ONE WebGL context for the whole site (`components/webgl/Scene.tsx`), `dpr={[1, 1.5]}`, `powerPreference: "high-performance"`. Never add a Canvas per card or per image.
- No `transmission`, `MeshTransmissionMaterial`, or multi-pass post-processing (Bloom etc.). The sculpture uses `meshStandardMaterial` with environment lighting and a light vertex ripple.
- Image hovers are CSS only: `transform: scale3d()` and `clip-path`. Animate `transform` and `opacity`, never layout properties.
- `backdrop-filter: blur()` is capped at 12px. Avoid it on large areas.
- 60fps state never goes through React state. Scroll, velocity and pointer live in `lib/scrollStore.ts`; colours are CSS custom properties (`--page-bg`, `--page-ink`) written on `<html>` by `RoomInversion`.
- Lenis runs on `gsap.ticker` with `gsap.ticker.lagSmoothing(0)`. Pointer and scroll listeners are passive and do no layout reads.
- Pause or skip work while off screen (`IntersectionObserver`, or `visible = false` on the 3D group). Respect `prefers-reduced-motion`.
