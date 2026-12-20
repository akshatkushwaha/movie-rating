import React from "react";
import { Link } from "react-router-dom";
import { PlayIcon } from "@heroicons/react/24/solid";

import ImageWithSkeleton from "./ImageWithSkeleton";
import { tmdbImageUrl } from "../utils/image";

export function SectionHeading({ title, count }) {
  return (
    <h2 className="flex items-center gap-2.5 text-lg md:text-2xl font-bold tracking-tight text-base-content mb-4">
      <span
        aria-hidden="true"
        className="inline-block h-5 md:h-6 w-1 rounded-full bg-primary"
      />
      {title}
      {typeof count === "number" && (
        <span className="text-xs font-semibold text-base-content/50 tabular-nums">
          ({count})
        </span>
      )}
    </h2>
  );
}

export function DetailsSkeleton() {
  return (
    <div className="w-full min-h-screen bg-base-300">
      <div className="relative w-full min-h-[460px] md:min-h-[540px] bg-base-200 overflow-hidden">
        <div className="skeleton-shimmer absolute inset-0 opacity-60" />
        <div className="max-w-screen-2xl mx-auto relative z-10 px-4 md:px-8 py-10 md:py-16 flex flex-col md:flex-row gap-8 items-center md:items-end">
          <div className="w-56 md:w-72 shrink-0">
            <div className="skeleton-shimmer w-full aspect-[2/3] rounded-2xl" />
          </div>
          <div className="w-full space-y-4 max-w-2xl">
            <div className="skeleton-shimmer h-10 md:h-14 w-3/4 rounded-xl" />
            <div className="skeleton-shimmer h-5 w-1/2 rounded-lg" />
            <div className="flex gap-2">
              <div className="skeleton-shimmer h-7 w-20 rounded-full" />
              <div className="skeleton-shimmer h-7 w-20 rounded-full" />
            </div>
            <div className="flex gap-3 pt-2">
              <div className="skeleton-shimmer h-11 w-36 rounded-full" />
              <div className="skeleton-shimmer h-11 w-36 rounded-full" />
            </div>
            <div className="skeleton-shimmer h-4 w-full rounded-lg mt-4" />
            <div className="skeleton-shimmer h-4 w-5/6 rounded-lg" />
          </div>
        </div>
      </div>
    </div>
  );
}

export function VideosSection({ videos = [] }) {
  if (videos.length === 0) return null;

  return (
    <section className="max-w-screen-2xl mx-auto px-4 md:px-8 pt-10">
      <SectionHeading title="Videos" count={videos.length} />
      <div className="_scroll flex flex-row flex-nowrap gap-4 overflow-x-auto pb-2">
        {videos.map((video) => (
          <a
            key={video.id}
            href={`https://www.youtube.com/watch?v=${video.key}`}
            target="_blank"
            rel="noopener noreferrer"
            className="group shrink-0 w-56 md:w-64 space-y-2"
          >
            <div className="relative rounded-2xl overflow-hidden border border-base-content/10 bg-base-100">
              <ImageWithSkeleton
                src={`https://img.youtube.com/vi/${video.key}/hqdefault.jpg`}
                alt={video.name}
                aspectClass="aspect-video"
                fallbackText={video.name || "Video"}
                placeholderWidth={480}
                placeholderHeight={270}
                imgClassName="transition-transform duration-500 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-black/25 group-hover:bg-black/40 transition-colors flex items-center justify-center">
                <span className="h-11 w-11 rounded-full bg-base-100/90 text-base-content backdrop-blur-md flex items-center justify-center shadow-lg transition-transform group-hover:scale-110">
                  <PlayIcon className="w-5 h-5 ml-0.5" />
                </span>
              </div>
            </div>
            <p className="text-sm font-semibold line-clamp-2 group-hover:text-primary transition-colors">
              {video.name}
            </p>
          </a>
        ))}
      </div>
    </section>
  );
}

export function GallerySection({
  title,
  items = [],
  mediaTitle,
  variant = "backdrop",
  onSelect,
}) {
  if (items.length === 0) return null;

  const isPoster = variant === "poster";

  return (
    <section className="max-w-screen-2xl mx-auto px-4 md:px-8 pt-10">
      <SectionHeading title={title} count={items.length} />
      <div className="_scroll flex flex-row flex-nowrap gap-4 overflow-x-auto pb-2">
        {items.map((item, index) => (
          <button
            key={item.file_path || index}
            type="button"
            onClick={() => onSelect(index)}
            className={`group shrink-0 rounded-2xl overflow-hidden border border-base-content/10 hover:border-primary/40 transition-all cursor-pointer focus:outline-none ${
              isPoster ? "w-40 md:w-48" : "w-72 md:w-80"
            }`}
          >
            <ImageWithSkeleton
              src={tmdbImageUrl(item.file_path, isPoster ? "w342" : "w500")}
              alt={`${mediaTitle} ${variant} ${index + 1}`}
              aspectClass={isPoster ? "aspect-[2/3]" : "aspect-video"}
              fallbackText={mediaTitle || title}
              placeholderWidth={isPoster ? 342 : 500}
              placeholderHeight={isPoster ? 513 : 281}
              imgClassName="transition-transform duration-500 group-hover:scale-105"
            />
          </button>
        ))}
      </div>
    </section>
  );
}

export function CastSection({ cast = [] }) {
  if (cast.length === 0) return null;

  return (
    <section className="max-w-screen-2xl mx-auto px-4 md:px-8 pt-10">
      <SectionHeading title="Cast" count={cast.length} />
      <div className="_scroll flex flex-row flex-nowrap gap-3 md:gap-4 overflow-x-auto pb-2">
        {cast.map((member) => (
          <Link
            key={member.credit_id || `${member.id}-${member.character}`}
            to={`/person/${member.id}`}
            className="group shrink-0 w-36 md:w-40 rounded-2xl overflow-hidden bg-base-100/70 border border-base-content/10 hover:border-primary/40 hover:-translate-y-1 hover:shadow-xl transition-all duration-300"
          >
            <ImageWithSkeleton
              src={tmdbImageUrl(member.profile_path, "w300")}
              alt={member.name}
              aspectClass="aspect-[2/3]"
              fallbackText={member.name || "Cast"}
              imgClassName="transition-transform duration-500 group-hover:scale-105"
            />
            <div className="p-2.5 space-y-0.5">
              <p className="text-sm font-semibold line-clamp-1 group-hover:text-primary transition-colors">
                {member.name}
              </p>
              <p className="text-xs text-base-content/60 line-clamp-1">
                {member.character}
              </p>
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
}
