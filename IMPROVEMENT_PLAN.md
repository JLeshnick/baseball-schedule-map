# Baseball Schedule Map — Improvement Plan

Living checklist. Each phase is one or a few commits that ship together and leave the app working. Check items off (`- [x]`) as they land. The history of earlier work (old Phases 1–11) is in git; this file only tracks what is open.

**Guiding rules**
- Zero runtime dependencies, zero API keys, 100% static on GitHub Pages.
- Short share links stay as they are: root URL or `?date=YYYY-MM-DD` only.
- On first visit the app opens on the current calendar year (so leagues like NCAA that publish late still show data), and a toast says when a league has no schedule yet.

---

## Phase 1 — Data correctness & storage (in progress)

Fixes that every visitor hits today. One commit for storage, one for NCAA venues, one for time zones.

- [x] **1.1 Move schedule cache from `localStorage` to IndexedDB** (`src/store.js`, `src/api.js`, `test/cache.test.js`)
  - With MLB + AAA/AA/A+/A on, the four MiLB levels use ~4.7 MB of the ~5 MB `localStorage` quota and evict MLB, so MLB re-downloads every visit.
  - New tiny `idb` wrapper (no dependency) with an in-memory fallback when IndexedDB is unavailable (private mode, tests). Keep the LRU eviction and the stale-offline fallback. One-time cleanup of old `mlb_sched_map_v*` `localStorage` keys.
  - Small user preferences (theme, map style, filters) stay in `localStorage`.
- [x] **1.2 Incremental refresh for the current season** (`src/api.js`)
  - When the current-season cache expires (15 min), re-fetch only a window (yesterday → +10 days) and splice it in, instead of re-downloading the full ~1 MB season per level. Full re-fetch every 24 h or on **Refresh data**.
- [ ] **1.3 NCAA D1 venue coverage: ~87 → ~280 home ballparks** (`scripts/build-ncaa-venues.mjs`, `data/venues/ncaa_d1.json`, `scripts/fetch-ncaa-d1.mjs`)
  - ESPN never returns venue coordinates for college games, and its venue records only have city/state. 202 of 289 2026 home teams (2,634 of 5,536 games) were silently dropped.
  - One-time builder script: list every ESPN D1 home team for a season → look up the school in Wikidata → use the baseball team's home venue (`P115`) coordinates when present, else the campus coordinates. Writes entries tagged `"src": "wikidata-venue" | "wikidata-campus"` so they can be reviewed and hand-corrected. Existing curated entries are never overwritten.
  - App shows "Approximate location (campus)" in the drawer for campus-sourced entries.
- [ ] **1.4 NCAA neutral-site & tournament games placed correctly** (`scripts/fetch-ncaa-d1.mjs`)
  - Postseason games name their venue (e.g. "Hitchcock Field at Plainsman Park, Auburn") but the script pins them at the home team's park. Match ESPN's venue name/city against the venue dictionary (by stadium name) and use that.
  - Regular-season neutral-site games have no venue at all: keep them, but mark `neutral: true` and show the event name (e.g. "Jax College Baseball Classic") instead of claiming they're at the home park.
  - Print a coverage summary (placed / approximate / unplaced) in the workflow log.
- [ ] **1.5 Ballpark-local first-pitch times** (`src/api.js`, `src/utils.js`, `src/detail.js`, `src/markers.js`, `src/schedule.js`)
  - Hydrate `venue(location,timezone)` and store the IANA zone (e.g. `America/Chicago`) on each venue. Format all first-pitch times in the ballpark's zone ("7:05 PM CDT"). NCAA venues get a zone derived from state (with an override field for split-zone states).
  - Day/Night fallback heuristic uses ballpark local hour instead of the viewer's.
  - Bump the cache schema version so old caches without zones are re-fetched.

## Phase 2 — Remembered preferences: My Team & persistent filters

Both are "remember what the user picked" features built on the same small prefs module, so they ship together.

- [ ] **2.1 `src/prefs.js`**: versioned, validated `localStorage` read/write for user preferences (one key, JSON, schema version, ignore garbage).
- [ ] **2.2 Persistent filters**: enabled leagues, selected orgs, club overrides, day/night, off-day pins, dim-unselected, travel trails. Restored on load. URLs remain date-only. "Reset filters" in Filters → More.
- [ ] **2.3 My Team**: star a team (MLB or any loaded league) from the drawer or sidebar. On load: next/current game highlighted, map focused on it, its Home/Away strip and record shown, Calendar opens as its pocket schedule. A "My Team" chip in the header jumps to its next game; tapping again clears focus without unstarring.

## Phase 3 — Ballparks Visited

- [ ] **3.1 Checklist storage** in IndexedDB (via `src/store.js`) keyed by stable venue id, with date added.
  - **Not losing data:** browser storage can be cleared by the user or by iOS after long inactivity. Mitigations, all without a server: request `navigator.storage.persist()` when the first park is checked; **Export** a small JSON / **Import** it back (Filters → More); and an optional "copy backup code" (a compact base64 string the user can paste into notes). No accounts, no keys.
- [ ] **3.2 UI**: "Mark visited" toggle in the drawer, visited badge on pins, an "X of 30 MLB parks" progress line (and per-league counts), and a "show visited" map layer.

## Phase 4 — Richer game detail: linescore, weather, postseason

All three extend the detail drawer / views with new on-demand fetches.

- [ ] **4.1 Inning-by-inning linescore table** (R/H/E + innings, extras) in the drawer for live and final MLB-API games, from the existing `hydrate=linescore` call.
- [ ] **4.2 Game-time weather** for upcoming outdoor games within the 16-day forecast window via Open-Meteo (free, no key): temperature, precipitation chance, wind at first pitch. Cached per venue/hour; add `api.open-meteo.com` to CSP. Skipped for domes/roofed parks (static list of MLB roof venue ids).
- [ ] **4.3 Postseason bracket view**: from `schedule/postseason/series`, show Wild Card → DS → LCS → WS with series scores; available when the season has postseason games. Click a game to jump to it on the map.

## Phase 5 — Tooling & tests

Do this before or alongside heavy CSS work. Needs `npm install` to work (local Artifactory login, or run in CI only).

- [ ] **5.1 Replace the regex bundler with `esbuild`** (devDependency only; still one `app.js`, IIFE). Catches cross-module name collisions and circular-import problems the concat bundler hides.
- [ ] **5.2 Playwright smoke + screenshot tests** at 390px and 1440px using recorded API fixtures: load, click pin → drawer, Table, Calendar, Filters, theme toggle. Run in CI.
- [ ] **5.3 Split `src/detail.js`** into `drawer.js`, `games-list.js`, `table-view.js`, `calendar-view.js`.

## Phase 6 — Polish

- [ ] **6.1 Rename to a shorter name** (e.g. *Ballpark Map*) so the mobile header title stops truncating (`index.html`, `manifest.webmanifest`, `README.md`).
- [ ] **6.2 Fit map to visible games on first load** (mobile especially), instead of a fixed continental view.
- [ ] **6.3 Add `<meta name="mobile-web-app-capable">`** alongside the deprecated Apple tag.
- [x] **6.4 `.gitignore` `.playwright-mcp/`**.
- [ ] **6.5 Enable GitHub Pages via GitHub Actions** (repo Settings → Pages → Source = *GitHub Actions*) so the daily NCAA refresh in `pages.yml` actually deploys. *Manual repo setting.*
- [ ] **6.6 Mobile-first CSS cleanup** of `styles.css` (27 `!important`, overlapping desktop/mobile overrides), guarded by the 5.2 screenshot tests.

## Parked

- Rich share links (`team=`, `game=`): skipped to keep links short.
- Road-trip planner / `.ics` export: removed earlier by preference.
- Wood-bat summer leagues: only if a stable JSON/ICS feed exists.
