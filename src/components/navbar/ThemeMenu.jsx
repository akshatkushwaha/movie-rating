import React, { Fragment, useEffect, useState } from "react";
import { Menu, Transition } from "@headlessui/react";
import { CheckIcon, SwatchIcon } from "@heroicons/react/24/outline";

export const AVAILABLE_THEMES = [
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

export default function ThemeMenu() {
  const [activeTheme, setActiveTheme] = useState("business");

  useEffect(() => {
    const savedTheme =
      localStorage.getItem("theme") ||
      document.documentElement.getAttribute("data-theme") ||
      "business";
    setActiveTheme(savedTheme);
  }, []);

  const handleSelect = (theme) => {
    document.documentElement.setAttribute("data-theme", theme);
    localStorage.setItem("theme", theme);
    setActiveTheme(theme);
  };

  return (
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
            {AVAILABLE_THEMES.map((theme) => {
              const isSelected = activeTheme === theme;
              return (
                <Menu.Item key={theme}>
                  {({ active }) => (
                    <button
                      type="button"
                      onClick={() => handleSelect(theme)}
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
  );
}
