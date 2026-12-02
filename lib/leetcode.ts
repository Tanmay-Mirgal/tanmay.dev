export const LEETCODE_USER = "Tanmay_Mirgal";

export interface LeetCodeData {
  /** false when LeetCode could not be reached; the UI must say so */
  live: boolean;
  username: string;
  solved: { total: number; easy: number; medium: number; hard: number };
  activeDays: number;
  currentStreak: number;
  maxStreak: number;
  /** Last 365 days, oldest first, YYYY-MM-DD (UTC, as LeetCode buckets them) */
  days: { date: string; count: number }[];
  fetchedAt: string;
}

const QUERY = `query u($username: String!, $year: Int) {
  matchedUser(username: $username) {
    submitStatsGlobal { acSubmissionNum { difficulty count } }
    userCalendar(year: $year) { totalActiveDays submissionCalendar }
  }
}`;

async function gql(year: number) {
  const res = await fetch("https://leetcode.com/graphql", {
    method: "POST",
    headers: { "Content-Type": "application/json", Referer: "https://leetcode.com" },
    body: JSON.stringify({ query: QUERY, variables: { username: LEETCODE_USER, year } }),
    next: { revalidate: 3600 },
  });
  if (!res.ok) throw new Error(`LeetCode responded ${res.status}`);
  const json = await res.json();
  if (!json?.data?.matchedUser) throw new Error("LeetCode user not found");
  return json.data.matchedUser as {
    submitStatsGlobal: { acSubmissionNum: { difficulty: string; count: number }[] };
    userCalendar: { totalActiveDays: number; submissionCalendar: string };
  };
}

const iso = (d: Date) => d.toISOString().slice(0, 10);

export async function fetchLeetCode(): Promise<LeetCodeData> {
  const year = new Date().getUTCFullYear();
  const [now, prev] = await Promise.all([gql(year), gql(year - 1).catch(() => null)]);

  const counts = new Map<string, number>();
  for (const u of [prev, now]) {
    if (!u) continue;
    const cal = JSON.parse(u.userCalendar.submissionCalendar || "{}") as Record<string, number>;
    for (const [ts, n] of Object.entries(cal)) counts.set(iso(new Date(Number(ts) * 1000)), n);
  }

  // The last 365 days ending today
  const today = new Date();
  today.setUTCHours(0, 0, 0, 0);
  const days: LeetCodeData["days"] = [];
  for (let i = 364; i >= 0; i--) {
    const d = new Date(today.getTime() - i * 86400000);
    days.push({ date: iso(d), count: counts.get(iso(d)) ?? 0 });
  }

  let run = 0;
  let maxStreak = 0;
  for (const d of days) {
    run = d.count > 0 ? run + 1 : 0;
    maxStreak = Math.max(maxStreak, run);
  }
  // Current streak: today may still be empty, so allow it to start from yesterday
  let currentStreak = 0;
  let i = days.length - 1;
  if (days[i].count === 0) i--;
  for (; i >= 0 && days[i].count > 0; i--) currentStreak++;

  const by = Object.fromEntries(now.submitStatsGlobal.acSubmissionNum.map((x) => [x.difficulty, x.count]));
  return {
    live: true,
    username: LEETCODE_USER,
    solved: { total: by.All ?? 0, easy: by.Easy ?? 0, medium: by.Medium ?? 0, hard: by.Hard ?? 0 },
    activeDays: days.filter((d) => d.count > 0).length,
    currentStreak,
    maxStreak,
    days,
    fetchedAt: new Date().toISOString(),
  };
}

/** Honest fallback: zero activity, flagged `live: false`. The UI states that the data is unavailable. */
export function leetCodeUnavailable(): LeetCodeData {
  const today = new Date();
  today.setUTCHours(0, 0, 0, 0);
  return {
    live: false,
    username: LEETCODE_USER,
    solved: { total: 0, easy: 0, medium: 0, hard: 0 },
    activeDays: 0,
    currentStreak: 0,
    maxStreak: 0,
    days: Array.from({ length: 365 }, (_, i) => ({ date: iso(new Date(today.getTime() - (364 - i) * 86400000)), count: 0 })),
    fetchedAt: new Date().toISOString(),
  };
}
