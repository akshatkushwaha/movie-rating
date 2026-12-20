import React, { useRef } from "react";
import { Link } from "react-router-dom";
import { ChevronLeftIcon, ChevronRightIcon } from "@heroicons/react/24/outline";

import Card from "./components/Card";
import CardSkeleton from "./components/CardSkeleton";

export default function MediaRow({
  title,
  items = [],
  mediaType,
  loading = false,
  seeAllTo,
  headerExtra,
  ranked = false,
  priorityCount = 0,
  skeletonCount = 8,
}) {
  const scrollRef = useRef(null);

  if (!loading && items.length === 0) {
    return null;
  }

  const scrollByAmount = (direction) => {
    const container = scrollRef.current;
    if (!container) return;
    const distance = Math.max(container.clientWidth * 0.75, 280);
    container.scrollBy({ left: direction * distance, behavior: "smooth" });
  };

  return (
    <section className="w-full py-5 md:py-7">
      <div className="container mx-auto px-4 md:px-8">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
          <div className="flex flex-wrap items-center gap-3">
            <h2 className="text-xl md:text-2xl font-bold text-base-content">
              {title}
            </h2>
            {headerExtra}
          </div>
          {seeAllTo && (
            <Link
              to={seeAllTo}
              className="text-sm font-semibold text-primary hover:underline flex items-center gap-1"
            >
              Explore all
              <ChevronRightIcon className="w-4 h-4" />
            </Link>
          )}
        </div>

        <div className="relative group">
          <button
            type="button"
            aria-label={`Scroll ${title} left`}
            onClick={() => scrollByAmount(-1)}
            className="hidden md:flex items-center justify-center absolute -left-3 top-1/3 z-20 h-11 w-11 rounded-full bg-base-100/90 text-base-content shadow-lg border border-base-content/10 opacity-0 group-hover:opacity-100 focus:opacity-100 transition hover:bg-primary hover:text-primary-content"
          >
            <ChevronLeftIcon className="w-5 h-5" />
          </button>

          <div
            ref={scrollRef}
            className="_scroll flex flex-row flex-nowrap gap-3 md:gap-5 overflow-x-auto pb-2 snap-x snap-mandatory"
          >
            {loading
              ? Array.from({ length: skeletonCount }).map((_, index) => (
                  <div
                    key={index}
                    className={`shrink-0 ${
                      ranked ? "w-52 md:w-64 pl-8" : "w-40 md:w-52"
                    }`}
                  >
                    <CardSkeleton />
                  </div>
                ))
              : items.map((item, index) => {
                  const resolvedType =
                    mediaType || item.media_type || (item.title ? "movie" : "tv");
                  return (
                    <div
                      key={`${resolvedType}-${item.id}`}
                      className={`shrink-0 snap-start relative ${
                        ranked ? "w-52 md:w-64 flex items-end" : "w-40 md:w-52"
                      }`}
                    >
                      {ranked && (
                        <span
                          aria-hidden="true"
                          className="select-none pointer-events-none font-black text-7xl md:text-8xl leading-none text-base-content/15 -mr-4 pb-8 z-0 tabular-nums"
                        >
                          {index + 1}
                        </span>
                      )}
                      <div className={ranked ? "w-40 md:w-52 z-10 h-full" : "w-full h-full"}>
                        <Card
                          {...item}
                          mediaType={resolvedType}
                          priority={index < priorityCount}
                        />
                      </div>
                    </div>
                  );
                })}
          </div>

          <button
            type="button"
            aria-label={`Scroll ${title} right`}
            onClick={() => scrollByAmount(1)}
            className="hidden md:flex items-center justify-center absolute -right-3 top-1/3 z-20 h-11 w-11 rounded-full bg-base-100/90 text-base-content shadow-lg border border-base-content/10 opacity-0 group-hover:opacity-100 focus:opacity-100 transition hover:bg-primary hover:text-primary-content"
          >
            <ChevronRightIcon className="w-5 h-5" />
          </button>
        </div>
      </div>
    </section>
  );
}
