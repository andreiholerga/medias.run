import { Suspense, lazy, startTransition, useEffect, useState } from "react";
import { BarChart3, Database, FileText, Flag, Heart, Images, LogOut, Sparkles } from "lucide-react";
import api from "../services/api.js";
import AdminLogin from "../features/admin/AdminLogin.jsx";
import useAnalyticsCache from "../features/analytics/useAnalyticsCache.js";
import usePageMeta from "../utils/usePageMeta.js";

const ArticlesManager = lazy(() => import("../features/admin/ArticlesManager.jsx"));
const RacesManager = lazy(() => import("../features/admin/RacesManager.jsx"));
const GalleryManager = lazy(() => import("../features/admin/GalleryManager.jsx"));
const WatermarkTool = lazy(() => import("../features/admin/WatermarkTool.jsx"));
const BurseManager = lazy(() => import("../features/admin/BurseManager.jsx"));
const AnalyticsDashboard = lazy(() => import("../features/analytics/AnalyticsDashboard.jsx"));

function AdminStatsPanel() {
  const { data, loading, refreshing, error, meta, refresh, fullRefresh } = useAnalyticsCache();

  if (error && !data) {
    return (
      <div className="space-y-4">
        <p className="bg-trail/15 border border-trail p-4 text-sm text-paper">{error}</p>
        <button
          type="button"
          onClick={fullRefresh}
          className="px-4 py-2 bg-trail text-paper font-display font-bold uppercase text-xs"
        >
          Încearcă din nou
        </button>
      </div>
    );
  }
  if (loading || !data) {
    return <p className="text-sm font-mono text-paper/60">Se încarcă statisticile…</p>;
  }
  return (
    <>
      {error && <p className="bg-trail/15 border border-trail p-3 text-xs text-paper mb-4">{error}</p>}
      <AnalyticsDashboard
        data={data}
        meta={meta}
        refreshing={refreshing}
        onRefresh={refresh}
        onFullRefresh={fullRefresh}
      />
    </>
  );
}

const TABS = [
  { id: "articles", label: "Articole", icon: FileText },
  { id: "races", label: "Concursuri", icon: Flag },
  { id: "gallery", label: "Galerie", icon: Images },
  { id: "watermark", label: "Watermark", icon: Sparkles },
  { id: "burse", label: "Burse", icon: Heart },
  { id: "stats", label: "Statistici", icon: BarChart3 },
];

export default function AdminPage() {
  usePageMeta({ title: "Admin | Binderbubi Run & Hike", noindex: true });

  const [auth, setAuth] = useState({ loading: true, authenticated: false, configured: true, storage: "d1" });
  const initialTab =
    typeof window !== "undefined" && new URLSearchParams(window.location.search).get("tab") === "stats"
      ? "stats"
      : "articles";
  const [tab, setTab] = useState(initialTab);
  const [offline, setOffline] = useState(false);

  useEffect(() => {
    let cancelled = false;
    api
      .get("/api/auth/me")
      .then((res) => {
        if (!cancelled) {
          setAuth({
            loading: false,
            authenticated: Boolean(res?.authenticated),
            configured: res?.configured !== false,
            storage: res?.storage || "d1",
          });
        }
      })
      .catch(() => {
        if (!cancelled) {
          setOffline(true);
          setAuth({ loading: false, authenticated: false, configured: true, storage: "d1" });
        }
      });
    return () => {
      cancelled = true;
    };
  }, []);

  async function handleLogout() {
    try {
      await api.post("/api/auth/logout", {});
    } catch {}
    startTransition(() => {
      setAuth((prev) => ({ ...prev, authenticated: false }));
    });
  }

  if (auth.loading) {
    return (
      <div className="min-h-[80vh] flex items-center justify-center">
        <p className="font-mono text-xs uppercase tracking-[0.2em] text-mist">Se verifică sesiunea…</p>
      </div>
    );
  }

  if (offline) {
    return (
      <div className="max-w-xl mx-auto px-6 py-24 min-h-[70vh] text-center">
        <h1 className="font-display text-3xl font-black uppercase mb-3">API-ul Cloudflare nu răspunde</h1>
        <p className="text-sm text-ink/70 leading-relaxed">
          Panoul de administrare necesită backend-ul Cloudflare Worker. Pe producție funcționează
          automat; local pornește-l cu <code className="bg-ink/10 px-1.5 py-0.5">npx wrangler dev</code>.
        </p>
      </div>
    );
  }

  if (!auth.authenticated) {
    return (
      <AdminLogin
        configured={auth.configured}
        onSuccess={(res) => {
          startTransition(() => {
            setAuth({
              loading: false,
              authenticated: true,
              configured: true,
              storage: res?.storage || auth.storage,
            });
          });
        }}
      />
    );
  }

  return (
    <div className="min-h-screen bg-paper overflow-x-hidden">
      <div className="bg-ink text-paper border-b border-paper/10">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-4 sm:py-5 flex flex-wrap items-center justify-between gap-3 sm:gap-4">
          <div>
            <p className="font-mono text-[11px] uppercase tracking-[0.22em] text-trail-light">
              Panou de administrare
            </p>
            <h1 className="font-display text-2xl md:text-3xl font-black uppercase">
              Binderbubi Run &amp; Hike
            </h1>
          </div>

          <div className="flex flex-wrap items-center gap-2 sm:gap-3">
            <span className="inline-flex items-center gap-1.5 bg-paper/10 border border-paper/15 px-2.5 sm:px-3 py-1.5 font-mono text-[10px] sm:text-[11px] uppercase text-paper/80">
              <Database className="w-3.5 h-3.5 text-trail-light shrink-0" />
              Stocare: {auth.storage === "r2" ? "Cloudflare R2" : "D1 Fallback"}
            </span>
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 bg-paper/10 hover:bg-trail px-3.5 sm:px-4 py-1.5 sm:py-2 text-xs font-display font-bold uppercase tracking-wide transition-colors"
            >
              <LogOut className="w-3.5 h-3.5" />
              Deconectare
            </button>
          </div>
        </div>

        <div className="max-w-6xl mx-auto px-4 sm:px-6 flex gap-1 overflow-x-auto">
          {TABS.map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              type="button"
              onClick={() => startTransition(() => setTab(id))}
              className={`inline-flex items-center gap-2 px-4 sm:px-5 py-3 text-xs font-display font-bold uppercase tracking-wider border-b-2 transition-colors whitespace-nowrap shrink-0 ${
                tab === id
                  ? "border-trail-light text-paper bg-paper/5"
                  : "border-transparent text-paper/55 hover:text-paper"
              }`}
            >
              <Icon className="w-4 h-4" />
              {label}
            </button>
          ))}
        </div>
      </div>

      <Suspense
        fallback={
          <div className="max-w-6xl mx-auto px-4 sm:px-6 py-16 text-center">
            <p className="font-mono text-xs uppercase tracking-[0.2em] text-mist">Se încarcă…</p>
          </div>
        }
      >
        {tab === "stats" ? (
          <div className="bg-ink text-paper min-h-[70vh]">
            <div className="max-w-6xl mx-auto px-4 sm:px-6 py-6 sm:py-10">
              <AdminStatsPanel />
            </div>
          </div>
        ) : (
          <div className="max-w-6xl mx-auto px-4 sm:px-6 py-6 sm:py-10">
            {tab === "articles" && <ArticlesManager />}
            {tab === "races" && <RacesManager />}
            {tab === "gallery" && <GalleryManager />}
            {tab === "watermark" && <WatermarkTool />}
            {tab === "burse" && <BurseManager />}
          </div>
        )}
      </Suspense>
    </div>
  );
}
