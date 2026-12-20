import React from "react";
import { Disclosure } from "@headlessui/react";
import { Bars3Icon, FilmIcon, XMarkIcon } from "@heroicons/react/24/outline";
import { Link, useLocation } from "react-router-dom";

import SearchBar from "./navbar/SearchBar";
import ThemeMenu from "./navbar/ThemeMenu";
import UserMenu from "./navbar/UserMenu";

const NAVIGATION = [
  { name: "Home", path: "/", match: (pathname) => pathname === "/" },
  {
    name: "Movies",
    path: "/movie/popular/1",
    match: (pathname) => pathname.startsWith("/movie/popular"),
  },
  {
    name: "Top Rated",
    path: "/movie/top_rated/1",
    match: (pathname) => pathname.startsWith("/movie/top_rated"),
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

export default function Navbar() {
  const location = useLocation();

  return (
    <Disclosure
      as="nav"
      className="sticky top-0 z-40 w-full bg-base-300/75 backdrop-blur-xl border-b border-base-content/10"
    >
      {({ open, close }) => (
        <>
          <div className="mx-auto max-w-screen-2xl px-3 md:px-6">
            <div className="flex h-14 md:h-16 items-center justify-between gap-3">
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

              <div className="flex items-center gap-2 sm:gap-3 shrink-0">
                <SearchBar
                  id="search-desktop"
                  className="hidden md:block w-64 lg:w-80"
                />
                <ThemeMenu />
                <UserMenu />
              </div>
            </div>

            <div className="pb-2.5 md:hidden">
              <SearchBar id="search-mobile" />
            </div>
          </div>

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
