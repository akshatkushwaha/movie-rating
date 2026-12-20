import React, { useMemo } from "react";

export default function Pagination({
  currentPage,
  totalPages,
  onPageChange,
  maxVisible = 10,
}) {
  const effectiveTotalPages = Math.min(totalPages, 500);

  const pageNumbers = useMemo(() => {
    if (effectiveTotalPages <= 0) return [];

    const maxBefore = Math.floor(maxVisible / 2);
    const maxAfter = Math.ceil(maxVisible / 2) - 1;

    let startPage;
    let endPage;

    if (effectiveTotalPages <= maxVisible) {
      startPage = 1;
      endPage = effectiveTotalPages;
    } else if (currentPage <= maxBefore) {
      startPage = 1;
      endPage = maxVisible;
    } else if (currentPage + maxAfter >= effectiveTotalPages) {
      startPage = effectiveTotalPages - maxVisible + 1;
      endPage = effectiveTotalPages;
    } else {
      startPage = currentPage - maxBefore;
      endPage = currentPage + maxAfter;
    }

    const pages = [];
    for (let i = startPage; i <= endPage; i++) {
      pages.push(i);
    }
    return pages;
  }, [currentPage, effectiveTotalPages, maxVisible]);

  if (effectiveTotalPages <= 1) {
    return null;
  }

  const isFirst = currentPage <= 1;
  const isLast = currentPage >= effectiveTotalPages;

  return (
    <nav
      aria-label="Pagination"
      className="container flex flex-row flex-wrap items-center justify-center gap-2 text-primary-content my-10 px-2"
    >
      <button
        type="button"
        disabled={isFirst}
        aria-label="Previous page"
        className={`p-2 md:px-4 md:py-3 rounded bg-primary hover:bg-primary-focus transition ${
          isFirst ? "opacity-50 cursor-not-allowed" : ""
        }`}
        onClick={() => {
          if (!isFirst) onPageChange(currentPage - 1);
        }}
      >
        {"<"}
      </button>
      <div className="flex flex-row flex-wrap justify-center gap-1 md:gap-2">
        {pageNumbers.map((number) => {
          const isActive = number === currentPage;
          return (
            <button
              key={number}
              type="button"
              aria-current={isActive ? "page" : undefined}
              className={`min-w-[2.5rem] h-10 md:h-12 md:min-w-[3rem] px-2 rounded transition ${
                isActive
                  ? "bg-accent text-accent-content font-bold"
                  : "bg-primary hover:bg-primary-focus"
              }`}
              onClick={() => {
                if (!isActive) onPageChange(number);
              }}
            >
              {number}
            </button>
          );
        })}
      </div>
      <button
        type="button"
        disabled={isLast}
        aria-label="Next page"
        className={`p-2 md:px-4 md:py-3 rounded bg-primary hover:bg-primary-focus transition ${
          isLast ? "opacity-50 cursor-not-allowed" : ""
        }`}
        onClick={() => {
          if (!isLast) onPageChange(currentPage + 1);
        }}
      >
        {">"}
      </button>
    </nav>
  );
}
