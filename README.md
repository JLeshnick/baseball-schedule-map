# MLB Schedule Map

An interactive, pure client-side single-page web application that plots where all 30 Major League Baseball teams are playing on any day of the season. Designed for zero-config static hosting on **GitHub Pages** with no build step, backend server, or API keys.

## Features

- **Interactive Ballpark Map:** Powered by [Leaflet.js](https://leafletjs.com/) with clean **CartoDB Dark Matter** and **CartoDB Positron** basemaps plus a light/dark theme toggle.
- **Live MLB Stats API Data & Instant Scrubbing:** Fetches full-season schedules directly from `https://statsapi.mlb.com/api/v1/schedule` and caches normalized responses in `localStorage` and memory for zero-lag date scrubbing.
- **Season Time Scrubber & Timelapse:**
  - Full-width date slider spanning Opening Day through the Regular Season (with an optional **Spring & Postseason** toggle).
  - `< Prev Day` / `Next Day >` buttons, synced calendar date picker, and **Play / Pause** timelapse (`1x`, `2x`, `4x`).
  - Keyboard shortcuts: `←` / `→` to step days, `Space` to play/pause, `F` to toggle team filters, and `Esc` to close panels.
- **Rich Matchup & Venue Markers:**
  - Official MLB team SVG logos paired as `Away @ Home` badges at each venue's exact coordinates (with a complete 30-stadium fallback coordinate dictionary).
  - Doubleheaders flagged with a `2x` badge; postponed games styled with `PPD`; neutral-site and international games (Tokyo, London, Mexico City, Field of Dreams, etc.) plotted accurately with quick jump chips when off-screen.
  - Clicking any ballpark opens a detail card with venue info, first pitch times in your local timezone, game statuses, and final/live scores.
- **Collapsible Team Filter Sidebar:**
  - All 30 teams grouped by League & Division (`AL/NL East, Central, West`) with daily `HOME` / `AWAY` / `OFF` / `PPD` tags.
  - Quick actions (**Select All**, **Clear All**, **AL**, **NL**, division toggles), **Show Off-Day Teams at Home Park**, and **Dim Unselected Matchups**.

## Local Preview

Because it is a pure static site with relative asset paths, you can open `index.html` directly or serve the directory locally:

```bash
python3 -m http.server 8000
```

Then visit `http://localhost:8000`.

## Deploying to GitHub Pages

1. Push `index.html`, `styles.css`, `app.js`, and `README.md` to the `main` branch of your GitHub repository.
2. Open your repository on GitHub and go to **Settings** → **Pages**.
3. Under **Build and deployment → Source**, select **Deploy from a branch**.
4. Under **Branch**, choose **`main`** and folder **`/ (root)`**, then click **Save**.
5. Wait ~1–2 minutes for GitHub Actions to publish your site. It will be live at `https://<your-username>.github.io/<repo-name>/`.

## Files

- `index.html` — Semantic page structure, Leaflet CDN imports, and accessible UI shell
- `styles.css` — Responsive light/dark theme styling and custom map markers
- `app.js` — MLB Stats API client, caching layer, 30-team/ballpark fallback data, Leaflet rendering, team filtering, and timelapse controls
