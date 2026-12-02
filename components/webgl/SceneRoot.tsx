"use client";

import dynamic from "next/dynamic";
import { useEffect, useState } from "react";
import { hasWebGL } from "@/lib/webgl";

// WebGL never renders on the server; the chunk loads after first paint.
const Scene = dynamic(() => import("./Scene"), { ssr: false });

/** Mounts the persistent canvas only where WebGL exists. Everything else still reads fine without it. */
export function SceneRoot() {
  const [ok, setOk] = useState(false);
  useEffect(() => setOk(hasWebGL()), []);
  if (!ok) return null;
  return <Scene />;
}
