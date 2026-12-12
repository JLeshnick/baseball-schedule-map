# Baseball Schedule Map — Improvement Plan

Living checklist for improving **Baseball Schedule Map**. Update checkboxes (`- [x]`) as items are completed.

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
  - Removed `.brand-tagline`, `#btn-reset-view`, `#btn-refresh-data`, `#btn-shortcuts` (keyboard `?` still works), and the GitHub link from the header.
  - Kept `.brand-title` visible on mobile (`<= 680px`) and compacted the `Filters` label + `.brand-mark` at `<= 480px` so the title fits cleanly on 375px screens.
- [x] **5.2 Simplify scrubber bar & remove multi-team histogram** (`src/scrubber.js`, `src/markers.js`, `src/ui.js`, `index.html`, `styles.css`)
  - Removed the multi-team game-density bar chart; kept `#scrubber-histogram` strictly as a slim `6px` Home/Away strip when focused on a single team.
  - Removed `"Busiest day"` tick from `computeSpecialDates()`, hid `"Regular season"` `#phase-badge` noise, and removed `#timezone-hint` from the scrubber header.
- [x] **5.3 Regression tests for decluttered UI** (`test/sw.test.js`, `test/game-status.test.js`)
  - Verified removed toolbar IDs/elements stay out of `index.html` and `computeSpecialDates()` omits `"Busiest day"`.
- [ ] **5.4 Optional app rename in header** (`index.html`, `manifest.webmanifest`, `README.md`)
  - Pick a shorter, broader name (e.g., *Ballpark Map*, *Diamond Map*, *Baseball Map*) once confirmed.

---

## Phase 6: Extra MLB Stats API Leagues (Easiest League Expansion)

- [ ] **6.1 Audit live `sportId`s in `statsapi.mlb.com/api/v1/sports`**
  - Verify active seasons/data for Rookie/Complex (`16`), Independent/Partner (`23`), and broader Winter Leagues (`17`).
- [ ] **6.2 Add `16` (Rookie/Complex) & `23` (Partner/Independent) to `LEVELS`** (`src/teams.js`, `index.html`, `src/sidebar.js`, `src/url.js`)
  - Group level toggles in **Filters → Teams** (e.g., *Pro Affiliated*, *Partner / Independent*, *Special / Fall*).
  - Ensure `resolveCoordinates()` and `fetchMissingVenueCoords()` place minor/partner ballparks accurately.
- [ ] **6.3 Automated & Manual QA (Phase 6)**
  - **Automated:** Add normalization & URL round-trip tests in `test/normalize.test.js` and `test/urlcodec.test.js` for new `sportId`s.
  - **Manual website QA:** Toggle each new level in Filters, scrub mid-season dates (June–August), click pins to verify venue names/coords, and test Share URL reload.

---

## Phase 7: Pluggable Level Sources & Grouped Filter Architecture

- [ ] **7.1 Abstract level fetching in `src/api.js`** (`src/api.js`, `src/teams.js`)
  - Support a `source` descriptor per level (`mlb-api` vs. `static-json` at `./data/${season}_${levelKey}.json`) returning the same `{ teams, gamesByDate }` shape.
  - Keep `localStorage` caching, offline stale fallback, and `sw.js` precaching/runtime caching working seamlessly for static JSON levels.
- [ ] **7.2 Collapsible league groups & search/filter scaling** (`src/sidebar.js`, `index.html`, `styles.css`)
  - Add collapsible sections in **Filters → Teams** so enabling large leagues (e.g., 300+ college teams) doesn't clutter MLB/MiLB views.
  - Keep only **MLB** enabled by default on fresh load.
- [ ] **7.3 Automated & Manual QA (Phase 7)**
  - **Automated:** Unit tests in `test/fetch.test.js` and `test/cache.test.js` mocking `static-json` fetches, 404/network fallback, and cache eviction.
  - **Manual website QA:** Test offline reload (DevTools → Network → Offline) with a static-JSON level cached, and verify Share links preserve grouped level selections.

---

## Phase 8: College Baseball (NCAA D1) & Wood-Bat / Independent Pro Leagues

- [ ] **8.1 Curated venue coordinate dictionaries** (`scripts/`, `data/venues/`)
  - Build one-time geocoded `lat`/`lng` lookup JSONs for NCAA D1 ballparks, Independent Pro parks (Frontier, American Association, Pioneer, Atlantic), and Wood-Bat Summer parks (Cape Cod, Northwoods, Coastal Plain, West Coast).
- [ ] **8.2 Scheduled GitHub Action schedule generator** (`.github/workflows/`, `scripts/`)
  - **College D1:** Fetch ESPN's public `college-baseball/scoreboard?dates=YYYYMMDD` across Feb–June, join against the D1 venue dictionary, and output `data/${season}_ncaa_d1.json` (with conference tags for filtering).
  - **Indy & Wood-Bat:** Fetch/parse each league's public schedule feed into `data/${season}_indy.json` and `data/${season}_woodbat.json`.
  - Run daily during active seasons via GitHub Actions and commit/deploy updated JSONs.
- [ ] **8.3 Conference / league sub-filters & dense-map UX** (`src/sidebar.js`, `src/markers.js`)
  - Add conference/league sub-filters (e.g., SEC, ACC, Big 12, Cape Cod, Northwoods) and test map performance with 150+ simultaneous pins.
- [ ] **8.4 Automated & Manual QA (Phase 8)**
  - **Automated:** Schema validation tests in `test/normalize.test.js` ensuring every generated `data/*.json` entry has valid `lat`/`lng`, ISO date, and team IDs; zero unplaced-venue regressions.
  - **Manual website QA:**
    1. Load a busy college Friday/Saturday (e.g., March/April) and verify smooth panning/zooming with 100+ markers.
    2. Filter by conference or single school and verify the scrubber's Home/Away strip works for college/indy teams.
    3. Test on mobile (375px width) for drawer swipe-to-dismiss, legible marker badges, and fast initial load with new levels disabled by default.
