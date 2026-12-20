import React, { useEffect, useRef, useState } from "react";
import { MagnifyingGlassIcon, XMarkIcon } from "@heroicons/react/24/outline";
import { Link, useLocation, useNavigate } from "react-router-dom";

import { searchMulti } from "../../api/movies";
import { createPlaceholderDataUri, tmdbImageUrl } from "../../utils/image";

function SearchDropdown({ results, query, onSelect, onViewAll }) {
  if (results.length === 0) return null;

  return (
    <div className="absolute w-full top-full mt-2 left-0 rounded-2xl bg-base-100/95 backdrop-blur-xl border border-base-content/20 shadow-2xl z-50 overflow-hidden">
      <div className="max-h-[55vh] overflow-y-auto divide-y divide-base-content/5">
        {results.map((result) => {
          const title = result.title || result.name || "Untitled";
          const imgPath = result.poster_path || result.profile_path;
          const imgUrl =
            tmdbImageUrl(imgPath, "w92") ||
            createPlaceholderDataUri(title, 92, 138);
          const year = (
            result.release_date ||
            result.first_air_date ||
            ""
          ).slice(0, 4);
          const typeLabel =
            result.media_type === "tv"
              ? "TV"
              : result.media_type === "person"
              ? "Person"
              : "Movie";

          return (
            <Link
              to={`/${result.media_type}/${result.id}`}
              key={`${result.media_type}-${result.id}`}
              onClick={onSelect}
              className="flex items-center gap-3 px-3 py-2.5 text-base-content hover:bg-base-200/80 transition-colors"
            >
              <img
                src={imgUrl}
                alt={title}
                loading="lazy"
                className="w-9 h-[54px] rounded-lg object-cover bg-base-200 shrink-0"
              />
              <div className="min-w-0 flex-1">
                <p className="text-sm font-semibold truncate">{title}</p>
                <div className="flex items-center gap-2 mt-0.5 text-xs text-base-content/60">
                  <span className="rounded bg-base-200 px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide">
                    {typeLabel}
                  </span>
                  {year && <span className="tabular-nums">{year}</span>}
                </div>
              </div>
            </Link>
          );
        })}
      </div>
      {query.trim() && (
        <button
          type="button"
          onClick={onViewAll}
          className="w-full px-4 py-2.5 text-xs font-semibold text-primary bg-base-200/50 hover:bg-base-200 border-t border-base-content/10 text-left transition-colors"
        >
          See all results for &ldquo;{query.trim()}&rdquo;
        </button>
      )}
    </div>
  );
}

export default function SearchBar({ id, className = "" }) {
  const navigate = useNavigate();
  const location = useLocation();
  const wrapperRef = useRef(null);
  const abortRef = useRef(null);
  const debounceRef = useRef(null);

  const [query, setQuery] = useState("");
  const [results, setResults] = useState([]);

  useEffect(() => {
    setResults([]);
  }, [location.pathname, location.search]);

  useEffect(() => {
    const handleOutsideClick = (event) => {
      if (!wrapperRef.current?.contains(event.target)) {
        setResults([]);
      }
    };

    document.addEventListener("mousedown", handleOutsideClick);
    return () => {
      document.removeEventListener("mousedown", handleOutsideClick);
      clearTimeout(debounceRef.current);
      if (abortRef.current) abortRef.current.abort();
    };
  }, []);

  const handleChange = (value) => {
    setQuery(value);
    clearTimeout(debounceRef.current);
    if (abortRef.current) abortRef.current.abort();

    const trimmed = value.trim();
    if (!trimmed) {
      setResults([]);
      return;
    }

    debounceRef.current = setTimeout(() => {
      const controller = new AbortController();
      abortRef.current = controller;

      searchMulti(trimmed, 1, controller.signal)
        .then((data) => {
          setResults(
            (data?.results || [])
              .filter(
                (result) =>
                  result.media_type === "movie" ||
                  result.media_type === "tv" ||
                  result.media_type === "person"
              )
              .slice(0, 8)
          );
        })
        .catch((err) => {
          if (err.name === "CanceledError" || err.code === "ERR_CANCELED") {
            return;
          }
          console.error("Search failed:", err);
        });
    }, 300);
  };

  const handleClear = () => {
    clearTimeout(debounceRef.current);
    if (abortRef.current) abortRef.current.abort();
    setQuery("");
    setResults([]);
  };

  const submitSearch = () => {
    const trimmed = query.trim();
    if (!trimmed) return;
    setResults([]);
    navigate(`/search/1?search=${encodeURIComponent(trimmed)}`);
  };

  return (
    <div ref={wrapperRef} className={`relative ${className}`}>
      <MagnifyingGlassIcon
        aria-hidden="true"
        className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 h-4 w-4 text-base-content/50"
      />
      <input
        type="text"
        name={id}
        id={id}
        value={query}
        placeholder="Search movies, shows, people..."
        className="w-full rounded-xl bg-base-100/70 border border-base-content/10 pl-9 pr-8 py-2 text-sm text-base-content placeholder:text-base-content/50 focus:outline-none focus:border-primary/60 focus:bg-base-100 transition-colors"
        onChange={(e) => handleChange(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === "Enter") submitSearch();
          else if (e.key === "Escape") setResults([]);
        }}
      />
      {query && (
        <button
          type="button"
          aria-label="Clear search"
          onClick={handleClear}
          className="absolute top-1/2 right-2.5 -translate-y-1/2 text-base-content/50 hover:text-base-content"
        >
          <XMarkIcon className="h-4 w-4" />
        </button>
      )}
      <SearchDropdown
        results={results}
        query={query}
        onSelect={() => setResults([])}
        onViewAll={submitSearch}
      />
    </div>
  );
}
