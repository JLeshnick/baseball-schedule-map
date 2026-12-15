# Baseball Schedule Map — Improvement Plan

Living checklist. Each phase is one or a few commits that ship together and leave the app working. Check items off (`- [x]`) as they land. The history of earlier work (old Phases 1–11) is in git; this file only tracks what is open.

**Guiding rules**
- Zero runtime dependencies, zero API keys, 100% static on GitHub Pages.
- Short share links stay as they are: root URL or `?date=YYYY-MM-DD` only.
- On first visit the app opens on the current calendar year (so leagues like NCAA that publish late still show data), and a toast says when a league has no schedule yet.

---

## Phase 1 — Data correctness & storage ✅

Fixes that every visitor hits today. One commit for storage, one for NCAA venues, one for time zones.

- [x] **1.1 Move schedule cache from `localStorage` to IndexedDB** (`src/store.js`, `src/api.js`, `test/cache.test.js`)
  - With MLB + AAA/AA/A+/A on, the four MiLB levels use ~4.7 MB of the ~5 MB `localStorage` quota and evict MLB, so MLB re-downloads every visit.
  - New tiny `idb` wrapper (no dependency) with an in-memory fallback when IndexedDB is unavailable (private mode, tests). Keep the LRU eviction and the stale-offline fallback. One-time cleanup of old `mlb_sched_map_v*` `localStorage` keys.
  - Small user preferences (theme, map style, filters) stay in `localStorage`.
- [x] **1.2 Incremental refresh for the current season** (`src/api.js`)
  - When the current-season cache expires (15 min), re-fetch only a window (yesterday → +10 days) and splice it in, instead of re-downloading the full ~1 MB season per level. Full re-fetch every 24 h or on **Refresh data**.
- [x] **1.3 NCAA D1 venue coverage: 87 → 289 home ballparks** (`scripts/build-ncaa-venues.mjs`, `data/venues/ncaa_d1.json`)
  - ESPN never returns coordinates for college venues, so 202 of 289 home teams (2,634 of 5,536 2026 games) were silently dropped.
  - One-off builder: ESPN home teams → Wikipedia "<Team> baseball" infobox `stadium` → stadium page coordinates (167), else university campus (13). Overrides for name mismatches; three venues from OpenStreetMap (incl. Smithson Field, whose Wikipedia coordinates were in rural NJ). Conferences read from the same infobox and normalized.
  - Verified: every generated entry reverse-geocoded to the right state; 114 also cross-checked by name against ESPN's venue directory.
  - Entries carry `src` (`wikipedia-stadium` / `wikipedia-campus` / `manual-osm*`); curated entries (no `src`) are never overwritten. Campus-sourced parks show "approx. location" in the drawer.
- [x] **1.4 NCAA neutral-site & tournament games** (`scripts/fetch-ncaa-d1.mjs`, `src/markers.js`, `src/detail.js`, `sw.js`)
  - NCAA postseason games (95) now sit at ESPN's named host park (e.g. UCF @ Auburn Regional → Plainsman Park), not the "home" team's campus.
  - 526 regular-season / conference-tournament neutral games have no venue in ESPN at all: listed in the games list and Table with the event name, counted as "N off-map", but not pinned (previously pinned at the home team's park, e.g. LSU–Notre Dame in Baton Rouge instead of Jacksonville).
  - `data/*.json` is now network-first in the service worker so a data deploy shows on the first visit, not the second.
  - Result: 5,536 of 5,536 2026 games included (was 2,902).
- [ ] **1.4b Conference-tournament host parks** (`data/venues/ncaa_events.json`)
  - ESPN gives no venue for conference tournaments (≈245 games/yr). A small hand-kept `event name → host park` map (≈30 entries, updated each spring) would pin them. Needs yearly upkeep, so kept separate.
- [x] **1.5 Ballpark-local first-pitch times** (`src/utils.js`, `src/api.js`, `src/schedule.js`, `src/detail.js`, `src/markers.js`, `scripts/build-ncaa-venues.mjs`)
  - MLB/MiLB/LMB/WBC/AFL: `hydrate=venue(location,timezone)` gives an IANA zone for every 2026 venue; stored as `venue.tz` (cache schema v4).
  - NCAA: exact zone per park looked up once by coordinates (Open-Meteo) in the venue builder; Cookeville TN is Central, Chattanooga Eastern.
  - Fallback for old seasons: state table plus longitude split for FL/KY/TN/IN/MI/TX/KS/NE/ND/SD/OR/ID (matches the API on all 170 2026 US/Canada MLB-affiliated parks).
  - Day/Night fallback uses the ballpark's local hour. Tests run under Tokyo / Honolulu viewer zones.

**Phase 1 notes / follow-ups**
- Deep link to a date outside the active range (e.g. `?date=2026-02-21` with only MLB on) snaps to the nearest in-range day; resolves itself once filters persist (Phase 2).
- NCAA postseason (from late May) only shows with *Include Spring Training & Postseason* on, same as before.

## Phase 2 — Remembered preferences: My Team & persistent filters ✅

Both are "remember what the user picked" features built on the same small prefs module, so they ship together.

- [x] **2.0b Continuous wheel zoom** (`src/smoothzoom.js`): Leaflet's wheel handler animated each debounced batch separately and stopped the previous one (11 visible stalls in a 1.5 s scroll). Replaced with per-frame easing toward an accumulated target, cursor-anchored; 0 stalls measured on the live site.
- [x] **2.0c Build version in ⋮ menu**: `v2.1.0 · <commit> · <date>` from `version.json` (stamped at deploy by `scripts/write-version.mjs`).
- [x] **2.0 Smooth map zoom** (`src/map.js`, `src/markers.js`, `styles.css`)
  - `zoomSnap: 0` so wheel / trackpad / pinch land on any fractional level (buttons still step 0.5); faster wheel response.
  - Marker size and pin-spreading interpolate continuously with zoom instead of stepping at whole levels; springy transform transition disabled while zooming so pins don't "pop".
- [x] **2.1 `src/prefs.js`**: one versioned `localStorage` key; validated on load (unknown leagues/teams/garbage dropped). Saved once per render, so every filter change persists without per-handler wiring.
- [x] **2.2 Persistent filters**: leagues, MLB orgs, club overrides, day/night, spring/postseason, travel trails, off-day pins, dim-unselected. A `?date=` link still wins for the date. **Filters → More → Reset filters** restores first-visit defaults (keeps My Team).
- [x] **2.3 My Team** (`src/myteam.js`): ★ on every team row (MLB + clubs), in the drawer and on off-day cards. Header chip (★ + logo) jumps to the next game and opens its drawer; tapping again steps to the following game. Starred team's pins get a gold ring and sit on top. With no date link, the app opens on the starred team's next game. Starring a club turns its league on.
  - Not done (optional follow-up): Calendar auto-opening as the starred team's pocket schedule. It does when filters isolate the team; doing it unconditionally would override multi-team calendar use.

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
- [ ] **6.5 Switch GitHub Pages source to GitHub Actions** — *manual repo setting, high priority*
  - Confirmed Dec 15: every push runs **both** `Deploy GitHub Pages` (Actions: refreshed NCAA data + stamped `version.json`) **and** the automatic `pages-build-deployment` (branch). The branch deploy finishes last and overwrites the Actions one, so the daily NCAA refresh and the commit hash in the ⋮ menu never stick.
  - Fix: repo **Settings → Pages → Build and deployment → Source: GitHub Actions**. Until then the ⋮ menu shows `v<version>` from the committed fallback `version.json`.
- [x] **6.7 Wider, resizable desktop Filters sidebar**: default 304 → 360px; drag the right edge (or focus it and use ←/→, Shift for bigger steps, Home/End) between 300–560px (max half the window); double-click resets; width remembered. Mobile keeps the 304px slide-over.
- [ ] **6.6 Mobile-first CSS cleanup** of `styles.css` (27 `!important`, overlapping desktop/mobile overrides), guarded by the 5.2 screenshot tests.

## Parked

- Rich share links (`team=`, `game=`): skipped to keep links short.
- Road-trip planner / `.ics` export: removed earlier by preference.
- Wood-bat summer leagues: only if a stable JSON/ICS feed exists.
