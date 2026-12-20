import React, { Fragment, useEffect, useState } from "react";
import { Menu, Transition } from "@headlessui/react";
import { ArrowRightOnRectangleIcon } from "@heroicons/react/24/outline";

import { getAccountDetails } from "../../api/account";
import { getRequestToken } from "../../api/auth";
import { createPlaceholderDataUri, tmdbImageUrl } from "../../utils/image";

function getAvatarUrl(accountDetails) {
  const tmdbPath = accountDetails?.avatar?.tmdb?.avatar_path;
  if (tmdbPath) return tmdbImageUrl(tmdbPath, "w185");
  const gravatarHash = accountDetails?.avatar?.gravatar?.hash;
  if (gravatarHash) {
    return `https://www.gravatar.com/avatar/${gravatarHash}?s=200&d=mp`;
  }
  return createPlaceholderDataUri(accountDetails?.username || "User", 80, 80);
}

export default function UserMenu() {
  const [loggedIn, setLoggedIn] = useState(false);
  const [accountDetails, setAccountDetails] = useState(null);

  useEffect(() => {
    const sessionId = localStorage.getItem("session_id");
    if (!sessionId) {
      setLoggedIn(false);
      setAccountDetails(null);
      return;
    }

    let ignore = false;
    setLoggedIn(true);

    getAccountDetails(sessionId)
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

  const handleLogin = async () => {
    try {
      const data = await getRequestToken();
      if (data?.success && data?.request_token) {
        const redirectTo = encodeURIComponent(window.location.href);
        window.location.href = `https://www.themoviedb.org/authenticate/${data.request_token}?redirect_to=${redirectTo}`;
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

  if (!loggedIn) {
    return (
      <button
        type="button"
        onClick={handleLogin}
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
              <p className="text-xs text-base-content/50">Signed in as</p>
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
