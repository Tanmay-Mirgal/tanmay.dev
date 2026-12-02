"use client";

import { useEffect } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Environment, Lightformer } from "@react-three/drei";
import { MathUtils, type PerspectiveCamera } from "three";
import { scrollStore } from "@/lib/scrollStore";
import { GlassSculpture } from "./GlassSculpture";

/** Dollies in as the preloader hands off, and drifts a touch with the pointer. */
function Rig() {
  const invalidate = useThree((s) => s.invalidate);

  // With reduced motion the canvas renders on demand: wake it for scrolling and resizing
  useEffect(() => {
    const wake = () => invalidate();
    window.addEventListener("scroll", wake, { passive: true });
    window.addEventListener("resize", wake);
    return () => {
      window.removeEventListener("scroll", wake);
      window.removeEventListener("resize", wake);
    };
  }, [invalidate]);

  // On-demand rendering needs a few early nudges while the environment map settles
  useEffect(() => {
    const ids = Array.from({ length: 8 }, (_, i) => window.setTimeout(invalidate, 80 + i * 140));
    return () => ids.forEach(window.clearTimeout);
  }, [invalidate]);

  useFrame((state) => {
    const cam = state.camera as PerspectiveCamera;
    cam.position.x = MathUtils.lerp(cam.position.x, scrollStore.reduced ? 0 : scrollStore.mouse.x * 0.25, 0.04);
    cam.position.y = MathUtils.lerp(cam.position.y, scrollStore.reduced ? 0 : scrollStore.mouse.y * 0.18, 0.04);
    cam.position.z = MathUtils.lerp(13.5, 7.4, scrollStore.settle);
    cam.lookAt(0, 0, 0);
  });
  return null;
}

/**
 * The only WebGL context on the site: one fixed, transparent, full-viewport canvas behind
 * the DOM. dpr is capped at 1.5, there is no post-processing, and the sculpture is a single
 * standard-material mesh plus two thin rings. Pointer and scroll come from `scrollStore`.
 */
export default function Scene() {
  const reduced = typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-0">
      <Canvas
        dpr={[1, 1.5]}
        frameloop={reduced ? "demand" : "always"}
        camera={{ position: [0, 0, 13.5], fov: 32, near: 0.1, far: 60 }}
        gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
        style={{ position: "absolute", inset: 0 }}
      >
        <Rig />

        {/* Procedural studio lighting, rendered once: no network fetch, no per-frame cost */}
        <Environment resolution={128} frames={1}>
          <Lightformer form="rect" intensity={2.4} color="#F2EDE4" position={[0, 5, -3]} scale={[10, 2, 1]} />
          <Lightformer form="rect" intensity={3.2} color="#FF4D2D" position={[-6, 0.5, 2]} scale={[1.6, 8, 1]} />
          <Lightformer form="rect" intensity={2.6} color="#D9A05B" position={[6, -1, 2]} scale={[1.6, 7, 1]} />
          <Lightformer form="ring" intensity={1.4} color="#D9A05B" position={[0, -4, 3]} scale={5} />
        </Environment>
        <ambientLight intensity={0.15} />
        <directionalLight position={[-4, 3, 3]} intensity={2} color="#FF4D2D" />
        <directionalLight position={[4, -2, 3]} intensity={1.6} color="#D9A05B" />

        <GlassSculpture />
      </Canvas>
    </div>
  );
}
