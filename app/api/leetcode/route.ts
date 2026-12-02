import { NextResponse } from "next/server";
import { fetchLeetCode, leetCodeUnavailable } from "@/lib/leetcode";

// Cached for an hour at the edge; the underlying fetch also revalidates hourly
export const revalidate = 3600;

export async function GET() {
  try {
    return NextResponse.json(await fetchLeetCode(), {
      headers: { "Cache-Control": "public, s-maxage=3600, stale-while-revalidate=86400" },
    });
  } catch {
    // Rate-limited or offline: flagged live:false so the UI never passes this off as real data
    return NextResponse.json(leetCodeUnavailable(), { headers: { "Cache-Control": "public, s-maxage=300" } });
  }
}
