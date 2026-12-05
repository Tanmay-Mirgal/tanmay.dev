import { renderSignature } from "./signature";

export const OG_ALT = "Tanmay Mirgal, full-stack and AI engineer, with the bronze knot sculpture from the portfolio";

export function renderOpenGraph() {
  return renderSignature({
    width: 1200,
    height: 630,
    edge: 60,
    knot: { size: 570, top: 30 },
    first: { size: 112, top: 80 },
    last: { size: 280, top: 215 },
    foot: 46,
  });
}
