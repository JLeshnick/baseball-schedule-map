# Baseball Schedule Map — Improvement Plan

Living checklist for improving **Baseball Schedule Map**. Update checkboxes (`- [x]`) as items are completed. Phases are ordered from easiest / highest-leverage to larger architectural expansions.

---

## Phase 1: Bug & Offline Fixes (Data Accuracy, Races & PWA Reliability)

- [x] **1.1 Fix W–L record & 162-game timeline math** (`src/scrubber.js`, `src/api.js`)
  - Prevent unplayed future games (`leagueRecord: 0-0`) from overwriting real W–L records with `0W-0L`.
  - Only mark games as "played" when `isFinalGame(g)`; label future scheduled games appropriately.
  - Separate Regular Season (`gt === 'R'`) counts from Spring Training / Postseason when `includeFullCalendar` is enabled so counts never exceed `162` (e.g., `Game 194 of 162`).
- [x] **1.2 Fix single-org farm system histogram bug** (`src/scrubber.js`)
  - In `getSingleFocusedTeam()`, require `state.enabledLevels.size === 1 && state.enabledLevels.has(1)` when inferring single-team focus from `selectedOrgs`, so multi-level farm-system filtering keeps the multi-level density histogram.
- [x] **1.3 Add async load cancellation / sequence tokens** (`src/schedule.js`)
  - Guard `loadEnabledLevels()` and `toggleLevel()` with a monotonic `loadSeq` counter so stale responses from rapid season/level switching cannot overwrite newer state or hide the loading indicator prematurely.
- [x] **1.4 Fix trans-Pacific travel routes & missing terminal stop dot** (`src/markers.js`)
  - Split polylines across the `±180°` anti-meridian when `|Δlng| > 180°` (Tokyo/Seoul ↔ North America) instead of drawing backward across Europe.
  - Render the `L.circleMarker` dot on the final stop (`stops[stops.length - 1]`) in `renderFullSeasonSingleTeamRoute()`.
- [x] **1.5 Fix shared venues, postponed doubleheaders & MiLB live badge collision** (`src/markers.js`, `src/detail.js`, `styles.css`)
  - Distinguish true doubleheaders from shared venues (e.g., Spring Training complexes hosting two separate matchups) in the detail drawer.
  - Show `PPD` even when a doubleheader is postponed (`2x` + `PPD`).
  - Fix `.marker-badge-level` and `.marker-live-dot` overlapping in the top-left corner on live MiLB pins.
- [x] **1.6 Handle suspended/delayed games, international venues & MiLB-only sidebar status** (`src/schedule.js`, `src/teams.js`, `src/sidebar.js`, `src/detail.js`)
  - Add suspended/delayed status handling (`UR`/`UI`/`TR`, `IR`/`PR`).
  - Add `estadio quisqueya` (Santo Domingo, DR) and `estadio mobil super` (Monterrey, Mexico) to `SPECIAL_VENUE_COORDS`.
  - In `updateSidebarDailyStatuses()`, avoid showing misleading `Off` on all 30 MLB org rows when MLB (`sportId=1`) is unchecked.
- [x] **1.7 Fix service worker offline `index.html` staleness** (`sw.js`)
  - Cache successful navigation responses (`./index.html`) into `SHELL_CACHE` so offline reloads don't serve stale HTML alongside newer JS/CSS.
- [x] **1.8 Self-host Leaflet locally** (`assets/vendor/leaflet/`, `index.html`, `sw.js`)
  - Vendor Leaflet 1.9.4 (`leaflet.js`, `leaflet.css`, and marker images) locally, remove `unpkg.com` runtime dependency, and precache them in `sw.js` so first-visit offline PWA works reliably.

---

## Phase 2: UX, Mobile & Accessibility Polish

- [x] **2.1 Fix `@media (pointer: coarse)` mobile layout proportions** (`styles.css`)
- [x] **2.2 Prevent desktop detail drawer from covering map zoom controls & attribution** (`styles.css`, `src/map.js`, `src/detail.js`)
- [x] **2.3 Add visible dismissible `"Tracing: <Team> ×"` pill & preserve unrelated MiLB overrides** (`src/detail.js`, `src/sidebar.js`, `index.html`, `src/markers.js`, `src/events.js`)
- [x] **2.4 URL state & history improvements** (`src/url.js`, `src/map.js`, `src/events.js`, `src/detail.js`)
  - Add `popstate` listener, encode `milbOverrides` & `activeVenueKey`, and don't set `mapMovedByUser = true` on programmatic `invalidateSize()` / `resetMapView()`.
- [x] **2.5 Accessibility, theme & CSS cleanup** (`index.html`, `src/map.js`, `src/markers.js`, `src/state.js`, `styles.css`)
  - Label `#team-search-input` + add clear button; respect `prefers-reduced-motion` in `flyTo`; default theme to `prefers-color-scheme` and sync `<meta name="theme-color">`; remove ~100 lines of dead CSS; surface level chips in desktop header.

---

## Phase 3: Performance, Storage & Build Hardening

- [x] **3.1 Slim Stats API payloads (`fields=`) & deduplicate schedule cache** (`src/api.js`)
- [x] **3.2 Diff map markers during scrubbing & remove `loading="lazy"` logo flash** (`src/markers.js`, `src/events.js`, `src/state.js`)
- [x] **3.3 Precompute histogram series & `rAF`-throttle `resize`** (`src/scrubber.js`, `src/events.js`)
- [x] **3.4 Harden bundler (`vm.Script` syntax check) + CI `app.js` freshness check + CSP** (`scripts/build.mjs`, `.github/workflows/ci.yml`, `index.html`)

---

## Phase 4: Signature Baseball Features & Test DX

- [x] **4.1 Rich on-demand ballpark scorecard & team homepages** (`src/teams.js`, `src/utils.js`, `src/api.js`, `src/detail.js`, `styles.css`)
  - Added canonical MLB.com team homepage links on matchup & off-day cards, probable pitchers, live inning/outs + SVG base-runner diamond, W/L/S decisions, broadcasts, and Gameday links.
- [~] **4.2 Ballpark Road Trip / "Games Near Me" planner + `.ics` export** — Removed per user preference.
- [x] **4.3 One-click Share button with copy toast** (`index.html`, `src/ui.js`, `src/events.js`, `styles.css`)
- [x] **4.4 Historical seasons (`2005–Present`), WBC (`sportId=51`), Arizona Fall League (`sportId=17`) & Day/Night filter** (`src/teams.js`, `src/schedule.js`, `src/url.js`, `src/events.js`, `index.html`)
- [x] **4.5 Test DX improvements** (`src/state.js`, `src/api.js`, `test/fetch.test.js`, `test/dates.test.js`, `test/sw.test.js`)
  - Silenced Node `localStorage` warning, added injectable `baseDelayMs` for fast retry tests, and added homepage URL and `app.js` bundle `vm.Script` tests.

---

## Phase 5: UI Decluttering & Mobile Toolbar Polish

- [x] **5.1 Declutter top toolbar & keep title visible on mobile** (`index.html`, `styles.css`, `src/main.js`, `src/events.js`, `src/schedule.js`)
  - Removed `.brand-tagline` and moved `#btn-reset-view`, `#btn-refresh-data`, `#btn-shortcuts`, and the GitHub link into the `#btn-more-menu` overflow dropdown.
  - Kept `.brand-title` visible on mobile (`<= 680px`) and compacted the `Filters` label + `.brand-mark` at `<= 480px` so the title fits cleanly on 375px screens.
- [x] **5.2 Simplify scrubber bar & remove multi-team histogram** (`src/scrubber.js`, `src/markers.js`, `src/ui.js`, `index.html`, `styles.css`)
  - Removed the multi-team game-density bar chart; kept `#scrubber-histogram` strictly as a slim `6px` Home/Away strip when focused on a single team.
  - Removed `"Busiest day"` tick from `computeSpecialDates()`, hid `"Regular season"` `#phase-badge` noise, and removed `#timezone-hint` from the scrubber header.
- [x] **5.3 Regression tests for decluttered UI** (`test/sw.test.js`, `test/game-status.test.js`)
  - Verified removed toolbar IDs/elements stay out of `index.html` and `computeSpecialDates()` omits `"Busiest day"`.
- [ ] **5.4 Optional app rename in header** (`index.html`, `manifest.webmanifest`, `README.md`)
  - Pick a shorter, broader name (e.g., *Ballpark Map*, *Diamond Map*, *Baseball Map*) once confirmed.

---

## Phase 6: Stability, GitHub Pages Sync & Data Accuracy Fixes (Easy)

- [x] **6.1 Eliminate GitHub Pages HTML/JS/CSS cache desync** (`sw.js`)
  - Pass `{ cache: 'no-cache' }` on core shell `networkFirst()` fetches and `new Request(url, { cache: 'reload' })` during `install` so GitHub Pages' 10-minute `Cache-Control: max-age=600` never pairs a new `index.html` with a stale `app.js` / `styles.css`. Bump `CACHE_VERSION`.
- [x] **6.2 Use MLB Stats API `dayNight` field for Day/Night filter** (`src/api.js`, `src/schedule.js`)
  - Add `dayNight` to `SCHEDULE_FIELDS` and filter by ballpark day/night instead of the viewer's browser timezone (`getHours() < 17`). Keep local-hour heuristic only as fallback when `dayNight` is absent.
- [x] **6.3 Filter `sportId=17` (AFL) to `leagueId=119`** (`src/teams.js`, `src/api.js`)
  - `sportId=17` returns all Winter Leagues (LIDOM, LMP, LVBP, LBPRC) across Oct–Feb unless constrained by `leagueId=119`. Scope AFL cleanly now and handle full Winter Leagues separately in Phase 8.
- [x] **6.4 Fix `popstate` default resets** (`src/url.js`)
  - Reset all URL-backed state fields to their defaults at the start of `applyUrlState()` so browser Back/Forward clears omitted flags (`full`, `travel`, `offday`, `dim`, `team`, `dn`, `milb`, `orgs`, `levels`).
- [x] **6.5 Refresh open detail drawer live linescore during 60s polling** (`src/api.js`, `src/detail.js`)
  - When `liveRefreshTick()` runs while a game detail drawer is open, re-fetch `fetchGameDetails(pks)` so inning, outs, and base runners stay live alongside scores.
- [x] **6.6 Fix theme-switch leader-line colors & LRU cache eviction** (`src/markers.js`, `src/api.js`)
  - Refresh `leaderLine` / `anchorDot` stroke/fill colors in `repositionExistingMarkers()` when theme changes.
  - Evict `localStorage` schedule cache entries oldest-first (`fetchedAt`) on `QuotaExceededError` instead of deleting all cached levels at once.
- [x] **6.7 Clean up dead code, listener leaks & doc drift** (`src/ui.js`, `src/utils.js`, `src/api.js`, `src/schedule.js`, `index.html`, `README.md`)
  - Remove no-op `updateFreshnessLabel()` and unused `getLocalTimeZoneShort()`.
  - Clean up `visibilitychange` / `online` listeners in `stopLiveRefresh()`.
  - Remove hardcoded `state.season > 2025` fallback guard in `loadEnabledLevels()`.
  - Fix stale `index.html` comment (`src/` vs `js/`), `README.md` histogram mention, and clarify `btn-levels-all` label (`Pro` / `All MLB/MiLB`).

---

## Phase 7: High-Impact UX & Map Polish (Easy → Medium)

- [x] **7.1 Visible `Today` button on scrubber bar** (`index.html`, `src/events.js`, `src/markers.js`, `styles.css`)
  - Add a compact `Today` (or `Opening Day` off-season) button beside the date picker so mouse & mobile users don't need to know the `T` shortcut.
- [x] **7.2 Quick "Season map" trace buttons in sidebar + mileage in map pill** (`src/sidebar.js`, `src/markers.js`, `styles.css`)
  - Add a one-click trace icon button on each team row in **Filters → Teams** and surface trip count + mileage directly inside the `#status-tracing` pill on the map.
- [x] **7.3 Toggleable "Games today" list view** (`index.html`, `src/detail.js` or `src/games-list.js`, `src/events.js`, `styles.css`)
  - Add a `Games` button/drawer showing today's filtered matchups (logos, scores/times, live badge, level tag) where clicking any game flies to its ballpark and opens its scorecard—especially helpful on mobile.
- [x] **7.4 Series context (`Game X of Y`) in ballpark detail drawer** (`src/api.js`, `src/detail.js`)
  - Include `seriesGameNumber` and `gamesInSeries` in `SCHEDULE_FIELDS` and display series context on matchup cards.
- [x] **7.5 Curved geodesic / arc polylines for travel routes** (`src/markers.js`)
  - Replace straight Mercator segments with subtle quadratic/great-circle arcs so out-and-back legs don't overlap and trans-continental/trans-Pacific routes read cleanly.
- [x] **7.6 Simplify shareable URLs to date-only (`?date=YYYY-MM-DD`) or root** (`src/url.js`, `test/urlcodec.test.js`, `README.md`)
  - Keep the address bar and Share links minimal and human-friendly (`?date=2026-07-04`, inferring `season` from the date year), dropping all `season`, `levels`, `orgs`, `milb`, display-toggle, and viewport query params.
- [x] **7.7 Spatial-grid de-overlapper & zoom throttling for dense maps** (`src/markers.js`, `src/map.js`)
  - Replaced the $O(N^2)$ pair loop with a spatial hash grid for >32 venues and deferred continuous-zoom repositioning when >50 markers are active, keeping full team-logo matchup pills stacked neatly at all zoom levels.
- [x] **7.8 Schedule Table view (grouped by day & league) + viewport-safe toolbar/league tooltips** (`index.html`, `src/detail.js`, `src/ui.js`, `src/events.js`, `styles.css`)
  - Added a top-bar `Map` / `Table` view switch with `1 day` / `7 days` / `14 days` window, grouping games by day and (when >1 league is active) by league; clicking any game switches to Map view on that date, flies to the park, and opens its scorecard.
  - Replaced CSS pseudo-element tooltips with a global viewport-clamped floating tooltip (`#ui-tooltip`) across all league chips and top-toolbar buttons so tooltips never clip out of the sidebar or off-screen.

---

## Phase 8: Extra MLB Stats API Leagues (Easy)

- [x] **8.1 Audit live `sportId`s in `statsapi.mlb.com/api/v1/sports`**
  - Audited `16` (Rookie/Complex: 78 venues, 55 missing coords—mostly DSL academies & shared backfields), `23` (Mexican League / LMB: 20 teams, 970 games, 21 venues—does NOT include US Partner Leagues), `17` (Winter Leagues: 100 AFL games with `leagueId=119`, only 1 missing venue), `22` (only 909 showcase games), `31`/`32` (0 games).
- [x] **8.2 Add verified MLB Stats API levels to `LEVELS`** (`src/teams.js`, `src/api.js`, `index.html`, `styles.css`)
  - Added **Mexican League (`sportId=23`, LMB)** with 100% stadium coordinate coverage (diacritic-insensitive matching for all 20 LMB ballparks + Kino Veterans Memorial Stadium for AFL).
  - Grouped level chips in **Filters → Teams** into *Pro affiliated* (`MLB`, `AAA`, `AA`, `A+`, `A`) and *International & Fall* (`LMB`, `WBC`, `AFL`).
- [x] **8.3 Automated & Manual QA (Phase 8)**
  - **Automated:** Added LMB (`23`) normalization, diacritic-insensitive venue matching, and URL round-trip tests in `test/normalize.test.js` and `test/urlcodec.test.js`.
  - **Manual website QA:** Toggle `LMB` in Filters, scrub mid-season dates (April–August), verify Mexican & Laredo TX pins, and test Share URL reload.

---

## Phase 9: Pluggable Level Sources, Storage & Scaling Architecture (Medium)

- [ ] **9.1 Abstract level fetching & per-source capabilities** (`src/api.js`, `src/teams.js`, `src/detail.js`, `src/utils.js`)
  - Support a `source` descriptor per level (`mlb-api` vs. `static-json` at `./data/${season}_${levelKey}.json`) returning the same `{ teams, gamesByDate }` shape.
  - Attach capability flags/builders per source: `supportsLivePolling`, `supportsDetailHydration`, `logoUrl(team)`, `gameUrl(game)`, `teamUrl(team)` so non-MLB games never fire bogus `statsapi.mlb.com` hydration/polling requests or broken `mlb.com/gameday` links.
  - Update CSP `img-src` in `index.html` if external logo hosts (e.g. `a.espncdn.com`) are used.
- [ ] **9.2 Namespace external IDs & support composite keys** (`src/state.js`, `src/schedule.js`, `src/sidebar.js`, `src/markers.js`, `src/url.js`)
  - Key overrides, sidebar daily statuses, and active-team sets by `${levelId}_${teamId}` instead of bare `teamId` so external IDs (e.g. ESPN college IDs) never collide with MLB IDs (e.g. Yankees `147`).
  - Support string-safe level keys (or reserved numeric IDs) consistently in `url.js`.
- [ ] **9.3 Move large schedule caching out of `localStorage`** (`src/api.js`, `sw.js`)
  - Do not copy multi-MB `static-json` files into 5 MB `localStorage`; rely on Service Worker Cache Storage (`caches.open`) for `./data/*.json` or migrate schedule caching to IndexedDB.
- [x] **9.4 Collapsible league groups & lazy sidebar rendering** (`src/sidebar.js`, `index.html`, `styles.css`)
  - Renamed the second team-filter tab to **League clubs** (covering AAA, AA, A+, A, LMB, WBC, and AFL), added collapsible `<details>` league sections with per-league select/deselect checkboxes, and added `loading="lazy"` on sidebar team mini-logos.
- [ ] **9.5 Optional bundler upgrade (`esbuild`)** (`scripts/build.mjs`, `package.json`)
  - Replace regex-concatenation bundler with `esbuild` (devDependency only, still zero runtime deps, single `app.js` output) to prevent flat-scope identifier collisions as more source modules are added.
- [ ] **9.6 Automated & Manual QA (Phase 9)**
  - **Automated:** Unit tests in `test/fetch.test.js` and `test/cache.test.js` mocking `static-json` fetches, 404/network fallback, composite ID isolation, and non-MLB detail rendering.
  - **Manual website QA:** Test offline reload (DevTools → Network → Offline) with a static-JSON level cached, and verify Share links preserve grouped level selections.

---

## Phase 10: College Baseball (NCAA D1) & Future Leagues (Hard)

- [ ] **10.1 Curated NCAA D1 venue coordinate dictionary** (`scripts/`, `data/venues/`)
  - Build a one-time geocoded `lat`/`lng` lookup JSON for ~300 NCAA D1 ballparks plus common neutral-site tournament parks (e.g., Shriners Children's College Classic, Omaha / CWS).
- [ ] **10.2 Scheduled GitHub Action NCAA D1 schedule generator** (`.github/workflows/`, `scripts/`)
  - Fetch ESPN's `site.api.espn.com/apis/site/v2/sports/baseball/college-baseball/scoreboard?dates=YYYYMMDD&groups=50&limit=500` (using `groups=50&limit=500` so busy Saturdays aren't truncated to Top 25).
  - Use a rolling daily window (yesterday through +14 days) plus weekly full-season backfill rather than hammering all ~135 days daily.
  - Report unmatched venues in CI logs/summary instead of silently dropping games.
  - **Deploy generated `data/*.json` via GitHub Pages artifact (`actions/deploy-pages`) or an orphan data branch — do NOT commit multi-MB daily JSONs to `main` git history.**
- [ ] **10.3 Conference sub-filters & dense-map verification (150–300+ pins)** (`src/sidebar.js`, `src/markers.js`)
  - Add conference sub-filters (SEC, ACC, Big 12, Big Ten, etc.) and rely on Phase 7.7 LOD/clustering for smooth 60fps panning/zooming on busy college Fridays/Saturdays.
- [ ] **10.4 Evaluate Wood-Bat Summer Leagues only if stable feeds exist**
  - Cape Cod, Northwoods, Coastal Plain, and West Coast leagues sit on disparate web platforms (Pointstreak, PrestoSports, SportsEngine) with no unified JSON API. Only add leagues that expose a reliable public JSON or `.ics` feed to avoid brittle HTML scraping.
- [ ] **10.5 Automated & Manual QA (Phase 10)**
  - **Automated:** Schema validation tests in `test/normalize.test.js` ensuring every generated `data/*.json` entry has valid `lat`/`lng`, ISO date, and namespaced team IDs; zero unplaced-venue regressions.
  - **Manual website QA:**
    1. Load a busy college Friday/Saturday (March/April) and verify smooth panning/zooming with 150+ markers.
    2. Filter by conference or single school and verify the scrubber's Home/Away strip works for college teams.
    3. Test on mobile (375px width) for drawer swipe-to-dismiss, legible marker badges, and fast initial load with new levels disabled by default.
