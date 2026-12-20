import React, { useEffect, useState } from "react";
import { Route, Routes, useNavigate, useSearchParams } from "react-router-dom";
import { ChevronUpIcon } from "@heroicons/react/24/outline";

import GenreDBContext, { EMPTY_GENRES } from "./context/GenreDBContext";

import { getSessionId } from "./api/auth";
import { getMoviesGenres } from "./api/movies";
import { getTvGenres } from "./api/tv";

import Navbar from "./components/Navbar";
import Footer from "./components/Footer";
import ErrorState from "./components/ErrorState";
import Home from "./pages/Home";
import MovieTrend from "./pages/MovieTrend";
import MovieDetails from "./pages/MovieDetails";
import Person from "./pages/Person";
import TvDetails from "./pages/TvDetails";
import PageNotFound from "./pages/PageNotFound";
import GenreGrid from "./pages/GenreGrid";
import TvShowTrend from "./pages/TvShowTrend";
import SearchPage from "./pages/SearchPage";

export default function App() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const [errorMessage, setErrorMessage] = useState("");
  const [genres, setGenres] = useState(EMPTY_GENRES);
  const [showScrollTop, setShowScrollTop] = useState(false);

  useEffect(() => {
    const savedTheme = localStorage.getItem("theme");
    if (savedTheme) {
      document.documentElement.setAttribute("data-theme", savedTheme);
    }
    fetchGenresDB();
  }, []);

  useEffect(() => {
    const requestToken = searchParams.get("request_token");
    const approved = searchParams.get("approved");
    const denied = searchParams.get("denied");

    if (denied === "true") {
      navigate(window.location.pathname, { replace: true });
      return;
    }

    if (requestToken && approved === "true") {
      createSession(requestToken);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchParams]);

  useEffect(() => {
    const onScroll = () => {
      setShowScrollTop(window.scrollY > 360);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const createSession = async (requestToken) => {
    try {
      const data = await getSessionId(requestToken);
      if (data?.success && data?.session_id) {
        localStorage.setItem("session_id", data.session_id);
        window.location.replace(window.location.pathname);
      } else {
        setErrorMessage("Could not complete sign in with TMDB.");
      }
    } catch (err) {
      console.error("Failed to create session:", err);
      setErrorMessage("Could not complete sign in with TMDB.");
    }
  };

  const fetchGenresDB = async () => {
    try {
      const [movieData, tvData] = await Promise.all([
        getMoviesGenres(),
        getTvGenres(),
      ]);
      const movie = movieData?.genres || [];
      const tv = tvData?.genres || [];
      const genreMap = new Map();
      const byId = {};

      [...movie, ...tv].forEach((genre) => {
        if (!genreMap.has(genre.id)) {
          genreMap.set(genre.id, genre);
          byId[genre.id] = genre.name;
        }
      });

      setGenres({
        all: Array.from(genreMap.values()),
        movie,
        tv,
        byId,
      });
    } catch (err) {
      console.error("Failed to fetch genres:", err);
    }
  };

  if (errorMessage) {
    return (
      <ErrorState
        title="Authentication Error"
        message={errorMessage}
        onRetry={() => setErrorMessage("")}
      />
    );
  }

  return (
    <GenreDBContext.Provider value={genres}>
      <div id="top" className="min-h-screen flex flex-col bg-base-300">
        <Navbar />
        <div className="flex-1">
          <Routes>
            <Route index element={<Home />} />
            <Route path="movie/">
              <Route
                path="popular/:page"
                element={<MovieTrend category="popular" />}
              />
              <Route
                path="upcoming/:page"
                element={<MovieTrend category="upcoming" />}
              />
              <Route
                path="genre/:id/:page"
                element={<GenreGrid mediaType="movie" />}
              />
              <Route path=":id" element={<MovieDetails />} />
            </Route>
            <Route path="tv/">
              <Route
                path="popular/:page"
                element={<TvShowTrend category="popular" />}
              />
              <Route
                path="on_air/:page"
                element={<TvShowTrend category="on_air" />}
              />
              <Route
                path="genre/:id/:page"
                element={<GenreGrid mediaType="tv" />}
              />
              <Route path=":id" element={<TvDetails />} />
            </Route>
            <Route path="search/:page" element={<SearchPage />} />
            <Route path="/person/:id" element={<Person />} />
            <Route path="*" element={<PageNotFound />} />
          </Routes>
        </div>

        <button
          type="button"
          aria-label="Scroll to top"
          onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
          className={`fixed bottom-5 right-5 z-30 h-11 w-11 rounded-full bg-base-100/80 backdrop-blur-md border border-base-content/20 text-base-content shadow-xl flex items-center justify-center hover:bg-primary hover:text-primary-content hover:border-primary hover:-translate-y-0.5 transition-all duration-300 ${
            showScrollTop
              ? "opacity-100 translate-y-0 pointer-events-auto"
              : "opacity-0 translate-y-4 pointer-events-none"
          }`}
        >
          <ChevronUpIcon className="h-5 w-5" />
        </button>

        <Footer />
      </div>
    </GenreDBContext.Provider>
  );
}
