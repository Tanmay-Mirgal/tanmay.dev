/**
 * A still of the site's sculpture (components/webgl/GlassSculpture.tsx): the bronze trefoil
 * knot and its two orbits, drawn as SVG because share images cannot run WebGL.
 *
 * The tube is cut into short segments painted back to front, so the knot crosses over and
 * under itself. Each segment gets a thin edge in the room colour, then bronze from shadow
 * to highlight; the overlaps leave the machined ribbing and the hot spots.
 */
export function knotDataUri({ size, room, orbit }: { size: number; room: string; orbit: string }) {
  const STEPS = 360;
  const c = size / 2;
  const unit = size * 0.128;
  const tube = size * 0.088;

  const point = (i: number) => {
    const t = (i / STEPS) * Math.PI * 2;
    return {
      x: c + (Math.sin(t) + 2 * Math.sin(2 * t)) * unit,
      y: c - (Math.cos(t) - 2 * Math.cos(2 * t)) * unit * 0.96 + size * 0.012,
      z: -Math.sin(3 * t),
    };
  };

  const mix = (a: number[], b: number[], k: number) => `rgb(${a.map((v, i) => Math.round(v + (b[i] - v) * k)).join(",")})`;

  const segments = Array.from({ length: STEPS }, (_, i) => {
    const a = point(i);
    const m = point(i + 1);
    const b = point(i + 2);
    const depth = (m.z + 1) / 2;
    // Light from the upper left.
    const light = Math.max(0, Math.min(1, 0.5 + (c - m.x + (c - m.y) * 1.4) / size + (depth - 0.5) * 0.5));
    const d = `M${a.x.toFixed(1)} ${a.y.toFixed(1)}L${m.x.toFixed(1)} ${m.y.toFixed(1)}L${b.x.toFixed(1)} ${b.y.toFixed(1)}`;
    const w = tube * (0.82 + depth * 0.3);
    const stroke = (colour: string, width: number, shift: number, cap = "round") =>
      `<path d="${d}" transform="translate(${(-shift).toFixed(1)} ${(-shift).toFixed(1)})" stroke="${colour}" stroke-width="${width.toFixed(1)}" stroke-linecap="${cap}" stroke-linejoin="round" fill="none"/>`;

    return {
      z: m.z,
      svg:
        stroke(room, w + size * 0.018, 0, "butt") +
        stroke(mix([38, 24, 14], [96, 62, 34], light), w, 0) +
        stroke(mix([70, 44, 24], [170, 116, 64], light), w * 0.7, w * 0.08) +
        stroke(mix([104, 68, 38], [222, 168, 100], light), w * 0.4, w * 0.15) +
        stroke(mix([128, 88, 52], [255, 228, 180], light * light), w * 0.1, w * 0.23),
    };
  }).sort((p, q) => p.z - q.z);

  const ring = (rx: number, ry: number, angle: number) =>
    `<ellipse cx="${c}" cy="${c}" rx="${rx * size}" ry="${ry * size}" transform="rotate(${angle} ${c} ${c})" fill="none" stroke="${orbit}" stroke-width="1.5" opacity="0.55"/>`;

  const svg =
    `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 ${size} ${size}">` +
    ring(0.49, 0.17, -24) +
    segments.map((s) => s.svg).join("") +
    ring(0.47, 0.24, 38) +
    `</svg>`;

  return `data:image/svg+xml;base64,${Buffer.from(svg).toString("base64")}`;
}
