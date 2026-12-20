import React from "react";
import { Link } from "react-router-dom";

export default function ErrorState({
  title = "Something went wrong",
  message = "We couldn't load this content. Please try again.",
  onRetry,
}) {
  return (
    <div className="w-full min-h-screen flex flex-col items-center justify-center bg-base-300 text-base-content px-4 text-center">
      <h1 className="text-3xl font-bold mb-2">{title}</h1>
      <p className="text-base opacity-80 mb-6 max-w-md">{message}</p>
      <div className="flex flex-row gap-3">
        {onRetry && (
          <button
            type="button"
            className="btn btn-primary"
            onClick={onRetry}
          >
            Try Again
          </button>
        )}
        <Link to="/movie/popular/1" className="btn btn-outline">
          Browse Popular Movies
        </Link>
      </div>
    </div>
  );
}
