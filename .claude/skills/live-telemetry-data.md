---
name: live-telemetry-data
description: How live external data (LeetCode) is fetched and drawn here. Use before touching app/api/leetcode or the heatmap.
---

# Live telemetry

- Fetch third-party data on the server only: `app/api/leetcode/route.ts`, `fetch(..., { next: { revalidate: 3600 } })`. Never from the browser (CORS, lag).
- Username: `Tanmay_Mirgal`. If LeetCode fails or rate-limits, return a response flagged `live: false` and the UI says so. Never present fallback numbers as live.
- Heatmap colours (not GitHub green): 0 = `rgba(255,255,255,.05)` in the void room, `rgba(20,19,18,.07)` in the gallery room; 1-2 = `#8C6239`; 3-5 = `#D9A05B`; 6+ = `#FF4D2D`.
- Every cell has the exact date and count as text for hover and screen readers.
