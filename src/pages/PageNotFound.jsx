import React from "react";
import { Link } from "react-router-dom";
import { FilmIcon } from "@heroicons/react/24/outline";

export default function PageNotFound() {
  return (
    <main className="min-h-[75vh] w-full flex flex-col items-center justify-center bg-base-300 text-base-content px-4">
      <div className="ui-surface p-8 md:p-12 max-w-md w-full text-center space-y-5">
        <div className="mx-auto h-14 w-14 rounded-2xl bg-primary/20 text-primary flex items-center justify-center">
          <FilmIcon className="h-7 w-7" />
        </div>
        <div className="space-y-1.5">
          <p className="text-5xl font-black tracking-tight text-primary tabular-nums">
            404
          </p>
          <h1 className="text-xl font-bold tracking-tight">Page not found</h1>
          <p className="text-sm text-base-content/70">
            The page you&apos;re looking for doesn&apos;t exist or may have been
            moved.
          </p>
        </div>
        <div className="flex flex-wrap items-center justify-center gap-2.5 pt-1">
          <Link to="/" className="ui-btn-primary rounded-full px-6">
            Back to Home
          </Link>
          <Link
            to="/movie/popular/1"
            className="ui-btn-subtle rounded-full px-6"
          >
            Popular Movies
          </Link>
        </div>
      </div>
    </main>
  );
}
