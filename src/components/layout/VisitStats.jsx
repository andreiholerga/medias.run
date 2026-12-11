import { useEffect, useState } from "react";
import { useLocation } from "react-router-dom";

const fmt = (n) => Number(n).toLocaleString("ro-RO");
const isHiddenPath = (p) => p.startsWith("/statistici") || p.startsWith("/admin");

const VISIT_KEY = "brh_visit_sent_v2";
const SEEN_KEY = "brh_seen_paths_v2";
const PATH_COOLDOWN_MS = 5 * 60 * 1000;

// Module-level guard prevents React StrictMode double-effect in dev
const recentInMemory = new Map();

function normalizePath(raw) {
  let p = String(raw || "/").split("?")[0].split("#")[0].trim();
  if (!p.startsWith("/")) p = "/" + p;
  if (p.length > 1) p = p.replace(/\/+$/, "");
  p = p.toLowerCase();
  if (p === "/mst") return "/summertrails";
  return p;
}

function wasRecentlyTracked(path) {
  const now = Date.now();
  const memTs = recentInMemory.get(path) || 0;
  if (now - memTs < PATH_COOLDOWN_MS) return true;

  try {
    const raw = sessionStorage.getItem(SEEN_KEY);
    const map = raw ? JSON.parse(raw) : {};
    if (map[path] && now - map[path] < PATH_COOLDOWN_MS) {
      recentInMemory.set(path, map[path]);
      return true;
    }
  } catch {}
  return false;
}

function markTracked(path, isVisit) {
  const now = Date.now();
  recentInMemory.set(path, now);
  try {
    if (isVisit) sessionStorage.setItem(VISIT_KEY, "1");
    const raw = sessionStorage.getItem(SEEN_KEY);
    const map = raw ? JSON.parse(raw) : {};
    map[path] = now;
    sessionStorage.setItem(SEEN_KEY, JSON.stringify(map));
  } catch {}
}

function shouldCountVisit() {
  try {
    return !sessionStorage.getItem(VISIT_KEY);
  } catch {
    return true;
  }
}

export default function VisitStats() {
  const { pathname } = useLocation();
  const hidden = isHiddenPath(pathname);
  const [stats, setStats] = useState(null);

  useEffect(() => {
    if (hidden) return;
    const normPath = normalizePath(pathname);
    const alreadyTracked = wasRecentlyTracked(normPath);

    if (alreadyTracked) {
      if (!stats) {
        fetch("/api/stats")
          .then((r) => (r.ok ? r.json() : Promise.reject()))
          .then(setStats)
          .catch(() => {});
      }
      return;
    }

    const isVisit = shouldCountVisit();
    const referrer = isVisit ? document.referrer || "" : "";
    markTracked(normPath, isVisit);

    fetch("/api/hit", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ path: normPath, isVisit, referrer }),
    })
      .then((r) => (r.ok ? r.json() : Promise.reject()))
      .then(setStats)
      .catch(() => {});
  }, [hidden, pathname]);

  if (hidden) return null;

  const items = [
    ["Azi", stats?.today],
    ["Săptămâna aceasta", stats?.week],
    ["Luna aceasta", stats?.month],
    ["Anul acesta", stats?.year],
    ["Total", stats?.total],
  ];

  return (
    <div className="border-t border-paper/10 py-6 px-6 min-h-[112px]">
      <p className="text-center font-display text-[11px] font-bold tracking-[0.3em] uppercase text-paper/70 mb-4">
        Vizite
      </p>
      <div className="flex flex-wrap justify-center gap-x-8 gap-y-4">
        {items.map(([label, value]) => (
          <div key={label} className="text-center min-w-[64px]">
            <div className="font-mono text-xl font-bold text-paper tabular-nums">
              {value !== undefined && value !== null ? fmt(value) : "—"}
            </div>
            <div className="text-[10px] tracking-widest uppercase text-paper/70">{label}</div>
          </div>
        ))}
      </div>
    </div>
  );
}
