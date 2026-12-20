import React, { useCallback, useEffect, useState } from "react";
import {
  ChevronLeftIcon,
  ChevronRightIcon,
  XMarkIcon,
} from "@heroicons/react/24/outline";

import { tmdbImageUrl } from "../utils/image";

export default function FullScreenImagePopup({
  display,
  setDisplay,
  data = [],
  fullScreenImageIndex = 0,
  setFullScreenImageIndex,
  title = "",
}) {
  const [status, setStatus] = useState("loading");

  const closeModal = useCallback(() => {
    setDisplay(false);
    document.body.classList.remove("overflow-hidden");
  }, [setDisplay]);

  const showPrev = useCallback(() => {
    if (!data.length) return;
    setFullScreenImageIndex(
      fullScreenImageIndex === 0 ? data.length - 1 : fullScreenImageIndex - 1
    );
  }, [data.length, fullScreenImageIndex, setFullScreenImageIndex]);

  const showNext = useCallback(() => {
    if (!data.length) return;
    setFullScreenImageIndex(
      fullScreenImageIndex === data.length - 1 ? 0 : fullScreenImageIndex + 1
    );
  }, [data.length, fullScreenImageIndex, setFullScreenImageIndex]);

  useEffect(() => {
    if (display) {
      setStatus("loading");
    }
  }, [display, fullScreenImageIndex]);

  useEffect(() => {
    if (!display) return;

    const onKeyDown = (event) => {
      if (event.key === "Escape") closeModal();
      else if (event.key === "ArrowLeft") showPrev();
      else if (event.key === "ArrowRight") showNext();
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [display, closeModal, showPrev, showNext]);

  useEffect(() => {
    return () => {
      document.body.classList.remove("overflow-hidden");
    };
  }, []);

  if (!display || !data.length) {
    return null;
  }

  const currentItem = data[fullScreenImageIndex];
  const imageUrl = tmdbImageUrl(currentItem?.file_path, "original");

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`${title} image viewer`}
      onClick={closeModal}
      className="fixed inset-0 z-50 bg-black/90 backdrop-blur-md flex flex-col items-center justify-center p-4"
    >
      <button
        type="button"
        aria-label="Close image viewer"
        onClick={(e) => {
          e.stopPropagation();
          closeModal();
        }}
        className="fixed top-4 right-4 md:top-6 md:right-6 z-10 h-11 w-11 rounded-full bg-base-100/20 hover:bg-base-100/40 border border-white/20 text-white backdrop-blur-md flex items-center justify-center transition-all"
      >
        <XMarkIcon className="w-5 h-5" />
      </button>

      {data.length > 1 && (
        <button
          type="button"
          aria-label="Previous image"
          onClick={(e) => {
            e.stopPropagation();
            showPrev();
          }}
          className="fixed left-3 md:left-6 top-1/2 -translate-y-1/2 z-10 h-11 w-11 rounded-full bg-base-100/20 hover:bg-base-100/40 border border-white/20 text-white backdrop-blur-md flex items-center justify-center transition-all"
        >
          <ChevronLeftIcon className="w-5 h-5" />
        </button>
      )}

      <div
        onClick={(e) => e.stopPropagation()}
        className="relative w-full max-w-6xl h-[80vh] flex items-center justify-center"
      >
        {status === "loading" && (
          <div className="skeleton-shimmer w-full max-w-3xl h-2/3 rounded-2xl opacity-40" />
        )}
        {status === "error" ? (
          <div className="rounded-2xl bg-base-100/10 border border-white/20 px-6 py-4 text-white text-sm">
            Could not load this image.
          </div>
        ) : (
          imageUrl && (
            <img
              src={imageUrl}
              alt={`${title} ${fullScreenImageIndex + 1}`}
              onLoad={() => setStatus("loaded")}
              onError={() => setStatus("error")}
              className={`max-w-full max-h-full object-contain rounded-xl shadow-2xl transition-opacity duration-300 ${
                status === "loading" ? "opacity-0 absolute" : "opacity-100"
              }`}
            />
          )
        )}
      </div>

      {data.length > 1 && (
        <button
          type="button"
          aria-label="Next image"
          onClick={(e) => {
            e.stopPropagation();
            showNext();
          }}
          className="fixed right-3 md:right-6 top-1/2 -translate-y-1/2 z-10 h-11 w-11 rounded-full bg-base-100/20 hover:bg-base-100/40 border border-white/20 text-white backdrop-blur-md flex items-center justify-center transition-all"
        >
          <ChevronRightIcon className="w-5 h-5" />
        </button>
      )}

      <div className="fixed bottom-5 left-1/2 -translate-x-1/2 rounded-full bg-black/60 border border-white/20 backdrop-blur-md px-4 py-1.5 text-xs font-semibold text-white tabular-nums">
        {fullScreenImageIndex + 1} / {data.length}
      </div>
    </div>
  );
}
