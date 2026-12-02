"use client";

import { useEffect, useMemo, useState } from "react";
import { KineticTextMask } from "@/components/ui/KineticTextMask";
import { Rule } from "@/components/ui/Rule";
import { LINKS } from "@/lib/links";
import type { LeetCodeData } from "@/lib/leetcode";

const LEVELS = [
  "color-mix(in srgb, var(--page-ink) 7%, transparent)", // 0 submissions: reads on both rooms
  "#8C6239", // 1-2 muted bronze
  "#D9A05B", // 3-5 warm ochre
  "#FF4D2D", // 6+ vermilion
] as const;
const level = (n: number) => (n === 0 ? 0 : n <= 2 ? 1 : n <= 5 ? 2 : 3);

const fmtDate = (iso: string) =>
  new Date(`${iso}T00:00:00Z`).toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });

function Metric({ value, label, note }: { value: string; label: string; note?: string }) {
  return (
    <div>
      <p className="t-serif text-[clamp(3.4rem,7vw,7.5rem)] leading-[0.9] tracking-[-0.03em] tabular-nums">{value}</p>
      <p className="t-catalog mt-3 opacity-80">{label}</p>
      {note && <p className="t-catalog mt-1 !normal-case opacity-50">{note}</p>}
    </div>
  );
}

/**
 * 02 / Algorithmic proof. A 52-week submission heatmap drawn from LeetCode's public calendar.
 * The data is fetched on the server by /api/leetcode (cached for an hour); this component only
 * paints it. Hover is event-delegated on the grid, so there are no per-cell listeners.
 */
export function LeetCodeArchive() {
  const [data, setData] = useState<LeetCodeData | null>(null);
  const [failed, setFailed] = useState(false);
  const [hover, setHover] = useState<{ date: string; count: number } | null>(null);

  useEffect(() => {
    const ctl = new AbortController();
    fetch("/api/leetcode", { signal: ctl.signal })
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error(String(r.status)))))
      .then((d: LeetCodeData) => setData(d))
      .catch((e) => {
        if (e?.name !== "AbortError") setFailed(true);
      });
    return () => ctl.abort();
  }, []);

  // Pad the front so the first column starts on a Sunday and the grid reads as weeks
  const cells = useMemo(() => {
    if (!data) return [];
    const lead = new Date(`${data.days[0].date}T00:00:00Z`).getUTCDay();
    return [...Array<null>(lead).fill(null), ...data.days];
  }, [data]);

  const live = !!data?.live;
  const s = data?.solved;
  const mh = s && s.hard > 0 ? (s.medium / s.hard).toFixed(1) : "-";
  const bars = s
    ? ([
        ["Easy", s.easy],
        ["Medium", s.medium],
        ["Hard", s.hard],
      ] as const)
    : [];
  const barMax = Math.max(1, ...bars.map(([, n]) => n));

  const onOver = (e: React.PointerEvent<HTMLDivElement>) => {
    const t = e.target as HTMLElement;
    if (t.dataset.date) setHover({ date: t.dataset.date, count: Number(t.dataset.count) });
  };

  return (
    <section id="proof" data-room="void" aria-labelledby="proof-title" className="relative py-[clamp(6rem,12vw,12rem)]">
      <div className="shell">
        <p className="t-catalog mb-[clamp(2rem,5vw,4rem)] flex items-center gap-3 opacity-70">
          <span>[ 02 ]</span>
          <span aria-hidden="true" className="h-px w-10 bg-current" />
          <span id="proof-title">Algorithmic proof</span>
        </p>

        <KineticTextMask
          as="h2"
          by="lines"
          text="Problem solving, *in public.*"
          className="t-display max-w-[14ch]"
        />

        <div className="mt-[clamp(3rem,7vw,6rem)] grid gap-x-10 gap-y-10 sm:grid-cols-3">
          <Metric value={data ? String(s!.total) : "--"} label="Total solved" note={data && live ? `${s!.easy} easy / ${s!.medium} medium / ${s!.hard} hard` : undefined} />
          <Metric value={data && live ? mh : "--"} label="Medium to hard ratio" note={data && live ? `${s!.medium} medium for ${s!.hard} hard` : undefined} />
          <Metric value={data && live ? String(data.maxStreak) : "--"} label="Max streak, days" note={data && live ? `${data.currentStreak} current, ${data.activeDays} active days in 52 weeks` : undefined} />
        </div>

        {/* Heatmap */}
        <div className="mt-[clamp(3rem,7vw,6rem)]">
          <div className="mb-4 flex min-h-[1.6em] items-baseline justify-between gap-6">
            <p className="t-catalog opacity-70" aria-live="polite">
              {failed || (data && !live)
                ? "LeetCode could not be reached just now. Nothing below is estimated."
                : hover
                  ? `${fmtDate(hover.date)}: ${hover.count} submission${hover.count === 1 ? "" : "s"}`
                  : data
                    ? "Last 52 weeks. Hover a day."
                    : "Reading the public calendar…"}
            </p>
            <a href={LINKS.leetcode} target="_blank" rel="noopener noreferrer" data-cursor="OPEN" className="t-catalog u-link shrink-0">
              Tanmay_Mirgal ↗
            </a>
          </div>

          <div className="overflow-x-auto pb-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            <div
              role="img"
              aria-label={live ? `Submission heatmap for the last 52 weeks, ${data!.activeDays} active days` : "Submission heatmap unavailable"}
              onPointerOver={onOver}
              onPointerLeave={() => setHover(null)}
              className="grid min-w-[44rem] grid-flow-col grid-rows-7 gap-[3px]"
              style={{ gridTemplateColumns: `repeat(${Math.ceil((cells.length || 371) / 7)}, minmax(0, 1fr))` }}
            >
              {(cells.length ? cells : Array.from({ length: 371 }, () => null)).map((c, i) =>
                c ? (
                  <div
                    key={c.date}
                    data-date={c.date}
                    data-count={c.count}
                    className="aspect-square w-full"
                    style={{ background: LEVELS[level(c.count)] }}
                  />
                ) : (
                  <div key={`pad-${i}`} className="aspect-square w-full" style={{ background: data ? "transparent" : LEVELS[0], opacity: data ? 1 : 0.6 }} />
                )
              )}
            </div>
          </div>

          <div className="t-catalog mt-5 flex items-center justify-end gap-2 opacity-70">
            <span>Less</span>
            {LEVELS.map((c, i) => (
              <span key={i} aria-hidden="true" className="inline-block h-3 w-3" style={{ background: c }} />
            ))}
            <span>More</span>
          </div>
        </div>

        {/* Difficulty breakdown */}
        {data && live && (
          <div className="mt-[clamp(3rem,7vw,6rem)]">
            <Rule />
            {bars.map(([name, n]) => (
              <div key={name}>
                <div className="grid grid-cols-12 items-center gap-x-6 py-5">
                  <span className="t-syne col-span-3 text-[0.85rem] !leading-none sm:col-span-2">{name}</span>
                  <span className="relative col-span-7 h-[3px] bg-[color-mix(in_srgb,var(--page-ink)_14%,transparent)] sm:col-span-9">
                    <span
                      className="absolute inset-0 origin-left"
                      style={{
                        transform: `scaleX(${n / barMax})`,
                        background: name === "Hard" ? "#FF4D2D" : name === "Medium" ? "#D9A05B" : "#8C6239",
                      }}
                    />
                  </span>
                  <span className="t-catalog col-span-2 text-right tabular-nums sm:col-span-1">{n}</span>
                </div>
                <Rule />
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
