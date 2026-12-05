/* eslint-disable @next/next/no-img-element -- ImageResponse renders plain img, not next/image */
import { HOST, MONO, OCHRE, PAPER, SERIF, SYNE, VERMILION, VOID, renderBanner } from "./shared";
import { knotDataUri } from "./knot";

type Layout = {
  width: number;
  height: number;
  edge: number;
  knot: { size: number; top: number };
  first: { size: number; top: number };
  last: { size: number; top: number };
  foot: number;
};

/** The dark room, with the sculpture standing between the two names. */
export function renderSignature({ width, height, edge, knot, first, last, foot }: Layout) {
  const sculpture = knotDataUri({ size: knot.size, room: VOID, orbit: OCHRE });
  const glow = knot.size * 1.7;

  return renderBanner(
    <div style={{ width: "100%", height: "100%", display: "flex", position: "relative", background: VOID, color: PAPER }}>
      <div
        style={{
          display: "flex",
          position: "absolute",
          left: (width - glow) / 2,
          top: (height - glow) / 2,
          width: glow,
          height: glow,
          backgroundImage: "radial-gradient(circle at 50% 50%, rgba(217,160,91,0.24), rgba(217,160,91,0.06) 36%, rgba(14,13,12,0) 64%)",
        }}
      />
      <img src={sculpture} width={knot.size} height={knot.size} alt="" style={{ position: "absolute", left: (width - knot.size) / 2, top: knot.top }} />

      <div style={{ display: "flex", position: "absolute", left: edge, top: first.top, fontFamily: SYNE, fontWeight: 800, fontSize: first.size, lineHeight: 1, letterSpacing: -5 }}>
        TANMAY
      </div>
      <div style={{ display: "flex", position: "absolute", right: edge, top: last.top, fontFamily: SERIF, fontStyle: "italic", fontSize: last.size, lineHeight: 1, letterSpacing: -8 }}>
        Mirgal
      </div>

      <div style={{ display: "flex", position: "absolute", left: edge + 2, bottom: foot, flexDirection: "column", fontFamily: MONO, fontSize: 22, lineHeight: 1.6, color: OCHRE }}>
        <div style={{ display: "flex" }}>Full-stack, AI/ML,</div>
        <div style={{ display: "flex" }}>MLOps and DevOps</div>
      </div>
      <div style={{ display: "flex", position: "absolute", right: edge + 2, bottom: foot, alignItems: "center", fontFamily: MONO, fontSize: 24 }}>
        <div style={{ display: "flex", width: 14, height: 14, borderRadius: 7, background: VERMILION, marginRight: 16 }} />
        {HOST}
      </div>
    </div>,
    { width, height }
  );
}
