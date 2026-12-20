import { Fragment, useEffect, useRef, useState } from "react";
import { Disclosure, Menu, Transition } from "@headlessui/react";
import {
  ArrowRightOnRectangleIcon,
  Bars3Icon,
  CheckIcon,
  FilmIcon,
  MagnifyingGlassIcon,
  SwatchIcon,
  XMarkIcon,
} from "@heroicons/react/24/outline";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { themeChange } from "theme-change";

import { getMovieUsingQuery } from "../api/movies";
import { getRequestToken } from "../api/auth";
import { getAccountDetails } from "../api/account";
import { createPlaceholderDataUri, tmdbImageUrl } from "../utils/image";

const NAVIGATION = [
  { name: "Home", path: "/", match: (pathname) => pathname === "/" },
  {
    name: "Movies",
    path: "/movie/popular/1",
    match: (pathname) => pathname.startsWith("/movie/popular"),
  },
  {
    name: "Upcoming",
    path: "/movie/upcoming/1",
    match: (pathname) => pathname.startsWith("/movie/upcoming"),
  },
  {
    name: "TV Shows",
    path: "/tv/popular/1",
    match: (pathname) => pathname.startsWith("/tv/popular"),
  },
  {
    name: "On Air",
    path: "/tv/on_air/1",
    match: (pathname) => pathname.startsWith("/tv/on_air"),
  },
];

const THEMES = [
  "business",
  "night",
  "dark",
  "dracula",
  "coffee",
  "forest",
  "luxury",
  "halloween",
  "light",
  "cupcake",
  "garden",
  "lofi",
  "pastel",
  "fantasy",
  "autumn",
  "retro",
];

function getAvatarUrl(accountDetails) {
  const tmdbPath = accountDetails?.avatar?.tmdb?.avatar_path;
  if (tmdbPath) return tmdbImageUrl(tmdbPath, "w185");
  const gravatarHash = accountDetails?.avatar?.gravatar?.hash;
  if (gravatarHash) {
    return `https://www.gravatar.com/avatar/${gravatarHash}?s=200&d=mp`;
  }
  return createPlaceholderDataUri(accountDetails?.username || "User", 80, 80);
}

function SearchDropdown({ results, query, onSelect, onViewAll }) {
  if (results.length === 0) return null;

  return (
    <div className="absolute w-full top-full mt-2 left-0 rounded-2xl bg-base-100/95 backdrop-blur-xl border border-base-content/20 shadow-2xl z-50 overflow-hidden">
      <div className="max-h-[55vh] overflow-y-auto divide-y divide-base-content/5">
        {results.map((result) => {
          const title = result.title || result.name || "Untitled";
          const imgPath = result.poster_path || result.profile_path;
          const imgUrl =
            tmdbImageUrl(imgPath, "w92") ||
            createPlaceholderDataUri(title, 92, 138);
          const year = (
            result.release_date ||
            result.first_air_date ||
            ""
          ).slice(0, 4);
          const typeLabel =
            result.media_type === "tv"
              ? "TV"
              : result.media_type === "person"
              ? "Person"
              : "Movie";

          return (
            <Link
              to={`/${result.media_type}/${result.id}`}
              key={`${result.media_type}-${result.id}`}
              onClick={onSelect}
              className="flex items-center gap-3 px-3 py-2.5 text-base-content hover:bg-base-200/80 transition-colors"
            >
              <img
                src={imgUrl}
                alt={title}
                loading="lazy"
                className="w-9 h-[54px] rounded-lg object-cover bg-base-200 shrink-0"
              />
              <div className="min-w-0 flex-1">
                <p className="text-sm font-semibold truncate">{title}</p>
                <div className="flex items-center gap-2 mt-0.5 text-xs text-base-content/60">
                  <span className="rounded bg-base-200 px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide">
                    {typeLabel}
                  </span>
                  {year && <span className="tabular-nums">{year}</span>}
                </div>
              </div>
            </Link>
          );
        })}
      </div>
      {query.trim() && (
        <button
          type="button"
          onClick={onViewAll}
          className="w-full px-4 py-2.5 text-xs font-semibold text-primary bg-base-200/50 hover:bg-base-200 border-t border-base-content/10 text-left transition-colors"
        >
          See all results for &ldquo;{query.trim()}&rdquo;
        </button>
      )}
    </div>
  );
}

export default function Navbar() {
  const navigate = useNavigate();
  const location = useLocation();
  const searchAbortRef = useRef(null);
  const searchDebounceRef = useRef(null);
  const desktopSearchRef = useRef(null);
  const mobileSearchRef = useRef(null);

  const [loggedIn, setLoggedIn] = useState(false);
  const [search, setSearch] = useState("");
  const [searchResults, setSearchResults] = useState([]);
  const [accountDetails, setAccountDetails] = useState(null);
  const [activeTheme, setActiveTheme] = useState("business");

  useEffect(() => {
    themeChange(false);
    const savedTheme =
      localStorage.getItem("theme") ||
      document.documentElement.getAttribute("data-theme") ||
      "business";
    setActiveTheme(savedTheme);
  }, []);

  useEffect(() => {
    const sessionID = localStorage.getItem("session_id");
    if (!sessionID) {
      setLoggedIn(false);
      setAccountDetails(null);
      return;
    }

    let ignore = false;
    setLoggedIn(true);

    getAccountDetails(sessionID)
      .then((data) => {
        if (ignore) return;
        if (data?.id) {
          setAccountDetails(data);
        } else {
          localStorage.removeItem("session_id");
          setLoggedIn(false);
          setAccountDetails(null);
        }
      })
      .catch((err) => {
        if (ignore) return;
        console.error("Failed to fetch account details:", err);
        localStorage.removeItem("session_id");
        setLoggedIn(false);
        setAccountDetails(null);
      });

    return () => {
      ignore = true;
    };
  }, []);

  useEffect(() => {
    const handleOutsideClick = (event) => {
      const inDesktop = desktopSearchRef.current?.contains(event.target);
      const inMobile = mobileSearchRef.current?.contains(event.target);
      if (!inDesktop && !inMobile) {
        setSearchResults([]);
      }
    };

    document.addEventListener("mousedown", handleOutsideClick);
    return () => {
      document.removeEventListener("mousedown", handleOutsideClick);
      clearTimeout(searchDebounceRef.current);
      if (searchAbortRef.current) {
        searchAbortRef.current.abort();
      }
    };
  }, []);

  useEffect(() => {
    setSearchResults([]);
  }, [location.pathname, location.search]);

  const handleSearch = (value) => {
    setSearch(value);
    clearTimeout(searchDebounceRef.current);
    if (searchAbortRef.current) {
      searchAbortRef.current.abort();
    }

    const trimmed = value.trim();
    if (!trimmed) {
      setSearchResults([]);
      return;
    }

    searchDebounceRef.current = setTimeout(() => {
      const controller = new AbortController();
      searchAbortRef.current = controller;

      getMovieUsingQuery(trimmed, 1, controller.signal)
        .then((res) => {
          setSearchResults(
            (res.data.results || [])
              .filter(
                (result) =>
                  result.media_type === "movie" ||
                  result.media_type === "tv" ||
                  result.media_type === "person"
              )
              .slice(0, 8)
          );
        })
        .catch((err) => {
          if (err.name === "CanceledError" || err.code === "ERR_CANCELED") {
            return;
          }
          console.error("Search failed:", err);
        });
    }, 300);
  };

  const clearSearch = () => {
    clearTimeout(searchDebounceRef.current);
    if (searchAbortRef.current) {
      searchAbortRef.current.abort();
    }
    setSearch("");
    setSearchResults([]);
  };

  const fullSearch = () => {
    const trimmed = search.trim();
    if (!trimmed) return;
    setSearchResults([]);
    navigate(`/search/1?search=${encodeURIComponent(trimmed)}`);
  };

  const handleLogin = async () => {
    try {
      const response = await getRequestToken();
      if (response.data?.success && response.data?.request_token) {
        const redirectTo = encodeURIComponent(window.location.href);
        window.location.href = `https://www.themoviedb.org/authenticate/${response.data.request_token}?redirect_to=${redirectTo}`;
      }
    } catch (err) {
      console.error("Failed to initiate TMDB login:", err);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("session_id");
    setLoggedIn(false);
    setAccountDetails(null);
  };

  const handleThemeSelect = (theme) => {
    document.documentElement.setAttribute("data-theme", theme);
    localStorage.setItem("theme", theme);
    setActiveTheme(theme);
  };

  return (
    <Disclosure
      as="nav"
      className="sticky top-0 z-40 w-full bg-base-300/75 backdrop-blur-xl border-b border-base-content/10"
    >
      {({ open, close }) => (
        <>
          <div className="mx-auto max-w-screen-2xl px-3 md:px-6">
            <div className="flex h-14 md:h-16 items-center justify-between gap-3">
              {/* Left: Mobile toggle + Brand + Nav links */}
              <div className="flex items-center gap-2 lg:gap-6 min-w-0">
                <Disclosure.Button
                  aria-label="Toggle menu"
                  className="inline-flex lg:hidden items-center justify-center rounded-xl p-2 text-base-content/80 hover:bg-base-100 hover:text-base-content transition-colors"
                >
                  {open ? (
                    <XMarkIcon className="h-5 w-5" aria-hidden="true" />
                  ) : (
                    <Bars3Icon className="h-5 w-5" aria-hidden="true" />
                  )}
                </Disclosure.Button>

                <Link
                  to="/"
                  className="flex items-center gap-2.5 shrink-0 group focus:outline-none"
                >
                  <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-primary text-primary-content shadow-md shadow-primary/30 transition-transform group-hover:scale-105">
                    <FilmIcon className="h-4 w-4" />
                  </span>
                  <span className="font-extrabold text-lg tracking-tight text-base-content">
                    Movie<span className="text-primary">DB</span>
                  </span>
                </Link>

                <div className="hidden lg:flex items-center gap-1">
                  {NAVIGATION.map((item) => {
                    const isActive = item.match(location.pathname);
                    return (
                      <Link
                        to={item.path}
                        key={item.name}
                        aria-current={isActive ? "page" : undefined}
                        className={`px-3 py-1.5 rounded-xl text-sm font-medium transition-all ${
                          isActive
                            ? "bg-primary/20 text-primary font-semibold"
                            : "text-base-content/75 hover:text-base-content hover:bg-base-100/70"
                        }`}
                      >
                        {item.name}
                      </Link>
                    );
                  })}
                </div>
              </div>

              {/* Right: Search + Theme + Auth */}
              <div className="flex items-center gap-2 sm:gap-3 shrink-0">
                {/* Desktop Search */}
                <div
                  ref={desktopSearchRef}
                  className="hidden md:block relative w-64 lg:w-80"
                >
                  <MagnifyingGlassIcon
                    aria-hidden="true"
                    className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 h-4 w-4 text-base-content/50"
                  />
                  <input
                    type="text"
                    name="search-desktop"
                    id="search-desktop"
                    value={search}
                    placeholder="Search movies, shows, people..."
                    className="w-full rounded-xl bg-base-100/70 border border-base-content/10 pl-9 pr-8 py-2 text-sm text-base-content placeholder:text-base-content/50 focus:outline-none focus:border-primary/60 focus:bg-base-100 transition-colors"
                    onChange={(e) => handleSearch(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") fullSearch();
                      else if (e.key === "Escape") setSearchResults([]);
                    }}
                  />
                  {search && (
                    <button
                      type="button"
                      aria-label="Clear search"
                      onClick={clearSearch}
                      className="absolute top-1/2 right-2.5 -translate-y-1/2 text-base-content/50 hover:text-base-content"
                    >
                      <XMarkIcon className="h-4 w-4" />
                    </button>
                  )}
                  <SearchDropdown
                    results={searchResults}
                    query={search}
                    onSelect={() => setSearchResults([])}
                    onViewAll={fullSearch}
                  />
                </div>

                {/* Theme Switcher */}
                <Menu as="div" className="relative">
                  <Menu.Button
                    aria-label="Change theme"
                    className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-base-100/60 border border-base-content/10 text-base-content/80 hover:text-base-content hover:bg-base-100 hover:border-base-content/25 transition-colors"
                  >
                    <SwatchIcon className="h-4 w-4" />
                  </Menu.Button>
                  <Transition
                    as={Fragment}
                    enter="transition ease-out duration-150"
                    enterFrom="transform opacity-0 scale-95"
                    enterTo="transform opacity-100 scale-100"
                    leave="transition ease-in duration-100"
                    leaveFrom="transform opacity-100 scale-100"
                    leaveTo="transform opacity-0 scale-95"
                  >
                    <Menu.Items className="absolute right-0 mt-2 w-64 origin-top-right rounded-2xl bg-base-100/95 backdrop-blur-xl border border-base-content/20 p-2 shadow-2xl focus:outline-none z-50">
                      <p className="px-2 pt-1 pb-2 text-[11px] font-bold uppercase tracking-wider text-base-content/50">
                        Theme
                      </p>
                      <div className="grid grid-cols-2 gap-1 max-h-72 overflow-y-auto">
                        {THEMES.map((theme) => {
                          const isSelected = activeTheme === theme;
                          return (
                            <Menu.Item key={theme}>
                              {({ active }) => (
                                <button
                                  type="button"
                                  data-set-theme={theme}
                                  onClick={() => handleThemeSelect(theme)}
                                  className={`flex items-center justify-between gap-1.5 rounded-xl px-2.5 py-2 text-xs font-medium capitalize transition-colors ${
                                    isSelected
                                      ? "bg-primary/20 text-primary font-semibold"
                                      : active
                                      ? "bg-base-200 text-base-content"
                                      : "text-base-content/80"
                                  }`}
                                >
                                  <span className="flex items-center gap-2 truncate">
                                    <span
                                      data-theme={theme}
                                      className="h-3 w-3 rounded-full bg-primary border border-base-content/20 shrink-0"
                                    />
                                    {theme}
                                  </span>
                                  {isSelected && (
                                    <CheckIcon className="h-3.5 w-3.5 shrink-0" />
                                  )}
                                </button>
                              )}
                            </Menu.Item>
                          );
                        })}
                      </div>
                    </Menu.Items>
                  </Transition>
                </Menu>

                {/* Auth / Profile */}
                {loggedIn ? (
                  <Menu as="div" className="relative">
                    <Menu.Button className="flex items-center rounded-full ring-2 ring-base-content/20 hover:ring-primary transition focus:outline-none">
                      <span className="sr-only">Open user menu</span>
                      <img
                        className="h-8 w-8 rounded-full object-cover bg-base-200"
                        src={getAvatarUrl(accountDetails)}
                        alt={accountDetails?.username || "Profile"}
                      />
                    </Menu.Button>
                    <Transition
                      as={Fragment}
                      enter="transition ease-out duration-150"
                      enterFrom="transform opacity-0 scale-95"
                      enterTo="transform opacity-100 scale-100"
                      leave="transition ease-in duration-100"
                      leaveFrom="transform opacity-100 scale-100"
                      leaveTo="transform opacity-0 scale-95"
                    >
                      <Menu.Items className="absolute right-0 z-50 mt-2 w-52 origin-top-right rounded-2xl bg-base-100/95 backdrop-blur-xl border border-base-content/20 p-1.5 shadow-2xl focus:outline-none">
                        {accountDetails?.username && (
                          <div className="px-3 py-2 border-b border-base-content/10 mb-1">
                            <p className="text-xs text-base-content/50">
                              Signed in as
                            </p>
                            <p className="text-sm font-semibold truncate">
                              {accountDetails.username}
                            </p>
                          </div>
                        )}
                        <Menu.Item>
                          {({ active }) => (
                            <button
                              type="button"
                              onClick={handleLogout}
                              className={`flex w-full items-center gap-2 rounded-xl px-3 py-2 text-sm font-medium transition-colors ${
                                active
                                  ? "bg-error/20 text-error"
                                  : "text-base-content/90"
                              }`}
                            >
                              <ArrowRightOnRectangleIcon className="h-4 w-4" />
                              Sign out
                            </button>
                          )}
                        </Menu.Item>
                      </Menu.Items>
                    </Transition>
                  </Menu>
                ) : (
                  <button
                    type="button"
                    onClick={handleLogin}
                    className="ui-btn-primary px-3.5 py-2 text-xs sm:text-sm rounded-xl"
                  >
                    Login
                  </button>
                )}
              </div>
            </div>

            {/* Mobile Search */}
            <div ref={mobileSearchRef} className="pb-2.5 md:hidden relative">
              <MagnifyingGlassIcon
                aria-hidden="true"
                className="pointer-events-none absolute top-[19px] left-3 -translate-y-1/2 h-4 w-4 text-base-content/50"
              />
              <input
                type="text"
                name="search-mobile"
                id="search-mobile"
                value={search}
                placeholder="Search movies, shows, people..."
                className="w-full rounded-xl bg-base-100/70 border border-base-content/10 pl-9 pr-8 py-2 text-sm text-base-content placeholder:text-base-content/50 focus:outline-none focus:border-primary/60 focus:bg-base-100 transition-colors"
                onChange={(e) => handleSearch(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") fullSearch();
                  else if (e.key === "Escape") setSearchResults([]);
                }}
              />
              {search && (
                <button
                  type="button"
                  aria-label="Clear search"
                  onClick={clearSearch}
                  className="absolute top-[19px] right-2.5 -translate-y-1/2 text-base-content/50 hover:text-base-content"
                >
                  <XMarkIcon className="h-4 w-4" />
                </button>
              )}
              <SearchDropdown
                results={searchResults}
                query={search}
                onSelect={() => setSearchResults([])}
                onViewAll={fullSearch}
              />
            </div>
          </div>

          {/* Mobile Nav Drawer */}
          <Disclosure.Panel className="lg:hidden border-t border-base-content/10 bg-base-300/95 backdrop-blur-xl">
            <div className="space-y-1 px-3 py-3">
              {NAVIGATION.map((item) => {
                const isActive = item.match(location.pathname);
                return (
                  <Link
                    key={item.name}
                    to={item.path}
                    onClick={() => close()}
                    aria-current={isActive ? "page" : undefined}
                    className={`block rounded-xl px-3.5 py-2.5 text-sm font-medium transition-colors ${
                      isActive
                        ? "bg-primary/20 text-primary font-semibold"
                        : "text-base-content/80 hover:bg-base-100 hover:text-base-content"
                    }`}
                  >
                    {item.name}
                  </Link>
                );
              })}
            </div>
          </Disclosure.Panel>
        </>
      )}
    </Disclosure>
  );
}
