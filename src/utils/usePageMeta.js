import { useEffect } from "react";

const DEFAULT_DESCRIPTION =
  "O comunitate unită de pasiune, energie și dorința de a fi mai buni în fiecare zi. Alergări în grup, trasee și evenimente caritabile în Mediaș.";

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

export default function usePageMeta({
  title,
  description = DEFAULT_DESCRIPTION,
  noindex = false,
  iconSet = "default",
} = {}) {
  useEffect(() => {
    if (title) {
      document.title = title;
    }

    let descEl = document.querySelector('meta[name="description"]');
    if (!descEl) {
      descEl = document.createElement("meta");
      descEl.name = "description";
      document.head.appendChild(descEl);
    }
    const prevDesc = descEl.getAttribute("content") || DEFAULT_DESCRIPTION;
    if (description) {
      descEl.setAttribute("content", description);
    }

    applyIconSet(iconSet);

    let robotsEl = null;
    if (noindex) {
      robotsEl = document.createElement("meta");
      robotsEl.name = "robots";
      robotsEl.content = "noindex";
      document.head.appendChild(robotsEl);
    }

    return () => {
      descEl.setAttribute("content", prevDesc);
      if (iconSet !== "default") {
        applyIconSet("default");
      }
      if (robotsEl) robotsEl.remove();
    };
  }, [title, description, noindex, iconSet]);
}
