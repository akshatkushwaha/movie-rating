import React, { useEffect, useRef, useState } from "react";
import {
  BookmarkIcon as BookmarkOutline,
  HeartIcon as HeartOutline,
  StarIcon as StarOutline,
  TrashIcon,
} from "@heroicons/react/24/outline";
import {
  BookmarkIcon as BookmarkSolid,
  HeartIcon as HeartSolid,
  StarIcon as StarSolid,
} from "@heroicons/react/24/solid";

import {
  getAccountStates,
  removeRating,
  setFavorite,
  setWatchlist,
  submitRating,
} from "../api/account";
import { useAuth } from "../context/AuthContext";

const RATING_STEPS = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];

export default function AccountActionsBar({ mediaType, mediaId }) {
  const { account, sessionId, loggedIn, login } = useAuth();
  const popoverRef = useRef(null);
  const feedbackTimerRef = useRef(null);

  const [favorite, setFavoriteState] = useState(false);
  const [watchlist, setWatchlistState] = useState(false);
  const [userRating, setUserRating] = useState(null);
  const [pendingAction, setPendingAction] = useState("");
  const [showRatingMenu, setShowRatingMenu] = useState(false);
  const [feedback, setFeedback] = useState("");

  useEffect(() => {
    clearTimeout(feedbackTimerRef.current);
    setFavoriteState(false);
    setWatchlistState(false);
    setUserRating(null);
    setShowRatingMenu(false);
    setFeedback("");

    if (!loggedIn || !sessionId || !mediaId) return;

    let ignore = false;
    getAccountStates(mediaType, mediaId, sessionId)
      .then((data) => {
        if (ignore) return;
        setFavoriteState(Boolean(data?.favorite));
        setWatchlistState(Boolean(data?.watchlist));
        setUserRating(
          typeof data?.rated === "object" && data?.rated?.value
            ? data.rated.value
            : null
        );
      })
      .catch((err) => {
        if (!ignore) {
          console.error("Failed to fetch account states:", err);
        }
      });

    return () => {
      ignore = true;
    };
  }, [loggedIn, sessionId, mediaType, mediaId]);

  useEffect(() => {
    if (!showRatingMenu) return;
    const onOutside = (event) => {
      if (!popoverRef.current?.contains(event.target)) {
        setShowRatingMenu(false);
      }
    };
    document.addEventListener("mousedown", onOutside);
    return () => document.removeEventListener("mousedown", onOutside);
  }, [showRatingMenu]);

  useEffect(() => {
    return () => clearTimeout(feedbackTimerRef.current);
  }, []);

  const showTempMessage = (msg) => {
    clearTimeout(feedbackTimerRef.current);
    setFeedback(msg);
    feedbackTimerRef.current = setTimeout(() => setFeedback(""), 2600);
  };

  const handleToggleFavorite = async () => {
    if (!loggedIn) {
      login();
      return;
    }
    if (pendingAction) return;

    const next = !favorite;
    setFavoriteState(next);
    setPendingAction("favorite");
    try {
      await setFavorite(account.id, sessionId, mediaType, mediaId, next);
      showTempMessage(next ? "Added to favorites" : "Removed from favorites");
    } catch (err) {
      console.error("Failed to update favorite:", err);
      setFavoriteState(!next);
      showTempMessage("Could not update favorite");
    } finally {
      setPendingAction("");
    }
  };

  const handleToggleWatchlist = async () => {
    if (!loggedIn) {
      login();
      return;
    }
    if (pendingAction) return;

    const next = !watchlist;
    setWatchlistState(next);
    setPendingAction("watchlist");
    try {
      await setWatchlist(account.id, sessionId, mediaType, mediaId, next);
      showTempMessage(next ? "Added to watchlist" : "Removed from watchlist");
    } catch (err) {
      console.error("Failed to update watchlist:", err);
      setWatchlistState(!next);
      showTempMessage("Could not update watchlist");
    } finally {
      setPendingAction("");
    }
  };

  const handleRate = async (value) => {
    if (!loggedIn) {
      login();
      return;
    }
    if (pendingAction) return;

    const previous = userRating;
    setUserRating(value);
    setShowRatingMenu(false);
    setPendingAction("rating");
    try {
      await submitRating(mediaType, mediaId, sessionId, value);
      showTempMessage(`Rated ${value}/10`);
    } catch (err) {
      console.error("Failed to save rating:", err);
      setUserRating(previous);
      showTempMessage("Could not save rating");
    } finally {
      setPendingAction("");
    }
  };

  const handleClearRating = async () => {
    if (!loggedIn || pendingAction) return;

    const previous = userRating;
    setUserRating(null);
    setShowRatingMenu(false);
    setPendingAction("rating");
    try {
      await removeRating(mediaType, mediaId, sessionId);
      showTempMessage("Rating removed");
    } catch (err) {
      console.error("Failed to remove rating:", err);
      setUserRating(previous);
      showTempMessage("Could not remove rating");
    } finally {
      setPendingAction("");
    }
  };

  return (
    <div className="flex flex-wrap items-center justify-center md:justify-start gap-2 pt-1">
      <button
        type="button"
        onClick={handleToggleFavorite}
        disabled={pendingAction === "favorite"}
        title={loggedIn ? "Toggle favorite" : "Sign in to favorite"}
        aria-pressed={favorite}
        className={`ui-btn rounded-full px-3.5 py-2 text-xs border backdrop-blur-md ${
          favorite
            ? "bg-error/20 text-error border-error/40 hover:bg-error/30"
            : "bg-base-100/50 text-base-content border-base-content/20 hover:bg-base-100/80"
        }`}
      >
        {favorite ? (
          <HeartSolid className="h-4 w-4" />
        ) : (
          <HeartOutline className="h-4 w-4" />
        )}
        <span>{favorite ? "Favorited" : "Favorite"}</span>
      </button>

      <button
        type="button"
        onClick={handleToggleWatchlist}
        disabled={pendingAction === "watchlist"}
        title={loggedIn ? "Toggle watchlist" : "Sign in to add to watchlist"}
        aria-pressed={watchlist}
        className={`ui-btn rounded-full px-3.5 py-2 text-xs border backdrop-blur-md ${
          watchlist
            ? "bg-primary/20 text-primary border-primary/40 hover:bg-primary/30"
            : "bg-base-100/50 text-base-content border-base-content/20 hover:bg-base-100/80"
        }`}
      >
        {watchlist ? (
          <BookmarkSolid className="h-4 w-4" />
        ) : (
          <BookmarkOutline className="h-4 w-4" />
        )}
        <span>{watchlist ? "Watchlisted" : "Watchlist"}</span>
      </button>

      <div ref={popoverRef} className="relative">
        <button
          type="button"
          onClick={() => {
            if (!loggedIn) {
              login();
              return;
            }
            setShowRatingMenu((prev) => !prev);
          }}
          disabled={pendingAction === "rating"}
          title={loggedIn ? "Rate this title" : "Sign in to rate"}
          className={`ui-btn rounded-full px-3.5 py-2 text-xs border backdrop-blur-md tabular-nums ${
            userRating
              ? "bg-warning/20 text-warning border-warning/40 hover:bg-warning/30"
              : "bg-base-100/50 text-base-content border-base-content/20 hover:bg-base-100/80"
          }`}
        >
          {userRating ? (
            <StarSolid className="h-4 w-4" />
          ) : (
            <StarOutline className="h-4 w-4" />
          )}
          <span>{userRating ? `Rated ${userRating}/10` : "Rate"}</span>
        </button>

        {showRatingMenu && (
          <div className="absolute left-1/2 -translate-x-1/2 md:left-0 md:translate-x-0 mt-2 z-40 rounded-2xl bg-base-100/95 backdrop-blur-xl border border-base-content/20 p-3 shadow-2xl w-64">
            <p className="text-[11px] font-bold uppercase tracking-wider text-base-content/50 mb-2">
              Your Rating (1–10)
            </p>
            <div className="grid grid-cols-5 gap-1.5">
              {RATING_STEPS.map((score) => (
                <button
                  key={score}
                  type="button"
                  onClick={() => handleRate(score)}
                  className={`h-8 rounded-lg text-xs font-bold tabular-nums transition-colors ${
                    userRating === score
                      ? "bg-warning text-warning-content"
                      : "bg-base-200 hover:bg-primary hover:text-primary-content"
                  }`}
                >
                  {score}
                </button>
              ))}
            </div>
            {userRating && (
              <button
                type="button"
                onClick={handleClearRating}
                className="mt-2.5 w-full inline-flex items-center justify-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-semibold text-error bg-error/10 hover:bg-error/20 transition-colors"
              >
                <TrashIcon className="h-3.5 w-3.5" />
                Clear rating
              </button>
            )}
          </div>
        )}
      </div>

      {feedback && (
        <span
          role="status"
          className="text-xs font-medium text-base-content/70 px-1"
        >
          {feedback}
        </span>
      )}
    </div>
  );
}
