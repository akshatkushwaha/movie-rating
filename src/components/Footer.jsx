import React from "react";
import { Link } from "react-router-dom";
import { FilmIcon } from "@heroicons/react/24/outline";

export default function Footer() {
  return (
    <footer className="w-full border-t border-base-content/10 bg-base-200/50 text-base-content">
      <div className="max-w-screen-2xl mx-auto px-4 md:px-8 py-10">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-8">
          <div className="space-y-3">
            <Link to="/" className="inline-flex items-center gap-2.5">
              <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-primary text-primary-content shadow-md shadow-primary/25">
                <FilmIcon className="h-4 w-4" />
              </span>
              <span className="font-extrabold text-lg tracking-tight">
                Movie<span className="text-primary">DB</span>
              </span>
            </Link>
            <p className="text-xs text-base-content/60 max-w-xs leading-relaxed">
              Explore trending films, top-rated TV shows, episode rating
              heatmaps, trailers, and cast filmographies.
            </p>
          </div>

          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-base-content/50 mb-3">
              Discover
            </h3>
            <ul className="space-y-2 text-sm text-base-content/75">
              <li>
                <Link to="/movie/popular/1" className="hover:text-primary transition-colors">
                  Popular Movies
                </Link>
              </li>
              <li>
                <Link to="/movie/top_rated/1" className="hover:text-primary transition-colors">
                  Top Rated Movies
                </Link>
              </li>
              <li>
                <Link to="/movie/upcoming/1" className="hover:text-primary transition-colors">
                  Upcoming Movies
                </Link>
              </li>
              <li>
                <Link to="/tv/popular/1" className="hover:text-primary transition-colors">
                  Popular TV Shows
                </Link>
              </li>
              <li>
                <Link to="/tv/top_rated/1" className="hover:text-primary transition-colors">
                  Top Rated TV Shows
                </Link>
              </li>
              <li>
                <Link to="/tv/on_air/1" className="hover:text-primary transition-colors">
                  On Air TV Shows
                </Link>
              </li>
              <li>
                <Link to="/account" className="hover:text-primary transition-colors">
                  My Lists
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-base-content/50 mb-3">
              Data Source
            </h3>
            <p className="text-xs text-base-content/60 leading-relaxed">
              This product uses the{" "}
              <a
                href="https://www.themoviedb.org/"
                target="_blank"
                rel="noopener noreferrer"
                className="text-primary font-semibold hover:underline"
              >
                TMDB API
              </a>{" "}
              but is not endorsed or certified by TMDB.
            </p>
          </div>
        </div>

        <div className="mt-8 pt-5 border-t border-base-content/10 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-base-content/50">
          <span>Powered by The Movie Database</span>
          <span>&copy; {new Date().getFullYear()} MovieDB</span>
        </div>
      </div>
    </footer>
  );
}
