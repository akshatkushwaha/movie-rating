import React from "react";
import { Link } from "react-router-dom";
import { ExclamationTriangleIcon } from "@heroicons/react/24/outline";

export default function ErrorState({
  title = "Something went wrong",
  message = "We couldn't load this content. Please try again.",
  onRetry,
}) {
  return (
    <div className="w-full min-h-[75vh] flex flex-col items-center justify-center bg-base-300 text-base-content px-4">
      <div className="ui-surface p-8 md:p-10 max-w-md w-full text-center space-y-4">
        <div className="mx-auto h-12 w-12 rounded-2xl bg-error/20 text-error flex items-center justify-center">
          <ExclamationTriangleIcon className="h-6 w-6" />
        </div>
        <div className="space-y-1.5">
          <h1 className="text-2xl font-bold tracking-tight">{title}</h1>
          <p className="text-sm text-base-content/70 leading-relaxed">
            {message}
          </p>
        </div>
        <div className="flex flex-wrap items-center justify-center gap-2.5 pt-2">
          {onRetry && (
            <button
              type="button"
              className="ui-btn-primary rounded-full px-6"
              onClick={onRetry}
            >
              Try Again
            </button>
          )}
          <Link to="/" className="ui-btn-subtle rounded-full px-6">
            Go Home
          </Link>
        </div>
      </div>
    </div>
  );
}
