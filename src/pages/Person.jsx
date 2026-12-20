import React, { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import {
  ArrowTopRightOnSquareIcon,
  CalendarIcon,
  MapPinIcon,
} from "@heroicons/react/24/outline";

import {
  getPersonDetails,
  getPersonCombinedCredits,
  getPersonExternalIds,
} from "../api/person";

import ImageWithSkeleton from "../components/ImageWithSkeleton";
import MediaRow from "../components/MediaRow";
import ErrorState from "../components/ErrorState";
import { tmdbImageUrl } from "../utils/image";

const GENDER_LABELS = {
  1: "Female",
  2: "Male",
  3: "Non-Binary",
};

function PersonSkeleton() {
  return (
    <div className="w-full min-h-screen bg-base-300">
      <div className="max-w-screen-2xl mx-auto px-4 md:px-8 py-10 md:py-16">
        <div className="ui-surface p-6 md:p-10 flex flex-col md:flex-row gap-8">
          <div className="w-56 md:w-72 shrink-0 mx-auto md:mx-0">
            <div className="skeleton-shimmer w-full aspect-[2/3] rounded-2xl" />
          </div>
          <div className="flex-1 space-y-4">
            <div className="skeleton-shimmer h-10 md:h-12 w-2/3 rounded-xl" />
            <div className="flex gap-2">
              <div className="skeleton-shimmer h-7 w-28 rounded-full" />
              <div className="skeleton-shimmer h-7 w-28 rounded-full" />
            </div>
            <div className="skeleton-shimmer h-4 w-full rounded-lg mt-6" />
            <div className="skeleton-shimmer h-4 w-11/12 rounded-lg" />
            <div className="skeleton-shimmer h-4 w-4/5 rounded-lg" />
          </div>
        </div>
      </div>
    </div>
  );
}

export default function Person() {
  const { id } = useParams();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [retryCount, setRetryCount] = useState(0);

  const [person, setPerson] = useState({});
  const [combinedCredits, setCombinedCredits] = useState({});
  const [externalIds, setExternalIds] = useState({});
  const [showFullBiography, setShowFullBiography] = useState(false);

  useEffect(() => {
    let ignore = false;
    setLoading(true);
    setError(null);
    setShowFullBiography(false);

    const fetchAll = async () => {
      try {
        const [detailsRes, creditsRes, externalIdsRes] =
          await Promise.allSettled([
            getPersonDetails(id),
            getPersonCombinedCredits(id),
            getPersonExternalIds(id),
          ]);

        if (ignore) return;

        if (detailsRes.status !== "fulfilled") {
          throw detailsRes.reason;
        }

        const personData = detailsRes.value;
        setPerson(personData);
        document.title = `Person | ${personData.name}`;

        setCombinedCredits(
          creditsRes.status === "fulfilled" ? creditsRes.value || {} : {}
        );
        setExternalIds(
          externalIdsRes.status === "fulfilled"
            ? externalIdsRes.value || {}
            : {}
        );
        setLoading(false);
      } catch (err) {
        if (ignore) return;
        console.error("Failed to fetch person details:", err);
        setError("We couldn't find or load this person.");
        setLoading(false);
      }
    };

    fetchAll();

    return () => {
      ignore = true;
    };
  }, [id, retryCount]);

  if (loading) {
    return <PersonSkeleton />;
  }

  if (error) {
    return (
      <ErrorState
        message={error}
        onRetry={() => setRetryCount((count) => count + 1)}
      />
    );
  }

  const biography = person.biography || "";
  const shouldTruncateBiography = biography.length > 600;
  const displayedBiography =
    showFullBiography || !shouldTruncateBiography
      ? biography
      : biography.slice(0, 600) + "...";

  const genderLabel = GENDER_LABELS[person.gender];
  const seenActing = new Set();
  const actingCredits = (combinedCredits.cast || []).filter((content) => {
    if (content.media_type !== "movie" && content.media_type !== "tv") {
      return false;
    }
    const key = `${content.media_type}-${content.id}`;
    if (seenActing.has(key)) return false;
    seenActing.add(key);
    return true;
  });

  const crewMap = new Map();
  (combinedCredits.crew || []).forEach((item) => {
    if (item.media_type !== "movie" && item.media_type !== "tv") return;
    const key = `${item.media_type}-${item.id}`;
    if (!crewMap.has(key)) {
      crewMap.set(key, { ...item, _jobs: item.job ? [item.job] : [] });
    } else if (item.job) {
      const existing = crewMap.get(key);
      if (!existing._jobs.includes(item.job)) {
        existing._jobs.push(item.job);
      }
    }
  });
  const crewCredits = Array.from(crewMap.values())
    .map((item) => ({
      ...item,
      subtitle: item._jobs.join(", "),
    }))
    .sort((a, b) => (b.popularity || 0) - (a.popularity || 0));

  const socialLinks = [
    externalIds?.imdb_id && {
      label: "IMDb",
      href: `https://www.imdb.com/name/${externalIds.imdb_id}`,
    },
    externalIds?.instagram_id && {
      label: "Instagram",
      href: `https://www.instagram.com/${externalIds.instagram_id}`,
    },
    externalIds?.twitter_id && {
      label: "Twitter",
      href: `https://www.twitter.com/${externalIds.twitter_id}`,
    },
    externalIds?.facebook_id && {
      label: "Facebook",
      href: `https://www.facebook.com/${externalIds.facebook_id}`,
    },
  ].filter(Boolean);

  return (
    <main className="w-full min-h-screen bg-base-300 text-base-content pb-12">
      <section className="relative overflow-hidden bg-gradient-to-b from-base-200/80 via-base-300 to-base-300">
        <div className="max-w-screen-2xl mx-auto px-4 md:px-8 py-10 md:py-14">
          <div className="ui-surface p-6 md:p-10 flex flex-col md:flex-row gap-8 items-start">
            <div className="w-56 sm:w-64 md:w-72 shrink-0 mx-auto md:mx-0 rounded-2xl overflow-hidden shadow-2xl border border-base-content/20 bg-base-100">
              <ImageWithSkeleton
                src={tmdbImageUrl(person.profile_path, "w500")}
                alt={person.name}
                aspectClass="aspect-[2/3]"
                loading="eager"
                fallbackText={person.name || "Person"}
                placeholderWidth={500}
                placeholderHeight={750}
              />
            </div>

            <div className="flex-1 space-y-5 w-full">
              <div className="space-y-2 text-center md:text-left">
                {person.known_for_department && (
                  <span className="inline-flex items-center rounded-full bg-primary/20 text-primary border border-primary/25 px-3 py-1 text-xs font-semibold">
                    {person.known_for_department}
                  </span>
                )}
                <h1 className="text-3xl sm:text-4xl md:text-5xl font-extrabold tracking-tight">
                  {person.name}
                </h1>
              </div>

              <div className="flex flex-wrap justify-center md:justify-start gap-2">
                {person.birthday && (
                  <span className="ui-chip tabular-nums">
                    <CalendarIcon className="w-3.5 h-3.5 text-base-content/60" />
                    <time dateTime={person.birthday}>{person.birthday}</time>
                    {" – "}
                    {person.deathday ? (
                      <time dateTime={person.deathday}>{person.deathday}</time>
                    ) : (
                      "Present"
                    )}
                  </span>
                )}
                {genderLabel && <span className="ui-chip">{genderLabel}</span>}
                {person.place_of_birth && (
                  <span className="ui-chip">
                    <MapPinIcon className="w-3.5 h-3.5 text-base-content/60" />
                    {person.place_of_birth}
                  </span>
                )}
              </div>

              {biography && (
                <div className="space-y-1.5">
                  <h2 className="text-xs font-bold uppercase tracking-widest text-base-content/50">
                    Biography
                  </h2>
                  <p className="text-sm md:text-[15px] text-base-content/90 leading-relaxed whitespace-pre-line">
                    {displayedBiography}
                    {shouldTruncateBiography && (
                      <button
                        type="button"
                        className="ml-1.5 text-primary font-semibold hover:underline"
                        onClick={() => setShowFullBiography((prev) => !prev)}
                      >
                        {showFullBiography ? "Show less" : "Show more"}
                      </button>
                    )}
                  </p>
                </div>
              )}

              {socialLinks.length > 0 && (
                <div className="flex flex-wrap justify-center md:justify-start gap-2 pt-1">
                  {socialLinks.map((social) => (
                    <a
                      key={social.label}
                      href={social.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="ui-btn-subtle rounded-full px-4 py-2 text-xs"
                    >
                      {social.label}
                      <ArrowTopRightOnSquareIcon className="w-3.5 h-3.5 opacity-70" />
                    </a>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {actingCredits.length > 0 && (
        <MediaRow title="Known For (Acting)" items={actingCredits} showMediaType />
      )}
      {crewCredits.length > 0 && (
        <MediaRow title="Crew Credits" items={crewCredits} showMediaType />
      )}
    </main>
  );
}
