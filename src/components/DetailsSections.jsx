import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowTopRightOnSquareIcon,
  BanknotesIcon,
  BuildingOffice2Icon,
  ChatBubbleLeftRightIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
} from "@heroicons/react/24/outline";
import { PlayIcon, StarIcon } from "@heroicons/react/24/solid";

import ImageWithSkeleton from "./ImageWithSkeleton";
import { tmdbImageUrl } from "../utils/image";
import { formatCurrency, formatFullDate } from "../utils/format";

export function ScrollableRow({
  label,
  className = "",
  itemCount = 0,
  children,
}) {
  const scrollRef = useRef(null);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(false);

  const updateScrollButtons = useCallback(() => {
    const el = scrollRef.current;
    if (!el) return;
    const maxScrollLeft = el.scrollWidth - el.clientWidth;
    setCanScrollLeft(el.scrollLeft > 1);
    setCanScrollRight(maxScrollLeft - el.scrollLeft > 1);
  }, []);

  useEffect(() => {
    updateScrollButtons();
    const el = scrollRef.current;
    if (!el) return;

    el.addEventListener("scroll", updateScrollButtons, { passive: true });
    window.addEventListener("resize", updateScrollButtons);

    let observer;
    if (typeof ResizeObserver !== "undefined") {
      observer = new ResizeObserver(updateScrollButtons);
      observer.observe(el);
    }

    return () => {
      el.removeEventListener("scroll", updateScrollButtons);
      window.removeEventListener("resize", updateScrollButtons);
      if (observer) observer.disconnect();
    };
  }, [updateScrollButtons, itemCount]);

  const scrollByAmount = (direction) => {
    const el = scrollRef.current;
    if (!el) return;
    const distance = Math.max(el.clientWidth * 0.78, 280);
    if (typeof el.scrollBy === "function") {
      el.scrollBy({ left: direction * distance, behavior: "smooth" });
    } else {
      el.scrollLeft += direction * distance;
    }
  };

  return (
    <div className="relative group/row">
      {canScrollLeft && (
        <button
          type="button"
          aria-label={`Scroll ${label} left`}
          onClick={() => scrollByAmount(-1)}
          className="hidden md:flex items-center justify-center absolute -left-3 top-1/2 -translate-y-1/2 z-20 h-10 w-10 rounded-full bg-base-100/90 backdrop-blur-md text-base-content shadow-xl border border-base-content/20 opacity-90 hover:opacity-100 transition-all hover:bg-primary hover:text-primary-content hover:border-primary hover:scale-105"
        >
          <ChevronLeftIcon className="w-5 h-5" />
        </button>
      )}

      <div ref={scrollRef} className={`_scroll ${className}`}>
        {children}
      </div>

      {canScrollRight && (
        <button
          type="button"
          aria-label={`Scroll ${label} right`}
          onClick={() => scrollByAmount(1)}
          className="hidden md:flex items-center justify-center absolute -right-3 top-1/2 -translate-y-1/2 z-20 h-10 w-10 rounded-full bg-base-100/90 backdrop-blur-md text-base-content shadow-xl border border-base-content/20 opacity-90 hover:opacity-100 transition-all hover:bg-primary hover:text-primary-content hover:border-primary hover:scale-105"
        >
          <ChevronRightIcon className="w-5 h-5" />
        </button>
      )}
    </div>
  );
}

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
      <ScrollableRow
        label="Videos"
        itemCount={videos.length}
        className="flex flex-row flex-nowrap gap-4 overflow-x-auto pb-2"
      >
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
      </ScrollableRow>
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
      <ScrollableRow
        label={title}
        itemCount={items.length}
        className="flex flex-row flex-nowrap gap-4 overflow-x-auto pb-2"
      >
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
      </ScrollableRow>
    </section>
  );
}

export function CastSection({ cast = [] }) {
  if (cast.length === 0) return null;

  return (
    <section className="max-w-screen-2xl mx-auto px-4 md:px-8 pt-10">
      <SectionHeading title="Cast" count={cast.length} />
      <ScrollableRow
        label="Cast"
        itemCount={cast.length}
        className="flex flex-row flex-nowrap gap-3 md:gap-4 overflow-x-auto pb-2"
      >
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
      </ScrollableRow>
    </section>
  );
}

function getDefaultRegion(regions) {
  if (regions.length === 0) return "";
  const locale = typeof navigator !== "undefined" ? navigator.language : "";
  const detected = locale.split("-")[1]?.toUpperCase();
  if (detected && regions.includes(detected)) return detected;
  if (regions.includes("US")) return "US";
  return regions[0];
}

export function WatchProvidersSection({ providers = {} }) {
  const regions = useMemo(() => Object.keys(providers).sort(), [providers]);
  const [selectedRegion, setSelectedRegion] = useState("");

  if (regions.length === 0) return null;

  const activeRegion =
    selectedRegion && providers[selectedRegion]
      ? selectedRegion
      : getDefaultRegion(regions);
  const regionData = providers[activeRegion] || {};

  const groups = [
    { label: "Stream", items: regionData.flatrate || [] },
    { label: "Free / Ads", items: regionData.free || regionData.ads || [] },
    { label: "Rent", items: regionData.rent || [] },
    { label: "Buy", items: regionData.buy || [] },
  ].filter((group) => group.items.length > 0);

  if (groups.length === 0) return null;

  return (
    <section className="max-w-screen-2xl mx-auto px-4 md:px-8 pt-10">
      <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
        <SectionHeading title="Where to Watch" />
        <div className="flex items-center gap-2 -mt-4">
          <label
            htmlFor="watch-region"
            className="text-xs font-medium text-base-content/60"
          >
            Region
          </label>
          <select
            id="watch-region"
            value={activeRegion}
            onChange={(e) => setSelectedRegion(e.target.value)}
            className="rounded-xl bg-base-100 border border-base-content/20 px-3 py-1.5 text-xs font-semibold focus:outline-none focus:border-primary"
          >
            {regions.map((code) => (
              <option key={code} value={code}>
                {code}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="ui-surface p-5 space-y-5">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {groups.map((group) => (
            <div key={group.label} className="space-y-2.5">
              <p className="text-[11px] font-bold uppercase tracking-widest text-base-content/50">
                {group.label}
              </p>
              <div className="flex flex-wrap gap-2.5">
                {group.items.map((provider) => (
                  <div
                    key={provider.provider_id}
                    title={provider.provider_name}
                    className="flex items-center gap-2 rounded-xl bg-base-200/70 border border-base-content/10 pr-3 overflow-hidden"
                  >
                    <img
                      src={tmdbImageUrl(provider.logo_path, "w92")}
                      alt={provider.provider_name}
                      loading="lazy"
                      className="h-9 w-9 object-cover bg-base-300 shrink-0"
                    />
                    <span className="text-xs font-semibold whitespace-nowrap">
                      {provider.provider_name}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>

        <div className="pt-3 border-t border-base-content/10 flex flex-wrap items-center justify-between gap-2 text-xs text-base-content/50">
          <span>Streaming availability data provided by JustWatch via TMDB.</span>
          {regionData.link && (
            <a
              href={regionData.link}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 text-primary font-semibold hover:underline"
            >
              View on TMDB
              <ArrowTopRightOnSquareIcon className="h-3.5 w-3.5" />
            </a>
          )}
        </div>
      </div>
    </section>
  );
}

export function ProductionFactsSection({ budget, revenue, companies = [] }) {
  const formattedBudget = formatCurrency(budget);
  const formattedRevenue = formatCurrency(revenue);
  const hasFacts = formattedBudget || formattedRevenue || companies.length > 0;

  if (!hasFacts) return null;

  return (
    <section className="max-w-screen-2xl mx-auto px-4 md:px-8 pt-10">
      <SectionHeading title="Box Office & Production" />
      <div className="ui-surface p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
        {(formattedBudget || formattedRevenue) && (
          <div className="flex flex-wrap gap-6">
            {formattedBudget && (
              <div className="flex items-center gap-3">
                <span className="h-10 w-10 rounded-xl bg-base-200 border border-base-content/10 flex items-center justify-center text-primary">
                  <BanknotesIcon className="h-5 w-5" />
                </span>
                <div>
                  <p className="text-[11px] font-bold uppercase tracking-wider text-base-content/50">
                    Budget
                  </p>
                  <p className="text-lg font-bold tabular-nums">
                    {formattedBudget}
                  </p>
                </div>
              </div>
            )}
            {formattedRevenue && (
              <div className="flex items-center gap-3">
                <span className="h-10 w-10 rounded-xl bg-base-200 border border-base-content/10 flex items-center justify-center text-success">
                  <BanknotesIcon className="h-5 w-5" />
                </span>
                <div>
                  <p className="text-[11px] font-bold uppercase tracking-wider text-base-content/50">
                    Revenue
                  </p>
                  <p className="text-lg font-bold tabular-nums">
                    {formattedRevenue}
                  </p>
                </div>
              </div>
            )}
          </div>
        )}

        {companies.length > 0 && (
          <div className="flex flex-wrap items-center gap-2">
            {companies.slice(0, 6).map((company) => (
              <span
                key={company.id}
                className="inline-flex items-center gap-1.5 rounded-full bg-base-200/80 border border-base-content/10 px-3 py-1.5 text-xs font-medium text-base-content/80"
              >
                <BuildingOffice2Icon className="h-3.5 w-3.5 text-base-content/50" />
                {company.name}
              </span>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}

function ReviewCard({ review }) {
  const [expanded, setExpanded] = useState(false);
  const content = review.content || "";
  const isLong = content.length > 360;
  const rating = review.author_details?.rating;
  const authorName = review.author || "Anonymous";
  const initial = authorName.charAt(0).toUpperCase();

  return (
    <article className="ui-surface p-5 space-y-3 flex flex-col">
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <div className="h-10 w-10 rounded-full bg-primary/20 text-primary font-bold text-sm flex items-center justify-center shrink-0">
            {initial}
          </div>
          <div className="min-w-0">
            <p className="text-sm font-semibold truncate">{authorName}</p>
            {review.created_at && (
              <p className="text-xs text-base-content/50 tabular-nums">
                {formatFullDate(review.created_at)}
              </p>
            )}
          </div>
        </div>
        {typeof rating === "number" && rating > 0 && (
          <span className="inline-flex items-center gap-1 rounded-full bg-base-200 border border-base-content/10 px-2.5 py-1 text-xs font-bold tabular-nums shrink-0">
            <StarIcon className="h-3.5 w-3.5 text-warning" />
            {rating}/10
          </span>
        )}
      </div>

      <p className="text-sm text-base-content/80 leading-relaxed whitespace-pre-line">
        {expanded || !isLong ? content : content.slice(0, 360) + "..."}
      </p>

      {isLong && (
        <button
          type="button"
          onClick={() => setExpanded((prev) => !prev)}
          className="text-xs font-semibold text-primary hover:underline self-start"
        >
          {expanded ? "Show less" : "Read full review"}
        </button>
      )}
    </article>
  );
}

export function ReviewsSection({ reviews = [] }) {
  if (reviews.length === 0) return null;

  return (
    <section className="max-w-screen-2xl mx-auto px-4 md:px-8 pt-10">
      <div className="flex items-center gap-2 mb-4">
        <ChatBubbleLeftRightIcon className="h-5 w-5 text-primary shrink-0" />
        <h2 className="text-lg md:text-2xl font-bold tracking-tight">
          Reviews{" "}
          <span className="text-xs font-semibold text-base-content/50 tabular-nums">
            ({reviews.length})
          </span>
        </h2>
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {reviews.slice(0, 4).map((review) => (
          <ReviewCard key={review.id} review={review} />
        ))}
      </div>
    </section>
  );
}
