let cached: boolean | undefined;

/** True when this browser can create a WebGL context. Cached after the first probe. */
export function hasWebGL() {
  if (cached !== undefined) return cached;
  try {
    const c = document.createElement("canvas");
    cached = !!(c.getContext("webgl2") || c.getContext("webgl"));
  } catch {
    cached = false;
  }
  return cached;
}
