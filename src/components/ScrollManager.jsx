import { useEffect, useLayoutEffect, useRef } from "react";
import { useLocation, useNavigationType } from "react-router-dom";

const scrollPositions = new Map();
const MAX_RESTORE_MS = 1500;

export function clearScrollPositions() {
  scrollPositions.clear();
}

function scrollInstant(top) {
  const html = document.documentElement;
  const previous = html.style.scrollBehavior;
  html.style.scrollBehavior = "auto";
  window.scrollTo(0, top);
  html.style.scrollBehavior = previous;
}

export default function ScrollManager() {
  const location = useLocation();
  const navigationType = useNavigationType();
  const currentKeyRef = useRef(location.key);
  const isRestoringRef = useRef(false);

  useEffect(() => {
    const prevRestoration = window.history.scrollRestoration;
    if ("scrollRestoration" in window.history) {
      window.history.scrollRestoration = "manual";
    }

    const handleScroll = () => {
      if (isRestoringRef.current) return;
      scrollPositions.set(currentKeyRef.current, window.scrollY);
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", handleScroll);
      if ("scrollRestoration" in window.history) {
        window.history.scrollRestoration = prevRestoration;
      }
    };
  }, []);

  useLayoutEffect(() => {
    const nextKey = location.key;
    currentKeyRef.current = nextKey;

    let rafId = null;
    const cancelRestore = () => {
      isRestoringRef.current = false;
      if (rafId !== null) {
        window.cancelAnimationFrame(rafId);
        rafId = null;
      }
      window.removeEventListener("wheel", cancelRestore);
      window.removeEventListener("touchstart", cancelRestore);
      window.removeEventListener("pointerdown", cancelRestore);
      window.removeEventListener("keydown", cancelRestore);
    };

    if (navigationType === "POP") {
      const savedY = scrollPositions.get(nextKey);
      if (typeof savedY === "number" && savedY > 0) {
        isRestoringRef.current = true;
        scrollInstant(savedY);

        const startTime = Date.now();
        window.addEventListener("wheel", cancelRestore, { passive: true });
        window.addEventListener("touchstart", cancelRestore, { passive: true });
        window.addEventListener("pointerdown", cancelRestore, {
          passive: true,
        });
        window.addEventListener("keydown", cancelRestore);

        const attemptRestore = () => {
          if (!isRestoringRef.current) return;
          scrollInstant(savedY);
          const reached = Math.abs(window.scrollY - savedY) <= 2;
          const timedOut = Date.now() - startTime >= MAX_RESTORE_MS;
          if (reached || timedOut) {
            cancelRestore();
            return;
          }
          rafId = window.requestAnimationFrame(attemptRestore);
        };

        rafId = window.requestAnimationFrame(attemptRestore);
      }

      return cancelRestore;
    }

    if (location.hash) {
      const target = document.getElementById(location.hash.slice(1));
      if (target) {
        target.scrollIntoView({ behavior: "auto" });
        return cancelRestore;
      }
    }

    scrollInstant(0);
    scrollPositions.set(nextKey, 0);

    return cancelRestore;
  }, [location.key, location.pathname, location.search, location.hash, navigationType]);

  return null;
}
