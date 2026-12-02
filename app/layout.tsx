import type { Metadata, Viewport } from "next";
import { Instrument_Serif, Space_Grotesk, Space_Mono, Syne } from "next/font/google";
import "./globals.css";
import { SITE_DESCRIPTION, SITE_NAME, SITE_TITLE, SITE_URL } from "@/lib/site";

// Artistic display serif: roman + italic, set oversized for emotional contrast
const instrumentSerif = Instrument_Serif({
  variable: "--font-instrument-serif",
  subsets: ["latin"],
  weight: "400",
  style: ["normal", "italic"],
  // block, not swap: the hero name is huge, and a late swap reflows it (layout shift)
  display: "block",
});

// Architectural sans for uppercase wordmarks
const syne = Syne({
  variable: "--font-syne",
  subsets: ["latin"],
  weight: ["700", "800"],
  display: "block",
});

// Readable body. Satoshi isn't on Google Fonts, so Space Grotesk carries the body.
const spaceGrotesk = Space_Grotesk({
  variable: "--font-space-grotesk",
  subsets: ["latin"],
});

// Museum catalog numerals only: [ 01 ], FIG. 02
const spaceMono = Space_Mono({
  variable: "--font-space-mono",
  subsets: ["latin"],
  weight: ["400"],
});

export const viewport: Viewport = {
  themeColor: "#0e0d0c",
};

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: SITE_TITLE,
    template: `%s | ${SITE_NAME}`,
  },
  description: SITE_DESCRIPTION,
  applicationName: SITE_NAME,
  keywords: [
    "Tanmay Mirgal",
    "Tanmay Mirgal portfolio",
    "full-stack developer",
    "AI engineer",
    "machine learning engineer",
    "Next.js developer",
    "React developer",
  ],
  authors: [{ name: SITE_NAME, url: SITE_URL }],
  creator: SITE_NAME,
  category: "technology",
  // The share image comes from app/opengraph-image.tsx and app/twitter-image.tsx.
  openGraph: {
    type: "profile",
    locale: "en_US",
    url: "/",
    title: SITE_TITLE,
    description: SITE_DESCRIPTION,
    siteName: SITE_NAME,
    firstName: "Tanmay",
    lastName: "Mirgal",
  },
  twitter: {
    card: "summary_large_image",
    title: SITE_TITLE,
    description: SITE_DESCRIPTION,
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
  alternates: {
    canonical: "/",
  },
  // Icons come from app/icon.png, app/apple-icon.png and app/favicon.ico.
  verification: {
    google: "2KKUiYlMYJ4GsZxD02PtzCILc32zl9ApToVWlYXfJqQ",
  },
};

import { ConvexClientProvider } from "@/components/ConvexClientProvider";

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        {/* Decides before first paint whether the preloader plays: once per session, never with reduced motion. */}
        <script
          dangerouslySetInnerHTML={{
            __html: `try{var d=document.documentElement;if(sessionStorage.getItem("exhibition-seen")||matchMedia("(prefers-reduced-motion: reduce)").matches)d.dataset.intro="skip";if(matchMedia("(hover:hover) and (pointer:fine)").matches&&!matchMedia("(prefers-reduced-motion: reduce)").matches)d.dataset.cursor="on"}catch(e){}`,
          }}
        />
        <noscript>
          <style>{`.preloader{display:none!important}.k-inner{visibility:visible!important}`}</style>
        </noscript>
      </head>
      {/* suppressHydrationWarning: browser extensions (e.g. Grammarly) add attributes to <body> before React loads */}
      <body
        suppressHydrationWarning
        className={`${instrumentSerif.variable} ${syne.variable} ${spaceGrotesk.variable} ${spaceMono.variable} antialiased`}
      >
        <a href="#main" className="skip-link">
          Skip to content
        </a>
        <ConvexClientProvider>
          {children}
        </ConvexClientProvider>
      </body>
    </html>
  );
}
