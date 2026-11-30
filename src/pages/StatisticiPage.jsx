import { useCallback, useEffect, useState } from "react";
import AnalyticsDashboard, { fDayLong } from "../features/analytics/AnalyticsDashboard.jsx";
import { addDays, START } from "../utils/stats.js";
import usePageMeta from "../utils/usePageMeta.js";

const PW_KEY = "stats-pw";
const CACHE_KEY = `stats-cache:v1:${START}`;

const readCache = () => {
  try {
    const c = JSON.parse(localStorage.getItem(CACHE_KEY));
    return c && c.through && c.days ? c : null;
  } catch {
    return null;
  }
};
const writeCache = (c) => {
  try {
    localStorage.setItem(CACHE_KEY, JSON.stringify(c));
  } catch {}
};
const clearCache = () => {
  try {
    localStorage.removeItem(CACHE_KEY);
  } catch {}
};
const readPw = () => {
  try {
    return sessionStorage.getItem(PW_KEY) || "";
  } catch {
    return "";
  }
};

export default function StatisticiPage() {
  usePageMeta({ title: "Statistici vizite | medias.run", noindex: true });

  const [password, setPassword] = useState(readPw);
  const [input, setInput] = useState("");
  const [data, setData] = useState(null);
  const [error, setError] = useState(false);
  const [wrong, setWrong] = useState(false);
  const [info, setInfo] = useState(null);
  const [startMismatch, setStartMismatch] = useState(null);

  const logout = useCallback(() => {
    try {
      sessionStorage.removeItem(PW_KEY);
    } catch {}
    clearCache();
    setPassword("");
    setData(null);
    setInfo(null);
  }, []);

  const load = useCallback(() => {
    if (!password) return;
    const cached = readCache();
    const from = cached ? addDays(cached.through, 1) : START;
    fetch(`/api/history?from=${from}`, { headers: { Authorization: `Bearer ${password}` } })
      .then((r) => {
        if (r.status === 401) throw new Error("auth");
        return r.ok ? r.json() : Promise.reject(new Error("api"));
      })
      .then((d) => {
        if (cached && cached.serverStart !== d.start) {
          clearCache();
          return load();
        }
        const mismatch = d.start !== START;
        setStartMismatch(mismatch ? d.start : null);
        const days = { ...(cached ? cached.days : {}) };
        for (const r of d.rows) if (r.day < d.today) days[r.day] = r.views;
        const through = addDays(d.today, -1);
        if (!mismatch && through >= START) writeCache({ through, days, serverStart: d.start });
        const rows = Object.entries(days).map(([day, views]) => ({ day, views }));
        const todayRow = d.rows.find((r) => r.day === d.today);
        if (todayRow) rows.push(todayRow);
        setData({ start: d.start, today: d.today, rows });
        setInfo({ cached: cached ? Object.keys(cached.days).length : 0, fetched: d.rows.length });
        setError(false);
        setWrong(false);
      })
      .catch((e) => {
        if (e.message === "auth") {
          logout();
          setWrong(true);
        } else {
          setError(true);
        }
      });
  }, [password, logout]);

  const reloadAll = useCallback(() => {
    clearCache();
    load();
  }, [load]);

  useEffect(() => {
    load();
    if (!password) return;
    const id = setInterval(() => {
      if (!document.hidden) load();
    }, 60000);
    const onVisible = () => {
      if (!document.hidden) load();
    };
    document.addEventListener("visibilitychange", onVisible);
    return () => {
      clearInterval(id);
      document.removeEventListener("visibilitychange", onVisible);
    };
  }, [load, password]);

  function submit(e) {
    e.preventDefault();
    if (!input) return;
    try {
      sessionStorage.setItem(PW_KEY, input);
    } catch {}
    setWrong(false);
    setPassword(input);
    setInput("");
  }

  if (!password) {
    return (
      <div className="bg-ink text-paper min-h-[70vh] flex items-center justify-center px-5 py-16">
        <form onSubmit={submit} className="w-full max-w-sm bg-ink-light border border-paper/10 p-8">
          <h1 className="font-display text-3xl font-black uppercase mb-6">
            Statistici <span className="text-trail-light">vizite</span>
          </h1>
          <label htmlFor="pw" className="block text-xs font-display font-bold tracking-[0.2em] uppercase text-paper/50 mb-2">
            Parolă
          </label>
          <input
            id="pw"
            type="password"
            autoFocus
            autoComplete="current-password"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            className="w-full bg-ink border border-paper/20 px-4 py-3 text-paper focus:border-trail-light outline-none mb-4"
          />
          {wrong && <p className="text-sm text-trail-light mb-4">Parolă greșită.</p>}
          <button
            type="submit"
            className="w-full bg-trail text-paper font-display font-bold uppercase tracking-wide py-3 hover:bg-trail-light transition-colors"
          >
            Intră
          </button>
        </form>
      </div>
    );
  }

  return (
    <div className="bg-ink text-paper min-h-screen">
      <div className="max-w-6xl mx-auto px-5 md:px-8 py-12 md:py-16">
        <div className="flex flex-wrap items-end justify-between gap-4 mb-10">
          <div>
            <h1 className="font-display text-4xl md:text-6xl font-black uppercase leading-[1.05]">
              Statistici <span className="text-trail-light">vizite</span>
            </h1>
            <p className="text-paper/50 mt-2 text-sm">
              Din {fDayLong(START)} · se actualizează automat la 60 de secunde
            </p>
            {info && (
              <p className="text-paper/35 mt-1 text-xs font-mono">
                din cache: {info.cached} zile · citite acum de pe server: {info.fetched}
              </p>
            )}
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={load}
              className="px-5 py-2.5 bg-paper/10 hover:bg-trail text-paper font-display font-bold uppercase tracking-wide text-sm transition-colors"
            >
              Reîmprospătează
            </button>
            <button
              type="button"
              onClick={reloadAll}
              title="Șterge cache-ul local și citește din nou toate zilele"
              className="px-5 py-2.5 bg-paper/10 hover:bg-paper/20 text-paper font-display font-bold uppercase tracking-wide text-sm transition-colors"
            >
              Reîncarcă tot
            </button>
            <button
              type="button"
              onClick={logout}
              className="px-5 py-2.5 bg-paper/10 hover:bg-paper/20 text-paper font-display font-bold uppercase tracking-wide text-sm transition-colors"
            >
              Ieșire
            </button>
          </div>
        </div>

        {startMismatch && (
          <p className="bg-gold/20 border border-gold p-4 text-sm mb-6">
            Data de start din Worker (<b>{startMismatch}</b>) nu este aceeași cu cea din pagină (<b>{START}</b>).
          </p>
        )}
        {error && (
          <p className="bg-trail/20 border border-trail p-4 text-sm mb-6">
            Nu am putut încărca datele. API-ul există doar pe Cloudflare sau local în <code>wrangler dev</code>.
          </p>
        )}
        {!data && !error && <p className="text-paper/50">Se încarcă…</p>}
        {data && <AnalyticsDashboard data={data} />}
      </div>
    </div>
  );
}
