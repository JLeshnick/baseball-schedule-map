# Baseball Schedule Map

**[Launch Live App →](https://jleshnick.github.io/baseball-schedule-map/)**

An interactive ballpark map and schedule explorer showing where **MLB**, **Minor League (AAA–A)**, **NCAA Division I**, **Mexican League (LMB)**, **World Baseball Classic**, and **Arizona Fall League** teams play on any date from **2005 to the present**.

100% client-side, zero runtime dependencies, zero API keys — installable as an offline-capable PWA and hosted directly on **GitHub Pages**.

---

## Supported Leagues

| Group | Leagues | Coverage | Source |
| --- | --- | --- | --- |
| **Pro Affiliated** | **MLB**, **AAA**, **AA**, **A+**, **A** | All 30 MLB orgs & full farm systems (`2005–Present`) | Live MLB Stats API |
| **College** | **NCAA Division I (`D1`)** | 87 flagship ballparks (all SEC, ACC, Big 12, Big Ten + 24 top mid-majors), 300 schools | Daily GitHub Action (`data/2026_ncaa_d1.json`) |
| **International & Fall** | **Mexican League (`LMB`)**, **WBC**, **Arizona Fall League (`AFL`)** | 20 LMB parks across Mexico & Laredo TX, WBC venues worldwide, AFL parks | Live MLB Stats API |

---

## What You Can Do

### 🗺️ Interactive Ballpark Map
- **Click any ballpark pin** for a rich scorecard drawer: venue location, series context (`Game 2 of 3`), local-timezone first pitch, live inning/outs & base-runner diamond, probable pitchers, W/L/S decisions, TV broadcasts, tickets, and **Gameday / ESPN** links.
- **Smart stacking & zoom scaling:** Spatial-grid de-overlapping keeps team-logo matchup pills stacked cleanly even when multiple leagues overlap, with leader lines back to exact stadium coordinates.
- **Map styles & themes:** Switch between **Canvas**, **Terrain**, and **Satellite** basemaps (Esri tiles, no API key), **Small / Normal / Large** marker sizes, **Light / Dark** themes, off-day home-park pins, and dim-unselected mode.
- **Live game polling:** While viewing today, live scores and open scorecard linescores refresh automatically every minute (paused in background tabs).

### 📋 Schedule Table & Monthly Calendar Views
- Switch between **Map**, **Table**, and **Calendar** right in the top toolbar.
- **Table view:** Browse **1 day**, **7 days**, **14 days**, or the **Full Season** — grouped into collapsible **Day** and **League** sections with instant full-season search across teams, ballparks, cities/states, leagues, dates, and statuses. Click any row to jump straight to that ballpark on the map.
- **Calendar view:** Monthly 7-day grid with quick month pills. Shows game counts & league badges across all active leagues, or automatically transforms into a color-coded **Home/Away pocket schedule** (opponent logo, score/time, doubleheaders) when focused on a single team. Click any day to view it on the map.

### ⏱️ Season Timeline & Travel Routes
- Scrub any day of the season, jump to clickable holiday/milestone ticks (**Opening Day**, **Jackie Robinson Day**, **Memorial Day**, **July 4**, **All-Star Game**, **Labor Day**, **Postseason**), or run a **1x / 2x / 4x** timelapse.
- **Curved travel arcs:** Enable recent team trails or click any team's route icon in **Filters** to trace its **full-season road trips** (including trans-Pacific `±180°` flights), total trip count, mileage, Home/Away timeline strip, and live W–L record.

### ⭐ My Team & Remembered Settings
- **Star any team** (MLB or any league) from the Filters list or a ballpark card. A ★ chip in the header jumps to their next game; tap again to step through the schedule. Their pins get a gold ring.
- **Filters are remembered** on your device (leagues, teams, toggles). **Filters → More → Reset filters** restores defaults.
- **Resizable Filters panel** on desktop: drag its edge; the width is remembered.

### 🔍 Multi-League Filtering & Clean Sharing
- **3-tab Filters sidebar (`Teams`, `Appearance`, `More`):** Filter by MLB divisions/organizations or switch to **League clubs** with league filter pills, collapsible conferences/leagues, and per-league toggle checkboxes.
- **Date-only sharing:** Clean, readable links (`?date=2026-07-04`) via **⋮ → Share link**.
- **Built-in Help & Guide:** Click **`?`** in the header (or press `?`) anytime for a quick feature guide and keyboard shortcuts.

---

## Keyboard Shortcuts

| Key | Action |
| --- | --- |
| `←` / `→` | Previous / next day |
| `Space` | Play / pause timelapse |
| `T` | Jump to today or Opening Day |
| `N` | Jump to next game day |
| `F` | Open / close filters |
| `Esc` | Close drawer, filters, or dialog |
| `?` | Open help guide & shortcuts |

---

## Project Structure

```text
index.html                  App shell, CSP, modals & markup
styles.css                  Zinc/graphite design tokens & responsive layout
app.js                      Bundled browser script (built from src/ via npm run build)
sw.js, manifest.webmanifest Offline PWA service worker (network-first shell) & manifest
src/                        ES modules (api, detail, events, main, map, markers, schedule,
                            scrubber, sidebar, state, teams, ui, url, utils)
data/                       Curated NCAA D1 venue dictionary & generated D1 schedule JSON
assets/                     Self-hosted Leaflet 1.9.4, icons & Inter/JetBrains Mono fonts
scripts/                    build.mjs (bundler + vm.Script check), fetch-ncaa-d1.mjs
test/                       node:test unit test suite
.github/workflows/          CI (build/lint/test) & scheduled GitHub Pages deploy
IMPROVEMENT_PLAN.md         Tracked roadmap & completed phases
```

---

## Local Development

```bash
npm install                                      # dev tooling only (eslint, prettier)
npm start                                        # serve locally at http://localhost:8000
npm run build                                    # bundle src/ -> app.js (required after editing src/)
npm run lint                                     # ESLint check
npm test                                         # node --test test/*.test.js
node scripts/fetch-ncaa-d1.mjs --season 2026     # refresh NCAA D1 schedule JSON
```

CI ([.github/workflows/ci.yml](.github/workflows/ci.yml)) verifies `app.js` is up to date (`git diff --exit-code app.js`) and runs `npm run lint` + `npm test` on every push and PR.
