# MovieDB

A movie and TV discovery web app powered by [The Movie Database (TMDB) API](https://www.themoviedb.org/), built with React, Tailwind CSS, and DaisyUI.

**Live demo:** [moviexplorer.netlify.app](https://moviexplorer.netlify.app/)

## Features

- **Home spotlight** — Auto-rotating trending hero, genre discovery ribbon (separate Movie/TV lists), *Today / This Week* trending toggle, *Top 10 Rated* strip, and curated rows.
- **Browse & filter** — Popular, top-rated, and upcoming movies; popular, top-rated, and on-air TV shows; and genre discovery with movie/TV switching and TMDB-safe pagination.
- **Multi-search** — Debounced navbar search dropdown with abortable requests and a full paginated search page with `All / Movies / TV Shows / People` filters.
- **Rich detail pages** — Full-bleed backdrop heroes, trailers, streaming watch providers, box office & production info, reviews, image/poster lightbox with keyboard navigation, cast carousels, similar titles, and person acting + crew filmographies.
- **TMDB account lists** — Favorites, watchlist, personal 1–10 ratings, and a `/account` (*My Lists*) page with session revocation on sign-out.
- **TV episode ratings heatmap** — Lazy-loaded, scrollable season-by-episode ratings grid with tooltips and contrast-aware color tiers.
- **Smooth loading** — Reserved-aspect-ratio shimmer skeleton frames and local SVG fallbacks to prevent layout shift.
- **Themes & CI** — 16 persisted DaisyUI themes, Jest + React Testing Library tests, and GitHub Actions workflows for tests, builds, and repo hygiene checks.

## Getting Started

1. Install dependencies:
   ```bash
   npm install
   ```
2. Copy `.env.example` to `.env` and add your TMDB v3 API key:
   ```bash
   cp .env.example .env
   ```
3. Start the dev server:
   ```bash
   npm start
   ```

## Scripts

- `npm start` — Run the development server at `http://localhost:3000`.
- `npm run build` — Build the production bundle into `build/`.
- `npm test` — Run the test runner in watch mode (use `CI=true npm test -- --watchAll=false` for a single CI run).

## CI & Testing

- **Tests** — Unit and component tests live alongside source files (`*.test.js` / `*.test.jsx`) using Jest and React Testing Library (`src/setupTests.js`).
- **GitHub Actions** —
  - `.github/workflows/ci.yml` runs tests and a production build on pushes and PRs to `master`/`main`.
  - `.github/workflows/code-checks.yml` prevents tracked `.env` files, `via.placeholder.com`, `reloadDocument`, and non-standard Tailwind 3.2 opacity modifiers.
  - `.github/dependabot.yml` schedules weekly npm and GitHub Actions updates.

## Deployment

Includes `public/_redirects` for single-page app routing on Netlify. Set `REACT_APP_API_KEY` in your hosting provider's environment settings.

> **Security note:** `.env` was committed in early repository history before being removed and ignored. If any key from those commits is still active, rotate it in your TMDB account settings. This product uses the TMDB API but is not endorsed or certified by TMDB.
