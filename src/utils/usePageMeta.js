import { useEffect } from "react";
import { CANONICAL_ORIGIN } from "../shared/routeMeta.js";

const ICON_SETS = {
  default: {
    themeColor: "#FBF9F5",
    ico: "/favicon.ico?v=brh",
    png48: "/logo/favicon-48x48.png?v=brh",
    png96: "/logo/favicon-96x96.png?v=brh",
    png192: "/logo/logo.png?v=brh",
    apple: "/apple-touch-icon.png?v=brh",
    manifest: "/site.webmanifest?v=brh",
  },
  mst: {
    themeColor: "#ff751f",
    ico: "/logo/mst/favicon.ico?v=mst2",
    png48: "/logo/mst/favicon-48x48.png?v=mst2",
    png96: "/logo/mst/favicon-96x96.png?v=mst2",
    png192: "/logo/mst/logo-192.png?v=mst2",
    apple: "/logo/mst/apple-touch-icon.png?v=mst2",
    manifest: "/logo/mst/site.webmanifest?v=mst2",
  },
};

function applyIconSet(setKey) {
  const cfg = ICON_SETS[setKey] || ICON_SETS.default;
  const setAttr = (selector, attr, val) => {
    const el = document.querySelector(selector);
    if (el) el.setAttribute(attr, val);
  };
  setAttr('meta[name="theme-color"]', "content", cfg.themeColor);
  setAttr('link[rel="icon"][sizes="any"]', "href", cfg.ico);
  setAttr('link[rel="icon"][sizes="48x48"]', "href", cfg.png48);
  setAttr('link[rel="icon"][sizes="96x96"]', "href", cfg.png96);
  setAttr('link[rel="icon"][sizes="192x192"]', "href", cfg.png192);
  setAttr('link[rel="apple-touch-icon"]', "href", cfg.apple);
  setAttr('link[rel="manifest"]', "href", cfg.manifest);
}

function upsertMeta(attrName, attrValue, content) {
  let el = document.querySelector(`meta[${attrName}="${attrValue}"]`);
  if (!el) {
    el = document.createElement("meta");
    el.setAttribute(attrName, attrValue);
    document.head.appendChild(el);
  }
  el.setAttribute("content", content);
  return el;
}

export default function usePageMeta({
  title,
  description,
  canonicalPath,
  noindex = false,
  iconSet = "default",
} = {}) {
  useEffect(() => {
    if (title) {
      document.title = title;
      upsertMeta("property", "og:title", title);
    }

    if (description) {
      upsertMeta("name", "description", description);
      upsertMeta("property", "og:description", description);
    }

    if (!noindex) {
      const path =
        canonicalPath ||
        (window.location.pathname.length > 1
          ? window.location.pathname.replace(/\/+$/, "")
          : "/");
      const canonicalUrl = `${CANONICAL_ORIGIN}${path}`;
      let canonicalEl = document.querySelector('link[rel="canonical"]');
      if (!canonicalEl) {
        canonicalEl = document.createElement("link");
        canonicalEl.setAttribute("rel", "canonical");
        document.head.appendChild(canonicalEl);
      }
      canonicalEl.setAttribute("href", canonicalUrl);
      upsertMeta("property", "og:url", canonicalUrl);
    }

    applyIconSet(iconSet);

    let createdRobotsEl = null;
    if (noindex) {
      const existingRobots = document.querySelector('meta[name="robots"]');
      if (!existingRobots) {
        createdRobotsEl = document.createElement("meta");
        createdRobotsEl.name = "robots";
        createdRobotsEl.content = "noindex, nofollow";
        document.head.appendChild(createdRobotsEl);
      }
    }

    return () => {
      if (iconSet !== "default") {
        applyIconSet("default");
      }
      if (createdRobotsEl) {
        createdRobotsEl.remove();
      }
    };
  }, [title, description, canonicalPath, noindex, iconSet]);
}
