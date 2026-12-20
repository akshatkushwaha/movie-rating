import React, { useCallback, useEffect, useState } from "react";
import { XMarkIcon } from "@heroicons/react/24/outline";

import { getSeasonsDetails } from "../api/tv";

function getRatingStyle(rating) {
  if (!rating || rating <= 0) {
    return { backgroundColor: "hsl(var(--b2))", color: "hsl(var(--bc) / 0.5)" };
  }

  let r;
  let g;
  let b;
  if (rating < 5) {
    const t = rating / 5;
    r = 185 + (234 - 185) * t;
    g = 28 + (179 - 28) * t;
    b = 28 + (8 - 28) * t;
  } else {
    const t = (rating - 5) / 5;
    r = 234 + (22 - 234) * t;
    g = 179 + (163 - 179) * t;
    b = 8 + (74 - 8) * t;
  }

  const rr = Math.round(r);
  const gg = Math.round(g);
  const bb = Math.round(b);
  const luminance = (0.299 * rr + 0.587 * gg + 0.114 * bb) / 255;

  return {
    backgroundColor: `rgb(${rr}, ${gg}, ${bb})`,
    color: luminance > 0.62 ? "#111827" : "#f9fafb",
  };
}

export default function VotingsHeatMapView({
  tvId,
  tvName = "",
  numberOfSeasons = 0,
  display,
  setDisplay,
}) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [seasonsDetails, setSeasonsDetails] = useState([]);
  const [loadedTvId, setLoadedTvId] = useState(null);

  const closeModal = useCallback(() => {
    setDisplay(false);
    document.body.classList.remove("overflow-hidden");
  }, [setDisplay]);

  useEffect(() => {
    if (!display) return;

    const onKeyDown = (event) => {
      if (event.key === "Escape") closeModal();
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [display, closeModal]);

  useEffect(() => {
    return () => {
      document.body.classList.remove("overflow-hidden");
    };
  }, []);

  useEffect(() => {
    if (tvId !== loadedTvId) {
      setSeasonsDetails([]);
      setError(null);
    }
  }, [tvId, loadedTvId]);

  useEffect(() => {
    if (!display || !tvId || numberOfSeasons <= 0) return;
    if (loadedTvId === tvId && seasonsDetails.length > 0) return;

    let ignore = false;
    setLoading(true);
    setError(null);

    const requests = [];
    for (let i = 1; i <= numberOfSeasons; i++) {
      requests.push(getSeasonsDetails(tvId, i));
    }

    Promise.allSettled(requests).then((results) => {
      if (ignore) return;
      const fulfilled = results
        .filter((res) => res.status === "fulfilled" && res.value?.data)
        .map((res) => res.value.data)
        .sort((a, b) => a.season_number - b.season_number);

      if (fulfilled.length === 0) {
        setError("Could not load episode ratings for this show.");
      } else {
        setSeasonsDetails(fulfilled);
        setLoadedTvId(tvId);
      }
      setLoading(false);
    });

    return () => {
      ignore = true;
    };
  }, [display, tvId, numberOfSeasons, loadedTvId, seasonsDetails.length]);

  if (!display) {
    return null;
  }

  const maxEpisodes = seasonsDetails.reduce(
    (max, season) => Math.max(max, season.episodes?.length || 0),
    0
  );

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`${tvName} episode ratings heatmap`}
      onClick={closeModal}
      className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-3 sm:p-6"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-6xl max-h-[88vh] flex flex-col rounded-2xl bg-base-100 border border-base-content/10 shadow-2xl overflow-hidden text-base-content"
      >
        <div className="flex items-center justify-between gap-4 px-5 py-4 border-b border-base-content/10">
          <div className="min-w-0">
            <p className="text-[11px] font-bold uppercase tracking-widest text-primary">
              Episode Ratings
            </p>
            <h2 className="text-lg md:text-xl font-bold truncate">
              {tvName ? `${tvName} — Heatmap` : "Votes Heatmap"}
            </h2>
          </div>
          <button
            type="button"
            aria-label="Close heatmap"
            onClick={closeModal}
            className="h-9 w-9 rounded-xl bg-base-200 hover:bg-base-300 border border-base-content/10 flex items-center justify-center transition-colors shrink-0"
          >
            <XMarkIcon className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-auto p-4 sm:p-6">
          {loading ? (
            <div className="space-y-2">
              {Array.from({ length: Math.min(numberOfSeasons, 6) }).map(
                (_, rowIdx) => (
                  <div key={rowIdx} className="flex gap-2">
                    <div className="skeleton-shimmer h-10 w-12 rounded-lg shrink-0" />
                    {Array.from({ length: 10 }).map((__, colIdx) => (
                      <div
                        key={colIdx}
                        className="skeleton-shimmer h-10 w-12 rounded-lg shrink-0"
                      />
                    ))}
                  </div>
                )
              )}
            </div>
          ) : error ? (
            <div className="py-16 text-center text-sm text-base-content/70">
              {error}
            </div>
          ) : (
            <table className="border-separate border-spacing-1.5 text-center mx-auto">
              <thead>
                <tr>
                  <th className="sticky left-0 z-10 bg-base-100 px-2 py-1 text-[11px] font-bold text-base-content/50 uppercase">
                    Ep
                  </th>
                  {Array.from({ length: maxEpisodes }).map((_, index) => (
                    <th
                      key={index}
                      className="px-2 py-1 text-[11px] font-semibold text-base-content/50 tabular-nums"
                    >
                      {index + 1}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {seasonsDetails.map((season) => (
                  <tr key={season.id}>
                    <th className="sticky left-0 z-10 bg-base-100 px-3 py-2 text-xs font-bold text-base-content/80 rounded-lg">
                      S{season.season_number}
                    </th>
                    {season.episodes?.map((episode) => {
                      const hasScore =
                        typeof episode.vote_average === "number" &&
                        episode.vote_average > 0;
                      const formatted = hasScore
                        ? episode.vote_average.toFixed(1)
                        : "–";

                      return (
                        <td
                          key={episode.id}
                          title={`S${season.season_number}E${episode.episode_number}: ${episode.name}${
                            episode.air_date ? ` (${episode.air_date})` : ""
                          }${hasScore ? ` — ${formatted}/10` : " — Unrated"}`}
                          style={getRatingStyle(episode.vote_average)}
                          className="min-w-[2.75rem] h-10 px-2 rounded-lg text-xs font-bold tabular-nums transition-transform hover:scale-110 cursor-default"
                        >
                          {formatted}
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-3 border-t border-base-content/10 bg-base-200/40 text-xs text-base-content/70">
          <div className="flex items-center gap-2">
            <span>Low</span>
            <div className="flex gap-1">
              {[2, 4, 5.5, 7, 8.5, 9.5].map((score) => (
                <span
                  key={score}
                  style={getRatingStyle(score)}
                  className="inline-block h-3.5 w-6 rounded"
                />
              ))}
            </div>
            <span>High</span>
          </div>
          <span>Hover any cell for episode details</span>
        </div>
      </div>
    </div>
  );
}
