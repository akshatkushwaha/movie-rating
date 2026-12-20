import React from "react";

export default function CardSkeleton() {
  return (
    <div
      aria-hidden="true"
      className="rounded-2xl overflow-hidden bg-base-100/70 border border-base-content/10 h-full flex flex-col"
    >
      <div className="skeleton-shimmer w-full aspect-[2/3]" />
      <div className="px-3 pt-3 pb-1 space-y-1.5">
        <div className="skeleton-shimmer h-4 md:h-[1.125rem] w-4/5 rounded-md" />
        <div className="skeleton-shimmer h-3 w-2/5 rounded-md" />
      </div>
      <div className="px-3 pb-3 pt-1.5 flex flex-row gap-1.5 items-center min-h-[2rem]">
        <div className="skeleton-shimmer h-5 w-14 rounded-full" />
        <div className="skeleton-shimmer h-5 w-12 rounded-full" />
      </div>
    </div>
  );
}

export function GridSkeleton({ count = 20 }) {
  return (
    <div
      aria-busy="true"
      aria-label="Loading items"
      className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-3 sm:gap-4 md:gap-5 w-full"
    >
      {Array.from({ length: count }).map((_, index) => (
        <CardSkeleton key={index} />
      ))}
    </div>
  );
}
