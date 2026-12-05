# Baseball Schedule Map

An interactive, client-side single-page web application that maps where Major League Baseball (MLB) and Minor League Baseball (MiLB) teams play on any date of the season. Zero backend, zero build steps, and zero API keys required — ready out of the box for **GitHub Pages**.

## Features

- **MLB & Minor League Levels:** Toggle any combination of **MLB** (`sportId=1`), **Triple-A** (`11`), **Double-A** (`12`), **High-A** (`13`), and **Single-A** (`14`) live from the public MLB Stats API.
- **Zero-Setup Basemap:** Uses Leaflet.js with free Esri World Dark Gray / Light Gray Canvas tiles — no API key or token required, works both locally and on GitHub Pages.
- **Organization & Club Filtering:**
  - Filter by any of the **30 MLB organizations** (grouped by AL/NL division) to automatically track an entire farm system from MLB down to Single-A.
  - Switch to the **MiLB clubs** tab to search and filter individual Minor League teams by level and league.
  - Toggle **Show off-day teams at home park** and **Dim unselected matchups**.
- **Season Time Scrubber & Timelapse:**
  - Full-width date slider with a game-density histogram, clickable holiday/milestone ticks, `Prev day` / `Next day`, synced calendar picker, and `Play` / `Pause` timelapse (`1x`, `2x`, `4x`).
- **Ballpark Detail Scorecard:** Clicking any marker opens a docked panel showing venue location, level & league badges, `Away @ Home` matchups, affiliate parent orgs for MiLB clubs, local-timezone first pitch times, doubleheaders (`2x`), postponements (`PPD`), and final/live scores.
- **Instant Scrubbing:** Normalized schedules are cached per season and level in `localStorage` and memory (short TTL for the current season, longer for past/future ones).
- **Shareable Links:** The address bar always reflects the view — season, date, levels, org filter, travel/route options and map position — so any view can be copied and shared.
- **Live Today View:** While you're looking at today, only today's games are re-polled every minute (scores, live dots, postponements). Paused in background tabs.
- **Resilient:** Requests time out and retry with backoff; if the MLB Stats API is unreachable the last saved schedule is shown with a banner instead of an error.
- **Installable & Offline-Capable:** PWA manifest + service worker cache the app shell.
- **Keyboard & Screen-Reader Friendly:** Focusable, labelled markers; arrow-key day stepping; focus management for the drawer and filters; live-region announcements; reduced-motion support. Press `?` for shortcuts.

## Keyboard Shortcuts

| Key | Action |
| --- | --- |
| `←` / `→` | Previous / next day |
| `Space` | Play / pause timelapse |
| `T` | Jump to today / Opening Day |
| `N` | Jump to next game day |
| `F` | Open / close filters |
| `Esc` | Close drawer, filters or dialog |
| `?` | Show shortcuts |

## URL Parameters

`?season=2026&date=2026-07-04&levels=1,11&orgs=147,121&team=1_147&full=1&travel=1&offday=1&dim=1&map=39.4,-96.2,4`

All optional; invalid values are ignored.

## Project Layout

```
index.html            markup
styles.css            styles (design tokens at the top)
app.js                bundled script for file:// & GitHub Pages (built from src/)
sw.js, manifest.webmanifest, assets/    PWA shell, icons & self-hosted fonts
src/
  main.js             bootstrap & DOM refs
  state.js            config constants, app state, `dom` refs, Leaflet handles (`view`)
  teams.js            30 MLB franchises, ballpark fallbacks, special venues
  api.js              Stats API fetch/retry, normalisation, localStorage cache, live refresh
  schedule.js         level loading, date ranges, filters & game status helpers
  scrubber.js         timeline histogram, holiday ticks, timelapse playback
  map.js              Leaflet init, basemaps, theme, marker scale
  markers.js          marker rendering, de-overlap layout, travel routes
  detail.js           ballpark drawer (+ mobile swipe-to-dismiss)
  sidebar.js          org / MiLB club filters
  ui.js               status banners, live-region announcer, keyboard shortcuts
  url.js              shareable URL encode/decode + history sync
  events.js           DOM event wiring
  utils.js            date/timezone helpers, formatting & auto-escaping `html` helper
scripts/build.mjs     zero-dependency bundler (src/ -> app.js)
test/                 node:test unit tests (no browser needed)
```

All markup built from API data goes through the `html` tagged template in `src/utils.js`, which escapes every interpolation by default; `setHtml()` refuses plain strings.

## Local Preview

Open `index.html` directly in your browser, or serve locally:

```bash
npm start            # python3 -m http.server 8000
```

Then visit `http://localhost:8000`.

## Development

```bash
npm install          # dev tooling only (eslint, prettier) — nothing ships from node_modules
npm run build        # bundle src/ modules into app.js (required after editing src/)
npm run lint
npm test             # node --test test/
```

CI (`.github/workflows/ci.yml`) runs lint + tests on every push and PR.

## Deploying to GitHub Pages

1. Push the repository contents (`index.html`, `styles.css`, `app.js`, `sw.js`, `manifest.webmanifest`, `assets/`) to the `main` branch.
2. In your GitHub repository, open **Settings** → **Pages**.
3. Under **Build and deployment → Source**, select **Deploy from a branch**.
4. Select branch **`main`** and folder **`/ (root)`**, then click **Save**.
5. Your site will be live at `https://jleshnick.github.io/baseball-schedule-map/`.

When editing files under `src/`, run `npm run build` to regenerate `app.js` and bump `CACHE_VERSION` in `sw.js` for user-visible releases.
