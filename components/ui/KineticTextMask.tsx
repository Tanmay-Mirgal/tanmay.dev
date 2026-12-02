"use client";

import { createElement, Fragment, useMemo, useRef, type CSSProperties, type ElementType } from "react";
import { onExhibitionReady } from "@/lib/exhibition";
import { gsap, ScrollTrigger, useGSAP } from "@/lib/gsap";
import { scrollStore } from "@/lib/scrollStore";

interface KineticTextMaskProps {
  /** Plain text. Wrap a phrase in *asterisks* to set it in the italic serif. */
  text: string;
  as?: ElementType;
  /** "words": every word rises on its own beat. "lines": a whole line rises together, line by line. */
  by?: "words" | "lines";
  /** "scroll" plays when the block enters the viewport; "intro" waits for the preloader to clear. */
  when?: "scroll" | "intro";
  /** ScrollTrigger start for when="scroll" */
  start?: string;
  /** Extra delay in seconds */
  delay?: number;
  className?: string;
  style?: CSSProperties;
}

interface Word {
  text: string;
  em: boolean;
  /** No space before this word: punctuation or a suffix stuck to the previous word */
  glue: boolean;
}

function parse(text: string): Word[] {
  const out: Word[] = [];
  let prevEnd = " ";
  text.split(/(\*[^*]+\*)/g).forEach((part) => {
    if (!part) return;
    const em = part.startsWith("*") && part.endsWith("*");
    const body = em ? part.slice(1, -1) : part;
    const leadingSpace = /^\s/.test(body);
    body
      .split(/\s+/)
      .filter(Boolean)
      .forEach((w, i) => {
        out.push({ text: w, em, glue: i === 0 && !leadingSpace && out.length > 0 && !/\s/.test(prevEnd) });
      });
    prevEnd = body.slice(-1);
  });
  return out;
}

/** Words stuck together stay on one line: [word, ...glued words] */
function group(words: Word[]): Word[][] {
  const groups: Word[][] = [];
  words.forEach((w) => {
    if (w.glue && groups.length) groups[groups.length - 1].push(w);
    else groups.push([w]);
  });
  return groups;
}

/**
 * Masked reveal: each word sits in an overflow-hidden mask and rises into place
 * (yPercent 105 to 0, 1.15s, power4.out, 0.07s stagger). Never a fade.
 * The full sentence is exposed to assistive tech through aria-label.
 */
export function KineticTextMask({
  text,
  as = "span",
  by = "words",
  when = "scroll",
  start = "top 88%",
  delay = 0,
  className = "",
  style,
}: KineticTextMaskProps) {
  const root = useRef<HTMLElement>(null);
  const words = useMemo(() => parse(text), [text]);
  const groups = useMemo(() => group(words), [words]);
  const plain = useMemo(() => groups.map((g) => g.map((w) => w.text).join("")).join(" "), [groups]);

  useGSAP(
    () => {
      const el = root.current;
      if (!el) return;
      const inners = gsap.utils.toArray<HTMLElement>(".k-inner", el);

      // Reduced motion: no travel, the words are simply there
      if (scrollStore.reduced || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
        el.setAttribute("data-k-ready", "");
        return;
      }

      gsap.set(inners, { yPercent: 105 });
      el.setAttribute("data-k-ready", "");

      let played = false;
      const play = () => {
        if (played) return;
        played = true;
        // Group words by their rendered line so "lines" mode can raise a whole line together
        const tops = inners.map((n) => Math.round((n.parentElement as HTMLElement).offsetTop));
        const lineOf = Array.from(new Set(tops)).sort((a, b) => a - b);
        gsap.to(inners, {
          yPercent: 0,
          duration: 1.15,
          ease: "power4.out",
          delay: (i) => delay + (by === "lines" ? lineOf.indexOf(tops[i]) * 0.14 + (i % 3) * 0.02 : i * 0.07),
        });
      };

      let off: (() => void) | undefined;
      let st: ScrollTrigger | undefined;
      if (when === "intro") {
        off = onExhibitionReady(play);
      } else {
        st = ScrollTrigger.create({ trigger: el, start, once: true, onEnter: play });
      }
      return () => {
        off?.();
        st?.kill();
      };
    },
    { scope: root, dependencies: [plain, by, when, start, delay] }
  );

  return createElement(
    as,
    { ref: root, className, style, "aria-label": plain },
    <span aria-hidden="true">
      {groups.map((g, i) => (
        <Fragment key={i}>
          {/* The group never breaks inside; the space after it, outside the nowrap span, is the break opportunity */}
          <span className="whitespace-nowrap">
            {g.map((w, j) => (
              <span key={j} className="k-mask">
                <span className={`k-inner${w.em ? " k-em" : ""}`}>{w.text}</span>
              </span>
            ))}
          </span>
          {i < groups.length - 1 ? " " : ""}
        </Fragment>
      ))}
    </span>
  );
}
