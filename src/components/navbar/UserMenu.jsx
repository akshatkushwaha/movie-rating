import React, { Fragment } from "react";
import { Menu, Transition } from "@headlessui/react";
import {
  ArrowRightOnRectangleIcon,
  BookmarkIcon,
} from "@heroicons/react/24/outline";
import { Link } from "react-router-dom";

import { useAuth } from "../../context/AuthContext";
import { createPlaceholderDataUri, tmdbImageUrl } from "../../utils/image";

function getAvatarUrl(account) {
  const tmdbPath = account?.avatar?.tmdb?.avatar_path;
  if (tmdbPath) return tmdbImageUrl(tmdbPath, "w185");
  const gravatarHash = account?.avatar?.gravatar?.hash;
  if (gravatarHash) {
    return `https://www.gravatar.com/avatar/${gravatarHash}?s=200&d=mp`;
  }
  return createPlaceholderDataUri(account?.username || "User", 80, 80);
}

export default function UserMenu() {
  const { account, loggedIn, login, logout } = useAuth();

  if (!loggedIn) {
    return (
      <button
        type="button"
        onClick={login}
        className="ui-btn-primary px-3.5 py-2 text-xs sm:text-sm rounded-xl"
      >
        Login
      </button>
    );
  }

  return (
    <Menu as="div" className="relative">
      <Menu.Button className="flex items-center rounded-full ring-2 ring-base-content/20 hover:ring-primary transition focus:outline-none">
        <span className="sr-only">Open user menu</span>
        <img
          className="h-8 w-8 rounded-full object-cover bg-base-200"
          src={getAvatarUrl(account)}
          alt={account?.username || "Profile"}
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
          {account?.username && (
            <div className="px-3 py-2 border-b border-base-content/10 mb-1">
              <p className="text-xs text-base-content/50">Signed in as</p>
              <p className="text-sm font-semibold truncate">
                {account.username}
              </p>
            </div>
          )}
          <Menu.Item>
            {({ active }) => (
              <Link
                to="/account"
                className={`flex w-full items-center gap-2 rounded-xl px-3 py-2 text-sm font-medium transition-colors ${
                  active
                    ? "bg-base-200 text-base-content"
                    : "text-base-content/90"
                }`}
              >
                <BookmarkIcon className="h-4 w-4" />
                My Lists
              </Link>
            )}
          </Menu.Item>
          <Menu.Item>
            {({ active }) => (
              <button
                type="button"
                onClick={logout}
                className={`flex w-full items-center gap-2 rounded-xl px-3 py-2 text-sm font-medium transition-colors ${
                  active ? "bg-error/20 text-error" : "text-base-content/90"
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
  );
}
