import { useCallback, useEffect, useState } from "react";
import api from "../../services/api.js";
import { addDays, START } from "../../utils/stats.js";
import { addUtcHours } from "../../utils/analyticsMath.js";

const CACHE_KEY = "brh_analytics_cache:v2";

function readCache() {
  try {
    const raw = localStorage.getItem(CACHE_KEY);
    if (!raw) return null;
    const c = JSON.parse(raw);
    if (!c || c.version !== 2) return null;
    return c;
  } catch {
    return null;
  }
}

function writeCache(cache) {
  try {
    localStorage.setItem(CACHE_KEY, JSON.stringify(cache));
  } catch {
    // If localStorage quota is tight, drop hourly cache and keep daily cache
    try {
      const trimmed = { ...cache, hourlyPages: {}, hourlyEvents: {}, cachedThroughHour: "" };
      localStorage.setItem(CACHE_KEY, JSON.stringify(trimmed));
    } catch {}
  }
}

function clearCache() {
  try {
    localStorage.removeItem(CACHE_KEY);
  } catch {}
}

function countCacheEntries(c) {
  if (!c) return 0;
  let total = Object.keys(c.dailyViews || {}).length;
  for (const m of Object.values(c.dailyPages || {})) total += Object.keys(m).length;
  for (const m of Object.values(c.hourlyPages || {})) total += Object.keys(m).length;
  for (const m of Object.values(c.dailyEvents || {})) total += Object.keys(m).length;
  for (const m of Object.values(c.hourlyEvents || {})) total += Object.keys(m).length;
  for (const m of Object.values(c.dailyReferrers || {})) total += Object.keys(m).length;
  return total;
}

function mergePayload(cached, res) {
  const next = {
    version: 2,
    serverStart: res.start,
    cachedThroughDay: addDays(res.today, -1),
    cachedThroughHour: addUtcHours(res.currentHour, -1),
    dailyViews: { ...(cached?.dailyViews || {}) },
    dailyPages: { ...(cached?.dailyPages || {}) },
    hourlyPages: { ...(cached?.hourlyPages || {}) },
    dailyEvents: { ...(cached?.dailyEvents || {}) },
    hourlyEvents: { ...(cached?.hourlyEvents || {}) },
    dailyReferrers: { ...(cached?.dailyReferrers || {}) },
  };

  // Prune hourly entries older than server's 30-day retention cutoff
  for (const h of Object.keys(next.hourlyPages)) {
    if (h < res.hourlyCutoff) delete next.hourlyPages[h];
  }
  for (const h of Object.keys(next.hourlyEvents)) {
    if (h < res.hourlyCutoff) delete next.hourlyEvents[h];
  }

  // Merge closed historical daily rows (< today) into cache
  for (const r of res.dailyViews || []) {
    if (r.day < res.today) next.dailyViews[r.day] = r.views;
  }
  for (const r of res.dailyPages || []) {
    if (r.day < res.today) {
      if (!next.dailyPages[r.day]) next.dailyPages[r.day] = {};
      next.dailyPages[r.day] = { ...next.dailyPages[r.day], [r.path]: r.views };
    }
  }
  for (const r of res.dailyEvents || []) {
    if (r.day < res.today) {
      const k = `${r.event}|${r.path}`;
      if (!next.dailyEvents[r.day]) next.dailyEvents[r.day] = {};
      next.dailyEvents[r.day] = { ...next.dailyEvents[r.day], [k]: r.clicks };
    }
  }
  for (const r of res.dailyReferrers || []) {
    if (r.day < res.today) {
      if (!next.dailyReferrers[r.day]) next.dailyReferrers[r.day] = {};
      next.dailyReferrers[r.day] = { ...next.dailyReferrers[r.day], [r.host]: r.visits };
    }
  }

  // Merge closed historical hourly rows (< currentHour) into cache
  for (const r of res.hourlyPages || []) {
    if (r.hour < res.currentHour && r.hour >= res.hourlyCutoff) {
      if (!next.hourlyPages[r.hour]) next.hourlyPages[r.hour] = {};
      next.hourlyPages[r.hour] = { ...next.hourlyPages[r.hour], [r.path]: r.views };
    }
  }
  for (const r of res.hourlyEvents || []) {
    if (r.hour < res.currentHour && r.hour >= res.hourlyCutoff) {
      const k = `${r.event}|${r.path}`;
      if (!next.hourlyEvents[r.hour]) next.hourlyEvents[r.hour] = {};
      next.hourlyEvents[r.hour] = { ...next.hourlyEvents[r.hour], [k]: r.clicks };
    }
  }

  writeCache(next);

  // Build combined flat arrays (closed cached rows + live open today/currentHour rows)
  const dailyViews = Object.entries(next.dailyViews).map(([day, views]) => ({ day, views }));
  for (const r of res.dailyViews || []) {
    if (r.day >= res.today) dailyViews.push(r);
  }
  dailyViews.sort((a, b) => a.day.localeCompare(b.day));

  const dailyPages = [];
  for (const [day, map] of Object.entries(next.dailyPages)) {
    for (const [path, views] of Object.entries(map)) dailyPages.push({ day, path, views });
  }
  for (const r of res.dailyPages || []) {
    if (r.day >= res.today) dailyPages.push(r);
  }

  const hourlyPages = [];
  for (const [hour, map] of Object.entries(next.hourlyPages)) {
    for (const [path, views] of Object.entries(map)) hourlyPages.push({ hour, path, views });
  }
  for (const r of res.hourlyPages || []) {
    if (r.hour >= res.currentHour) hourlyPages.push(r);
  }

  const dailyEvents = [];
  for (const [day, map] of Object.entries(next.dailyEvents)) {
    for (const [k, clicks] of Object.entries(map)) {
      const sep = k.indexOf("|");
      dailyEvents.push({ day, event: k.slice(0, sep), path: k.slice(sep + 1), clicks });
    }
  }
  for (const r of res.dailyEvents || []) {
    if (r.day >= res.today) dailyEvents.push(r);
  }

  const hourlyEvents = [];
  for (const [hour, map] of Object.entries(next.hourlyEvents)) {
    for (const [k, clicks] of Object.entries(map)) {
      const sep = k.indexOf("|");
      hourlyEvents.push({ hour, event: k.slice(0, sep), path: k.slice(sep + 1), clicks });
    }
  }
  for (const r of res.hourlyEvents || []) {
    if (r.hour >= res.currentHour) hourlyEvents.push(r);
  }

  const dailyReferrers = [];
  for (const [day, map] of Object.entries(next.dailyReferrers)) {
    for (const [host, visits] of Object.entries(map)) dailyReferrers.push({ day, host, visits });
  }
  for (const r of res.dailyReferrers || []) {
    if (r.day >= res.today) dailyReferrers.push(r);
  }

  return {
    start: res.start || START,
    today: res.today,
    currentHour: res.currentHour,
    hourlyCutoff: res.hourlyCutoff,
    dailyViews,
    dailyPages,
    hourlyPages,
    dailyEvents,
    hourlyEvents,
    dailyReferrers,
    pageTotals: res.pageTotals || [],
    titles: res.titles || {},
  };
}

export default function useAnalyticsCache() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");
  const [meta, setMeta] = useState(null);

  const load = useCallback(async ({ full = false } = {}) => {
    setRefreshing(true);
    setError("");
    try {
      if (full) clearCache();
      const cached = full ? null : readCache();
      const params = new URLSearchParams();
      if (full) {
        params.set("full", "1");
      } else if (cached) {
        if (cached.cachedThroughDay) {
          params.set("dailyFrom", addDays(cached.cachedThroughDay, 1));
        }
        if (cached.cachedThroughHour) {
          params.set("hourlyFrom", addUtcHours(cached.cachedThroughHour, 1));
        }
      }

      const qs = params.toString();
      const res = await api.get(`/api/analytics${qs ? `?${qs}` : ""}`);

      if (cached && cached.serverStart !== res.start) {
        clearCache();
        return load({ full: true });
      }

      const merged = mergePayload(cached, res);
      setData(merged);
      setMeta({
        mode: full || !cached ? "full" : "incremental",
        cachedRows: countCacheEntries(cached),
        fetchedRows: res.rowsRead ?? 0,
        updatedAt: new Date(),
      });
    } catch (err) {
      setError(err?.message || "Nu am putut încărca statisticile.");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    load({ full: false });
  }, [load]);

  const refresh = useCallback(() => load({ full: false }), [load]);
  const fullRefresh = useCallback(() => load({ full: true }), [load]);

  return { data, loading, refreshing, error, meta, refresh, fullRefresh };
}
