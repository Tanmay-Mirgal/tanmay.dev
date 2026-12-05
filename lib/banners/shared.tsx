import { readFile } from "node:fs/promises";
import path from "node:path";
import type { ReactElement } from "react";
import { ImageResponse } from "next/og";
import { SITE_URL } from "@/lib/site";

// The gallery palette (app/globals.css).
export const VOID = "#0e0d0c";
export const PAPER = "#eae5dc";
export const VERMILION = "#ff4d2d";
export const OCHRE = "#d9a05b";
export const INK = "#141312";

export const SYNE = "Syne";
export const SERIF = "Instrument Serif";
export const MONO = "Space Mono";

export const HOST = SITE_URL.replace(/^https?:\/\//, "");

const asset = (file: string) => readFile(path.join(process.cwd(), "assets", "banners", file));

/** Draws a banner at build time with the site's own typefaces (OFL, committed in assets/banners). */
export async function renderBanner(element: ReactElement, size: { width: number; height: number }) {
  const [syne, serif, italic, mono] = await Promise.all(
    ["Syne-ExtraBold.ttf", "InstrumentSerif-Regular.ttf", "InstrumentSerif-Italic.ttf", "SpaceMono-Regular.ttf"].map(asset)
  );

  return new ImageResponse(element, {
    ...size,
    fonts: [
      { name: SYNE, data: syne, weight: 800, style: "normal" },
      { name: SERIF, data: serif, weight: 400, style: "normal" },
      { name: SERIF, data: italic, weight: 400, style: "italic" },
      { name: MONO, data: mono, weight: 400, style: "normal" },
    ],
  });
}
