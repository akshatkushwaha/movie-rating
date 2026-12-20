# MovieDB

A movie and TV discovery web app powered by [The Movie Database (TMDB) API](https://www.themoviedb.org/), built with React, Tailwind CSS, and DaisyUI.

## Features

- **Home spotlight** — Auto-rotating trending hero, genre discovery ribbon (separate Movie/TV lists), *Today / This Week* trending toggle, *Top 10 Rated* strip, and curated rows.
- **Browse & filter** — Popular and upcoming movies, popular and on-air TV shows, and genre discovery with movie/TV switching and TMDB-safe pagination.
- **Multi-search** — Debounced navbar search dropdown with abortable requests and a full paginated search page for movies, TV shows, and people.
- **Rich detail pages** — Full-bleed backdrop heroes, trailers, image/poster lightbox with keyboard navigation, cast carousels, similar titles, and person biographies.
- **TV episode ratings heatmap** — Lazy-loaded, scrollable season-by-episode ratings grid with tooltips and contrast-aware color tiers.
- **Smooth loading** — Reserved-aspect-ratio shimmer skeleton frames and local SVG fallbacks to prevent layout shift.
- **Themes & TMDB auth** — 16 persisted DaisyUI themes and optional TMDB login.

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
- `npm test` — Run the test runner in watch mode.

## Deployment

Includes `public/_redirects` for single-page app routing on Netlify. Set `REACT_APP_API_KEY` in your hosting provider's environment settings.

> **Security note:** `.env` was committed in early repository history before being removed and ignored. If any key from those commits is still active, rotate it in your TMDB account settings. This product uses the TMDB API but is not endorsed or certified by TMDB.
