import React, { useEffect, useState } from "react";
import { useParams } from "react-router-dom";

import {
  getPersonDetails,
  getPersonCombinedCredits,
  getPersonExternalIds,
} from "../api/Person";

import MovieCard from "../components/Card";
import ImageWithSkeleton from "../components/ImageWithSkeleton";
import ErrorState from "../components/ErrorState";
import { tmdbImageUrl } from "../utils/image";

const GENDER_LABELS = {
  1: "Female",
  2: "Male",
  3: "Non-Binary",
};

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

        const personData = detailsRes.value.data;
        setPerson(personData);
        document.title = `Person | ${personData.name}`;

        setCombinedCredits(
          creditsRes.status === "fulfilled" ? creditsRes.value.data || {} : {}
        );
        setExternalIds(
          externalIdsRes.status === "fulfilled"
            ? externalIdsRes.value.data || {}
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
    return (
      <div className="w-full min-h-screen bg-base-300">
        <div className="container flex flex-row flex-wrap justify-around py-8 px-8 mx-auto rounded-2xl bg-neutral gap-6">
          <div className="w-60 md:w-1/4">
            <div className="skeleton-shimmer w-full aspect-[2/3] rounded-lg" />
          </div>
          <div className="w-full md:w-2/3 space-y-4">
            <div className="skeleton-shimmer h-10 md:h-14 w-2/3 rounded" />
            <div className="skeleton-shimmer h-5 w-1/3 rounded" />
            <div className="skeleton-shimmer h-4 w-full rounded mt-6" />
            <div className="skeleton-shimmer h-4 w-11/12 rounded" />
            <div className="skeleton-shimmer h-4 w-4/5 rounded" />
          </div>
        </div>
      </div>
    );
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
  const knownFor = (combinedCredits.cast || []).filter(
    (content) => content.media_type === "movie" || content.media_type === "tv"
  );

  return (
    <div className="w-full bg-base-300">
      <div className="container flex flex-row flex-wrap justify-around py-8 px-8 mx-auto rounded-2xl bg-neutral">
        <div className="flex flex-col w-full max-w-xs md:max-w-none md:w-1/4 rounded-lg overflow-hidden">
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
        <div className="flex flex-col py-4 md:py-0 md:w-2/3 text-neutral-content">
          <div className="flex flex-row flex-wrap items-end">
            <h1 className="text-2xl md:text-5xl font-bold mb-4">
              {person.name}
            </h1>
            {person.known_for_department && (
              <>
                <span className="px-2 md:px-4 text-2xl md:text-4xl">|</span>
                <span className="text-base md:text-xl font-bold font-mono mb-4">
                  {person.known_for_department}
                </span>
              </>
            )}
          </div>
          <div className="flex flex-row flex-wrap gap-2">
            {person.birthday && (
              <span className="text-base font-mono">
                <time dateTime={person.birthday}>{person.birthday}</time>
                {" - "}
                {person.deathday ? (
                  <time dateTime={person.deathday}>{person.deathday}</time>
                ) : (
                  "Present"
                )}
              </span>
            )}
            {genderLabel && (
              <span className="text-base font-mono font-bold">
                {person.birthday ? `| ${genderLabel}` : genderLabel}
              </span>
            )}
          </div>
          {person.place_of_birth && (
            <div className="flex flex-row">
              <span className="text-base font-mono font-bold">
                {person.place_of_birth}
              </span>
            </div>
          )}
          {biography && (
            <p className="text-base md:text-lg text-justify pt-2 indent-10">
              {displayedBiography}
              {shouldTruncateBiography && (
                <span
                  className="text-xs md:text-sm font-bold cursor-pointer"
                  onClick={() => setShowFullBiography((prev) => !prev)}
                >
                  {showFullBiography ? " Show Less" : " Show More"}
                </span>
              )}
            </p>
          )}
          <div className="flex flex-row flex-wrap justify-between md:justify-start pt-4 gap-2">
            {externalIds?.imdb_id && (
              <a
                href={`https://www.imdb.com/name/${externalIds.imdb_id}`}
                target="_blank"
                rel="noopener noreferrer"
              >
                <img
                  src="https://img.icons8.com/color/48/000000/imdb.png"
                  alt="IMDb"
                />
              </a>
            )}
            {externalIds?.facebook_id && (
              <a
                href={`https://www.facebook.com/${externalIds.facebook_id}`}
                target="_blank"
                rel="noopener noreferrer"
              >
                <img
                  src="https://img.icons8.com/color/48/000000/facebook-new.png"
                  alt="Facebook"
                />
              </a>
            )}
            {externalIds?.instagram_id && (
              <a
                href={`https://www.instagram.com/${externalIds.instagram_id}`}
                target="_blank"
                rel="noopener noreferrer"
              >
                <img
                  src="https://img.icons8.com/color/48/000000/instagram-new.png"
                  alt="Instagram"
                />
              </a>
            )}
            {externalIds?.twitter_id && (
              <a
                href={`https://www.twitter.com/${externalIds.twitter_id}`}
                target="_blank"
                rel="noopener noreferrer"
              >
                <img
                  src="https://img.icons8.com/color/48/000000/twitter.png"
                  alt="Twitter"
                />
              </a>
            )}
          </div>
        </div>
      </div>
      {knownFor.length > 0 && (
        <div className="container mx-auto md:px-10 bg-base-300">
          <h2 className="text-3xl font-bold p-4 md:py-8">Known for</h2>
          <div className="_scroll flex flex-row flex-nowrap py-4 overflow-x-auto">
            {knownFor.map((content) => (
              <div
                key={
                  content.credit_id || `${content.media_type}-${content.id}`
                }
                className="mx-2 w-40 md:w-60 shrink-0"
              >
                <MovieCard {...content} />
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
