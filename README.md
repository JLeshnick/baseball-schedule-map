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
  - Full-width date slider spanning Opening Day through the Regular Season (plus a **Spring & Postseason** toggle).
  - `Prev day` / `Next day`, synced calendar picker, and `Play` / `Pause` timelapse (`1x`, `2x`, `4x`).
  - Keyboard shortcuts: `←` / `→` step day, `Space` play/pause, `F` toggle filter sidebar, `Esc` close panels.
- **Ballpark Detail Scorecard:** Clicking any marker opens a docked panel showing venue location, level & league badges, `Away @ Home` matchups, affiliate parent orgs for MiLB clubs, local-timezone first pitch times, doubleheaders (`2x`), postponements (`PPD`), and final/live scores.
- **Instant Scrubbing:** Normalized schedules are cached per season and level in `localStorage` and memory.

## Local Preview

Open `index.html` directly or serve locally:

```bash
python3 -m http.server 8000
```

Then visit `http://localhost:8000`.

## Deploying to GitHub Pages

1. Push `index.html`, `styles.css`, `app.js`, and `README.md` to the `main` branch.
2. In your GitHub repository, open **Settings** → **Pages**.
3. Under **Build and deployment → Source**, select **Deploy from a branch**.
4. Select branch **`main`** and folder **`/ (root)`**, then click **Save**.
5. Your site will be live at `https://jleshnick.github.io/baseball-schedule-map/`.
