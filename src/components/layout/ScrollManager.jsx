import { useEffect, useLayoutEffect } from "react";
import { useLocation } from "react-router-dom";

export function scrollTopInstant() {
  const html = document.documentElement;
  const prevBehavior = html.style.scrollBehavior;
  html.style.scrollBehavior = "auto";
  window.scrollTo(0, 0);
  html.scrollTop = 0;
  document.body.scrollTop = 0;
  // Flush layout so iOS Safari / Android Chrome commit scrollTop=0 before smooth scroll is restored
  void html.offsetHeight;
  html.style.scrollBehavior = prevBehavior;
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

    scrollTopInstant();
    // Re-assert on the next frame in case mobile touch momentum or lazy Suspense settled a tick later
    const raf = requestAnimationFrame(() => {
      if (window.scrollY > 0) {
        scrollTopInstant();
      }
    });
    return () => cancelAnimationFrame(raf);
  }, [pathname, hash]);

  return null;
}
