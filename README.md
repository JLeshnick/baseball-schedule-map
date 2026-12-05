# Baseball Schedule Map

**[Launch the Live App](https://jleshnick.github.io/baseball-schedule-map/)**

An interactive, client-side web app that maps where Major League Baseball (MLB), Minor League Baseball (MiLB), World Baseball Classic (WBC), and Arizona Fall League (AFL) teams play on any date from **2005 to the present**. Zero backend, zero runtime dependencies, and zero API keys required — ready for **GitHub Pages**.

## Features

- **Multi-Level Coverage:** Toggle any combination of **MLB** (`1`), **Triple-A** (`11`), **Double-A** (`12`), **High-A** (`13`), **Single-A** (`14`), **WBC** (`51`), and **AFL** (`17`) live from the public MLB Stats API, with quick desktop header toggles.
- **3-Tab Filter & Settings Sidebar:**
  - **Teams:** Filter by the **30 MLB organizations** (grouped by AL/NL division) to track an entire farm system, or switch to **MiLB clubs** to search and toggle individual affiliates.
  - **Appearance:** Choose **Terrain**, **Canvas**, or **Satellite** basemaps (Esri tiles, no API key), **Small / Normal / Large** marker sizes, **Show off-day teams at home park**, and **Dim unselected matchups**.
  - **More:** Toggle **recent travel trails** or trace a **single team's full-season route** (including trans-Pacific flights), filter by **All / Day / Night** first pitch, and expand the slider to **Spring Training & Postseason**.
- **Season Time Scrubber & Timelapse:**
  - Full-width date slider with a game-density histogram (or Home/Away color shading + W–L record when focused on a single team), clickable holiday/milestone ticks, `Prev day` / `Next day`, synced calendar picker, and `1x` / `2x` / `4x` timelapse.
- **Rich Ballpark Scorecard Drawer:**
  - Click any marker to view venue location, level & doubleheader/shared-venue badges, local-timezone first pitch, team homepage links, **MLB Gameday** links, and a **Route** toggle.
  - Hydrates on demand with **probable pitchers**, **live inning/outs + base-runner diamond**, **W/L/S decisions**, and **TV broadcasts**.
- **Shareable Links & Live Today Polling:**
  - One-click **Share** button copies or shares the exact URL (`season`, `date`, `levels`, `orgs`, `milb`, `venue`, `dn`, `team`, `map`, and display toggles).
  - While viewing today, only today's games re-poll every minute (paused in background tabs).
- **Offline-Capable PWA:**
  - Self-hosted Leaflet, fonts, and icons precached by `sw.js`, plus venue-deduplicated `localStorage` schedule caching with automatic stale-data fallback.
- **Accessible:** Focusable, labelled markers, keyboard shortcuts (`?`), live-region announcements, reduced-motion support, and mobile swipe-to-dismiss drawer.

## Keyboard Shortcuts

| Key | Action |
| --- | --- |
| `←` / `→` | Previous / next day |
| `Space` | Play / pause timelapse |
| `T` | Jump to today / Opening Day |
| `N` | Jump to next game day |
| `F` | Open / close filters |
| `Esc` | Close drawer, filters, or dialog |
| `?` | Show shortcuts |

## Project Layout

```text
index.html                  markup & CSP
styles.css                  design tokens & responsive layout
app.js                      bundled script for file:// & GitHub Pages (built from src/)
sw.js, manifest.webmanifest PWA service worker & manifest
assets/                     self-hosted Leaflet, icons & fonts
src/                        ES modules (api, detail, events, main, map, markers, schedule, scrubber, sidebar, state, teams, ui, url, utils)
scripts/build.mjs           zero-dependency bundler + vm.Script check (src/ -> app.js)
test/                       node:test unit tests
IMPROVEMENT_PLAN.md         completed & tracked roadmap
```

## Development

```bash
npm install          # dev tooling only (eslint, prettier)
npm start            # serve locally via python3 -m http.server 8000
npm run build        # bundle src/ modules into app.js (required after editing src/)
npm run lint         # ESLint check
npm test             # node --test test/*.test.js
```

CI (`.github/workflows/ci.yml`) builds `app.js`, verifies it is up to date (`git diff --exit-code app.js`), and runs `npm run lint` + `npm test` on every push and PR.
