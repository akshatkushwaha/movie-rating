import React, { useEffect, useMemo, useRef, useState } from "react";
import { createPlaceholderDataUri } from "../utils/image";

export default function ImageWithSkeleton({
  src,
  alt = "",
  aspectClass = "aspect-[2/3]",
  className = "",
  imgClassName = "",
  loading = "lazy",
  decoding = "async",
  fallbackText,
  placeholderWidth = 300,
  placeholderHeight = 450,
}) {
  const imgRef = useRef(null);
  const placeholderSrc = useMemo(
    () =>
      createPlaceholderDataUri(
        fallbackText || alt || "No Image",
        placeholderWidth,
        placeholderHeight
      ),
    [fallbackText, alt, placeholderWidth, placeholderHeight]
  );

  const [status, setStatus] = useState(src ? "loading" : "error");

  useEffect(() => {
    if (!src) {
      setStatus("error");
      return;
    }

    if (imgRef.current?.complete && imgRef.current.naturalWidth > 0) {
      setStatus("loaded");
      return;
    }

    setStatus("loading");
  }, [src]);

  const resolvedSrc = status === "error" || !src ? placeholderSrc : src;

  return (
    <div
      className={`relative w-full overflow-hidden bg-base-200 ${aspectClass} ${className}`}
    >
      {status === "loading" && (
        <div
          aria-hidden="true"
          className="skeleton-shimmer absolute inset-0"
        />
      )}
      <img
        ref={imgRef}
        src={resolvedSrc}
        alt={alt}
        loading={loading}
        decoding={decoding}
        onLoad={() =>
          setStatus((prev) => (prev === "error" ? prev : "loaded"))
        }
        onError={() => setStatus("error")}
        className={`w-full h-full object-cover transition-opacity duration-300 ${
          status === "loading" ? "opacity-0" : "opacity-100"
        } ${imgClassName}`}
      />
    </div>
  );
}
