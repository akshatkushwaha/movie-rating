import React from "react";

export default function CardSkeleton() {
  return (
    <div
      aria-hidden="true"
      className="rounded overflow-hidden bg-base-100 h-full flex flex-col"
    >
      <div className="skeleton-shimmer w-full aspect-[2/3]" />
      <div className="pt-2 px-4 space-y-2">
        <div className="skeleton-shimmer h-5 md:h-6 w-4/5 rounded" />
        <div className="skeleton-shimmer h-3.5 md:h-4 w-1/2 rounded" />
      </div>
      <div className="my-2 px-4 flex flex-row gap-2 h-7 items-center">
        <div className="skeleton-shimmer h-6 w-16 rounded-full" />
        <div className="skeleton-shimmer h-6 w-14 rounded-full" />
      </div>
    </div>
  );
}

export function GridSkeleton({ count = 20 }) {
  return (
    <div
      aria-busy="true"
      aria-label="Loading items"
      className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 p-2 md:p-0 gap-2 md:gap-6 w-full"
    >
      {Array.from({ length: count }).map((_, index) => (
        <CardSkeleton key={index} />
      ))}
    </div>
  );
}
