import { useEffect, useLayoutEffect } from "react";
import { useLocation } from "react-router-dom";

export function scrollTopInstant() {
  if (
    document.activeElement &&
    document.activeElement !== document.body &&
    typeof document.activeElement.blur === "function"
  ) {
    document.activeElement.blur();
  }
  window.scrollTo(0, 0);
  if (document.scrollingElement) {
    document.scrollingElement.scrollTop = 0;
  }
  document.documentElement.scrollTop = 0;
  document.body.scrollTop = 0;
}

export default function ScrollManager() {
  const { pathname, hash } = useLocation();

  useEffect(() => {
    if ("scrollRestoration" in window.history) {
      window.history.scrollRestoration = "manual";
    }
  }, []);

  useLayoutEffect(() => {
    if (hash) {
      const id = hash.replace("#", "");
      const tryScroll = () => {
        const el = document.getElementById(id);
        if (el) {
          el.scrollIntoView({ behavior: "smooth", block: "start" });
          return true;
        }
        return false;
      };
      if (!tryScroll()) {
        const t = setTimeout(tryScroll, 120);
        return () => clearTimeout(t);
      }
      return undefined;
    }

    let userInteracted = false;
    const markInteracted = () => {
      userInteracted = true;
    };

    window.addEventListener("touchstart", markInteracted, { passive: true, once: true });
    window.addEventListener("wheel", markInteracted, { passive: true, once: true });
    window.addEventListener("keydown", markInteracted, { passive: true, once: true });

    scrollTopInstant();

    const enforceTop = () => {
      if (!userInteracted && window.scrollY > 0) {
        scrollTopInstant();
      }
    };

    const raf = requestAnimationFrame(enforceTop);
    const t1 = setTimeout(enforceTop, 60);
    const t2 = setTimeout(enforceTop, 180);

    return () => {
      cancelAnimationFrame(raf);
      clearTimeout(t1);
      clearTimeout(t2);
      window.removeEventListener("touchstart", markInteracted);
      window.removeEventListener("wheel", markInteracted);
      window.removeEventListener("keydown", markInteracted);
    };
  }, [pathname, hash]);

  return null;
}
