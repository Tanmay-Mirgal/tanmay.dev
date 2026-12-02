"use client";

import { useMemo, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import { MathUtils, type Group, type Material, type Mesh } from "three";
import { scrollStore } from "@/lib/scrollStore";

// Where the sculpture stands in each room. x is a fraction of the visible half-width.
const HERO = { x: 0, scale: 0.95, opacity: 1 };
const DIALOGUE = { x: 0.42, scale: 1.45, opacity: 0.62 };
const AWAY = { x: 0.78, scale: 0.5, opacity: 0.14 };

const smooth = (t: number) => t * t * (3 - 2 * t);

/**
 * A precision-machined sculpture: an anodized-bronze trefoil knot ringed by two wireframe
 * architectural orbits. It is deliberately cheap to draw: one standard (non-transmissive)
 * material lit by the shared procedural environment, no post-processing, so it holds 60fps
 * on integrated GPUs. Motion lives in `useFrame` through plain mutable values (no React
 * state): pointer inertia tips it, Lenis velocity twists it.
 *
 * Where it stands follows the scroll: centred in the hero, pushed aside and dimmed while
 * dark editorial type is read, and back as a large soft presence behind the contact form.
 * It is hidden entirely when its opacity is effectively zero.
 */
export function GlassSculpture() {
  const group = useRef<Group>(null);
  const knot = useRef<Mesh>(null);
  const ringA = useRef<Mesh>(null);
  const ringB = useRef<Mesh>(null);
  const viewport = useThree((s) => s.viewport);

  const s = useMemo(() => ({ mx: 0, my: 0, vel: 0, hero: 1, dlg: 0, spin: 0.6, light: 0 }), []);

  useFrame((state, dt) => {
    const g = group.current;
    if (!g) return;
    const reduced = scrollStore.reduced;
    const k = Math.min(dt, 0.05);

    s.mx = MathUtils.damp(s.mx, reduced ? 0 : scrollStore.mouse.x, 3.2, k);
    s.my = MathUtils.damp(s.my, reduced ? 0 : scrollStore.mouse.y, 3.2, k);
    s.vel = MathUtils.damp(s.vel, reduced ? 0 : MathUtils.clamp(scrollStore.velocity * 0.05, -1.5, 1.5), 4, k);

    const vh = window.innerHeight;
    const hero = 1 - smooth(MathUtils.clamp(scrollStore.scrollY / (vh * 0.95), 0, 1));
    const dlg = smooth(scrollStore.dialogue);
    const lambda = reduced ? 1000 : 5;
    s.hero = MathUtils.damp(s.hero, hero, lambda, k);
    s.dlg = MathUtils.damp(s.dlg, dlg, lambda, k);
    s.light = MathUtils.damp(s.light, scrollStore.light, lambda, k);
    scrollStore.presence = Math.min(1, s.hero + s.dlg);
    const away = Math.max(0, 1 - s.hero - s.dlg);

    const narrow = viewport.width < 5.2;
    const halfW = viewport.width / 2;
    const dlgX = narrow ? 0 : DIALOGUE.x;
    const x = (s.hero * HERO.x + s.dlg * dlgX + away * AWAY.x) * halfW;
    const baseScale = s.hero * HERO.scale + s.dlg * DIALOGUE.scale + away * AWAY.scale;
    const scale = baseScale * (narrow ? 0.72 : 1) * (0.88 + 0.12 * scrollStore.settle);
    const dlgOpacity = narrow ? 0.3 : DIALOGUE.opacity;
    const opacity = s.hero * HERO.opacity + s.dlg * dlgOpacity + away * AWAY.opacity * (1 - s.light);

    g.position.set(x, MathUtils.lerp(0.6, 0, scrollStore.settle) + s.my * 0.08, 0);
    g.scale.setScalar(Math.max(0.0001, scale));
    // Fully faded: skip the draw calls
    g.visible = opacity > 0.02;
    if (!g.visible) return;

    if (!reduced) s.spin += k * 0.12;
    g.rotation.y = s.spin + s.mx * 0.55 + scrollStore.scrollY * 0.00045 + (1 - scrollStore.settle) * 1.1;
    g.rotation.x = 0.18 - s.my * 0.38 + s.vel * 0.2;
    g.rotation.z = Math.sin(s.spin * 0.7) * 0.06 + s.vel * 0.08;

    // The orbits counter-rotate and breathe with scroll velocity: a cheap, shader-free ripple
    const t = state.clock.elapsedTime;
    if (ringA.current) {
      ringA.current.rotation.z = reduced ? 0.4 : t * 0.18 + s.vel * 0.6;
      ringA.current.scale.setScalar(1 + Math.abs(s.vel) * 0.08);
    }
    if (ringB.current) {
      ringB.current.rotation.x = Math.PI / 2 + (reduced ? 0 : Math.sin(t * 0.3) * 0.25);
      ringB.current.rotation.z = reduced ? 0 : -t * 0.12;
    }
    if (knot.current) {
      const pulse = reduced ? 0 : Math.sin(t * 0.9) * 0.012 + Math.abs(s.vel) * 0.05;
      knot.current.scale.set(1 + pulse, 1.08 + pulse, 0.86 + pulse);
    }

    const o = MathUtils.clamp(opacity, 0, 1);
    const fading = o < 0.995;
    for (const ref of [knot, ringA, ringB]) {
      const m = ref.current?.material as Material | undefined;
      if (!m) continue;
      if (m.transparent !== fading) {
        m.transparent = fading;
        m.needsUpdate = true;
      }
      m.opacity = ref === knot ? o : o * 0.55;
    }

    if (reduced && (Math.abs(s.hero - hero) > 0.001 || Math.abs(s.dlg - dlg) > 0.001 || Math.abs(s.light - scrollStore.light) > 0.001)) {
      state.invalidate();
    }
  });

  return (
    <group ref={group}>
      {/* Anodized bronze knot */}
      <mesh ref={knot} scale={[1, 1.08, 0.86]}>
        <torusKnotGeometry args={[1, 0.3, 220, 36, 2, 3]} />
        <meshStandardMaterial color="#8C6239" metalness={0.95} roughness={0.34} envMapIntensity={1.35} />
      </mesh>

      {/* Wireframe architectural rings */}
      <mesh ref={ringA} rotation={[0.35, 0, 0]}>
        <torusGeometry args={[1.85, 0.008, 6, 120]} />
        <meshBasicMaterial color="#D9A05B" />
      </mesh>
      <mesh ref={ringB} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[2.25, 0.006, 6, 140]} />
        <meshBasicMaterial color="#F2EDE4" />
      </mesh>
    </group>
  );
}
