/* eslint-disable @next/next/no-img-element -- ImageResponse renders plain img, not next/image */
import { HOST, INK, MONO, PAPER, SERIF, VERMILION, renderBanner } from "./shared";
import { knotDataUri } from "./knot";
import { renderSignature } from "./signature";

const LINKEDIN_SIZE = { width: 1584, height: 396 };

/** README header: the same composition as the Open Graph card, cut wide. */
function renderGithub() {
  return renderSignature({
    width: 1600,
    height: 500,
    edge: 72,
    knot: { size: 470, top: 8 },
    first: { size: 104, top: 96 },
    last: { size: 250, top: 112 },
    foot: 58,
  });
}

/** LinkedIn cover: the alabaster room. The lower left stays empty for the profile photo. */
function renderLinkedin() {
  const knot = knotDataUri({ size: 390, room: PAPER, orbit: INK });

  return renderBanner(
    <div style={{ width: "100%", height: "100%", display: "flex", position: "relative", background: PAPER, color: INK }}>
      <div style={{ display: "flex", position: "absolute", left: 0, top: 0, width: 26, height: 396, background: VERMILION }} />
      <div style={{ display: "flex", position: "absolute", left: 430, top: 62, flexDirection: "column", fontFamily: SERIF, fontSize: 68, lineHeight: 1.04, letterSpacing: -1.5 }}>
        <div style={{ display: "flex" }}>I build backend systems,</div>
        <div style={{ display: "flex" }}>ML pipelines and web apps</div>
        <div style={{ display: "flex", fontStyle: "italic" }}>that hold up in production.</div>
      </div>
      <div style={{ display: "flex", position: "absolute", left: 432, bottom: 46, fontFamily: MONO, fontSize: 22 }}>{HOST}</div>
      <img src={knot} width={390} height={390} alt="" style={{ position: "absolute", right: 34, top: 3 }} />
    </div>,
    LINKEDIN_SIZE
  );
}

export const PROFILE_BANNERS = {
  "github.png": renderGithub,
  "linkedin.png": renderLinkedin,
} as const;
