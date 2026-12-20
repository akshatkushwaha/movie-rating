import React, { useMemo } from "react";
import { ChevronLeftIcon, ChevronRightIcon } from "@heroicons/react/24/outline";

function buildPageRange(currentPage, totalPages, siblingCount = 1) {
  if (totalPages <= 7) {
    return Array.from({ length: totalPages }, (_, i) => i + 1);
  }

  const leftSibling = Math.max(currentPage - siblingCount, 1);
  const rightSibling = Math.min(currentPage + siblingCount, totalPages);

  const showLeftDots = leftSibling > 2;
  const showRightDots = rightSibling < totalPages - 1;

  const pages = [1];

  if (showLeftDots) {
    pages.push("left-ellipsis");
  } else {
    for (let i = 2; i < leftSibling; i++) pages.push(i);
  }

  for (let i = leftSibling; i <= rightSibling; i++) {
    if (i !== 1 && i !== totalPages) pages.push(i);
  }

  if (showRightDots) {
    pages.push("right-ellipsis");
  } else {
    for (let i = rightSibling + 1; i < totalPages; i++) pages.push(i);
  }

  pages.push(totalPages);
  return pages;
}

export default function Pagination({ currentPage, totalPages, onPageChange }) {
  const effectiveTotalPages = Math.min(totalPages, 500);

  const items = useMemo(
    () => buildPageRange(currentPage, effectiveTotalPages, 1),
    [currentPage, effectiveTotalPages]
  );

  if (effectiveTotalPages <= 1) {
    return null;
  }

  const isFirst = currentPage <= 1;
  const isLast = currentPage >= effectiveTotalPages;

  return (
    <nav
      aria-label="Pagination"
      className="flex items-center justify-center gap-1.5 sm:gap-2 my-10 px-2"
    >
      <button
        type="button"
        disabled={isFirst}
        aria-label="Previous page"
        className="ui-btn-subtle h-10 px-3 rounded-xl"
        onClick={() => {
          if (!isFirst) onPageChange(currentPage - 1);
        }}
      >
        <ChevronLeftIcon className="h-4 w-4" />
        <span className="hidden sm:inline">Prev</span>
      </button>

      <div className="flex items-center gap-1 sm:gap-1.5 bg-base-100/60 backdrop-blur-md border border-base-content/10 rounded-2xl p-1">
        {items.map((item) => {
          if (typeof item !== "number") {
            return (
              <span
                key={item}
                aria-hidden="true"
                className="w-7 sm:w-8 text-center text-xs font-semibold text-base-content/40 select-none"
              >
                &hellip;
              </span>
            );
          }

          const isActive = item === currentPage;
          return (
            <button
              key={item}
              type="button"
              aria-current={isActive ? "page" : undefined}
              className={`min-w-[2.25rem] h-8 sm:h-9 px-2 rounded-xl text-xs sm:text-sm font-semibold tabular-nums transition-all ${
                isActive
                  ? "bg-primary text-primary-content shadow-md shadow-primary/30"
                  : "text-base-content/75 hover:bg-base-200 hover:text-base-content"
              }`}
              onClick={() => {
                if (!isActive) onPageChange(item);
              }}
            >
              {item}
            </button>
          );
        })}
      </div>

      <button
        type="button"
        disabled={isLast}
        aria-label="Next page"
        className="ui-btn-subtle h-10 px-3 rounded-xl"
        onClick={() => {
          if (!isLast) onPageChange(currentPage + 1);
        }}
      >
        <span className="hidden sm:inline">Next</span>
        <ChevronRightIcon className="h-4 w-4" />
      </button>
    </nav>
  );
}
