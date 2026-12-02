import { readFile } from "node:fs/promises";
import path from "node:path";
import { ImageResponse } from "next/og";
import { JOB_TITLE, PORTRAIT_PATH, SITE_URL } from "@/lib/site";

export const OG_ALT = "Tanmay Mirgal, full-stack and AI engineer";
export const OG_SIZE = { width: 1200, height: 630 } as const;

// The gallery palette (app/globals.css).
const VOID = "#0e0d0c";
const PAPER = "#eae5dc";
const VERMILION = "#ff4d2d";
const OCHRE = "#d9a05b";

/**
 * The share card for link previews (Open Graph and Twitter): a charcoal room, an alabaster
 * name, one vermilion point. Drawn at build time with the renderer's built-in font, so it
 * needs no font package and costs nothing per request.
 */
export async function renderOgImage() {
  const portrait = await readFile(path.join(process.cwd(), "public", PORTRAIT_PATH));
  const portraitSrc = `data:image/jpeg;base64,${portrait.toString("base64")}`;
  const host = SITE_URL.replace(/^https?:\/\//, "");

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          background: VOID,
          color: PAPER,
          padding: "64px 80px",
        }}
      >
        <div style={{ display: "flex", justifyContent: "space-between", fontSize: 22, letterSpacing: 4, color: OCHRE }}>
          <div style={{ display: "flex" }}>[ 00 ] INDEX</div>
          <div style={{ display: "flex" }}>{JOB_TITLE.toUpperCase()}</div>
        </div>

        <div style={{ display: "flex", alignItems: "flex-end", justifyContent: "space-between" }}>
          <div style={{ display: "flex", flexDirection: "column", fontSize: 168, lineHeight: 0.9, letterSpacing: -6 }}>
            <div style={{ display: "flex", fontWeight: 800 }}>TANMAY</div>
            <div style={{ display: "flex", fontStyle: "italic", fontWeight: 400, marginLeft: 120, color: VERMILION }}>
              Mirgal
            </div>
          </div>
          {/* eslint-disable-next-line @next/next/no-img-element -- ImageResponse renders plain img, not next/image */}
          <img src={portraitSrc} width={170} height={170} alt="" style={{ borderRadius: 85, objectFit: "cover" }} />
        </div>

        <div style={{ display: "flex", justifyContent: "space-between", fontSize: 24, borderTop: `1px solid ${OCHRE}`, paddingTop: 20 }}>
          <div style={{ display: "flex" }}>{host}</div>
          <div style={{ display: "flex", color: OCHRE }}>Portfolio</div>
        </div>
      </div>
    ),
    { ...OG_SIZE }
  );
}
