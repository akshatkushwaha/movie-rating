import React, { useRef } from "react";
import { Link } from "react-router-dom";
import { ChevronLeftIcon, ChevronRightIcon } from "@heroicons/react/24/outline";

import Card from "./Card";
import CardSkeleton from "./CardSkeleton";

export default function MediaRow({
  title,
  items = [],
  mediaType,
  loading = false,
  seeAllTo,
  headerExtra,
  ranked = false,
  showMediaType = false,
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
    const distance = Math.max(container.clientWidth * 0.78, 280);
    container.scrollBy({ left: direction * distance, behavior: "smooth" });
  };

  return (
    <section className="w-full py-5 md:py-7">
      <div className="max-w-screen-2xl mx-auto px-4 md:px-8">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
          <div className="flex flex-wrap items-center gap-3">
            <h2 className="flex items-center gap-2.5 text-lg md:text-2xl font-bold tracking-tight text-base-content">
              <span
                aria-hidden="true"
                className="inline-block h-5 md:h-6 w-1 rounded-full bg-primary"
              />
              {title}
            </h2>
            {headerExtra}
          </div>
          {seeAllTo && (
            <Link
              to={seeAllTo}
              className="inline-flex items-center gap-1 rounded-full px-3.5 py-1.5 text-xs font-semibold bg-base-100/70 border border-base-content/10 text-base-content/80 hover:bg-primary hover:text-primary-content hover:border-primary transition-all"
            >
              View all
              <ChevronRightIcon className="w-3.5 h-3.5" />
            </Link>
          )}
        </div>

        <div className="relative group/row">
          <button
            type="button"
            aria-label={`Scroll ${title} left`}
            onClick={() => scrollByAmount(-1)}
            className="hidden md:flex items-center justify-center absolute -left-3 top-[38%] -translate-y-1/2 z-20 h-10 w-10 rounded-full bg-base-100/90 backdrop-blur-md text-base-content shadow-xl border border-base-content/20 opacity-0 group-hover/row:opacity-100 focus:opacity-100 transition-all hover:bg-primary hover:text-primary-content hover:border-primary hover:scale-105"
          >
            <ChevronLeftIcon className="w-5 h-5" />
          </button>

          <div
            ref={scrollRef}
            className="_scroll flex flex-row flex-nowrap gap-3 md:gap-4 overflow-x-auto pb-3 pt-1 snap-x snap-mandatory"
          >
            {loading
              ? Array.from({ length: skeletonCount }).map((_, index) => (
                  <div
                    key={index}
                    className={`shrink-0 ${
                      ranked ? "w-52 md:w-64 pl-8" : "w-40 sm:w-44 md:w-52"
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
                        ranked
                          ? "w-52 md:w-64 flex items-end"
                          : "w-40 sm:w-44 md:w-52"
                      }`}
                    >
                      {ranked && (
                        <span
                          aria-hidden="true"
                          className="select-none pointer-events-none font-black text-7xl md:text-8xl leading-none text-base-content/20 -mr-5 pb-10 z-0 tabular-nums tracking-tighter"
                        >
                          {index + 1}
                        </span>
                      )}
                      <div
                        className={
                          ranked ? "w-40 sm:w-44 md:w-48 z-10 h-full" : "w-full h-full"
                        }
                      >
                        <Card
                          {...item}
                          mediaType={resolvedType}
                          showMediaType={showMediaType}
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
            className="hidden md:flex items-center justify-center absolute -right-3 top-[38%] -translate-y-1/2 z-20 h-10 w-10 rounded-full bg-base-100/90 backdrop-blur-md text-base-content shadow-xl border border-base-content/20 opacity-0 group-hover/row:opacity-100 focus:opacity-100 transition-all hover:bg-primary hover:text-primary-content hover:border-primary hover:scale-105"
          >
            <ChevronRightIcon className="w-5 h-5" />
          </button>
        </div>
      </div>
    </section>
  );
}
