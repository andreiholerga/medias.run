import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowLeft, ArrowRight, Calendar, Download, FileText, MapPin } from "lucide-react";
import api from "../services/api.js";
import CountdownTimer from "../components/shared/CountdownTimer.jsx";
import MarkdownContent from "../components/shared/MarkdownContent.jsx";
import RouteCard from "../features/routes/RouteCard.jsx";
import TopoDivider from "../components/ui/TopoDivider.jsx";
import { formatDateRo } from "../utils/formatDate.js";
import usePageMeta from "../utils/usePageMeta.js";

function readBootstrappedRace(slug) {
  try {
    const boot = window.__INITIAL_DATA__;
    if (boot?.type === "race" && boot.slug === slug && boot.item) {
      return boot.item;
    }
  } catch {}
  return null;
}

export default function RaceDetailPage() {
  const { slug } = useParams();
  const initial = readBootstrappedRace(slug);
  const [race, setRace] = useState(initial);
  const [loading, setLoading] = useState(!initial);
  const [notFound, setNotFound] = useState(false);

  usePageMeta({
    title: race ? `${race.title} | Binderbubi Run & Hike` : "Concurs | Binderbubi Run & Hike",
    description: race?.summary || undefined,
    noindex: notFound,
  });

  useEffect(() => {
    const boot = readBootstrappedRace(slug);
    if (boot) {
      setRace(boot);
      setLoading(false);
      setNotFound(false);
      try {
        delete window.__INITIAL_DATA__;
      } catch {}
      return;
    }

    let cancelled = false;
    setLoading(true);
    setNotFound(false);

    api
      .get(`/api/races/${encodeURIComponent(slug)}`)
      .then((res) => {
        if (!cancelled) setRace(res?.item || null);
      })
      .catch(() => {
        if (!cancelled) setNotFound(true);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [slug]);

  if (loading) {
    return (
      <div className="max-w-5xl mx-auto px-6 py-24 min-h-[100dvh] text-center">
        <p className="font-mono text-xs tracking-[0.2em] uppercase text-mist">
          Se încarcă detaliile concursului…
        </p>
      </div>
    );
  }

  if (notFound || !race) {
    return (
      <div className="max-w-xl mx-auto px-6 py-28 text-center">
        <h1 className="font-display text-4xl font-black uppercase mb-3">Concurs negăsit</h1>
        <p className="text-ink/70 mb-8">Acest concurs nu există sau nu a fost publicat încă.</p>
        <Link
          to="/"
          className="inline-flex items-center gap-2 bg-trail text-paper font-display font-bold uppercase tracking-wide px-7 py-3.5 hover:bg-ink transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          Înapoi acasă
        </Link>
      </div>
    );
  }

  const accent = race.accent_color || "#C7361F";
  const hasCountdown = race.event_date && !Number.isNaN(new Date(race.event_date).getTime());

  const mappedRoutes = (race.routes || []).map((r) => ({
    id: r.id,
    name: r.name,
    tag: [r.distance_km ? `${r.distance_km} KM` : null, (r.surface || "trail").toUpperCase()]
      .filter(Boolean)
      .join(" • "),
    km: r.distance_km,
    elevation: r.elevation_m,
    surface: r.surface,
    description: r.description,
    gpx: r.gpx_url,
  }));

  return (
    <div>
      {/* HERO */}
      <section className="relative bg-ink text-paper overflow-hidden">
        {race.cover_url && (
          <img
            src={race.cover_url}
            alt={race.title}
            fetchPriority="high"
            className="absolute inset-0 w-full h-full object-cover opacity-35"
          />
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-ink via-ink/70 to-ink/30" />

        <div className="relative z-10 max-w-5xl mx-auto px-6 py-16 md:py-24">
          <Link
            to="/#evenimenteBRH"
            className="inline-flex items-center gap-1.5 font-mono text-xs uppercase tracking-widest text-paper/70 hover:text-paper mb-6"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Evenimente
          </Link>

          <div>
            <span
              className="inline-block text-paper text-xs font-display font-bold tracking-[0.25em] uppercase px-3 py-1.5 mb-4"
              style={{ backgroundColor: accent }}
            >
              {race.eyebrow || "Mediaș"}
            </span>
          </div>

          <h1 className="font-display text-4xl sm:text-6xl md:text-7xl font-black uppercase leading-[0.95] mb-5">
            {race.title}
          </h1>

          {race.summary && (
            <p className="text-paper/80 text-base md:text-lg max-w-2xl leading-relaxed mb-8">
              {race.summary}
            </p>
          )}

          <div className="flex flex-wrap items-center gap-4 text-sm text-paper/85 mb-8">
            <span className="inline-flex items-center gap-2 bg-paper/10 border border-paper/15 px-3.5 py-2 font-mono text-xs">
              <Calendar className="w-4 h-4" style={{ color: accent }} />
              {race.date_label || formatDateRo(race.event_date, { withTime: true })}
            </span>
            {race.location && (
              race.location_url ? (
                <a
                  href={race.location_url}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-2 bg-paper/10 border border-paper/15 px-3.5 py-2 font-mono text-xs hover:bg-paper/20 transition-colors"
                >
                  <MapPin className="w-4 h-4" style={{ color: accent }} />
                  {race.location}
                </a>
              ) : (
                <span className="inline-flex items-center gap-2 bg-paper/10 border border-paper/15 px-3.5 py-2 font-mono text-xs">
                  <MapPin className="w-4 h-4" style={{ color: accent }} />
                  {race.location}
                </span>
              )
            )}
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {race.register_url && (
              <a
                href={race.register_url}
                target="_blank"
                rel="noreferrer"
                style={{ backgroundColor: accent }}
                className="inline-flex items-center gap-2 text-paper font-display font-bold uppercase tracking-wide text-base px-8 py-4 hover:opacity-90 transition-opacity"
              >
                Înscrie-te acum
                <ArrowRight className="w-4 h-4" />
              </a>
            )}
            {race.rules_pdf_url && (
              <a
                href={race.rules_pdf_url}
                download
                className="inline-flex items-center gap-2 bg-paper/10 border border-paper/25 text-paper font-display font-bold uppercase tracking-wide text-sm px-6 py-4 hover:bg-paper hover:text-ink transition-colors"
              >
                <Download className="w-4 h-4" />
                Regulament PDF
              </a>
            )}
          </div>
        </div>
      </section>
      <TopoDivider tone="paper" className="bg-ink" />

      {/* COUNTDOWN */}
      {hasCountdown && (
        <section className="max-w-3xl mx-auto px-6 py-10 text-center">
          <p className="uppercase tracking-widest text-xs font-mono text-mist mb-3">Au mai rămas</p>
          <CountdownTimer targetDate={race.event_date} accent="text-trail" />
        </section>
      )}

      {/* DESCRIPTION */}
      {race.description && (
        <section className="max-w-4xl mx-auto px-6 py-10">
          <h2 className="font-display text-3xl font-black uppercase mb-5">
            Despre eveniment<span className="text-trail">.</span>
          </h2>
          <div className="bg-white border border-ink/10 p-6 md:p-10 overflow-hidden">
            <MarkdownContent content={race.description} />
          </div>
        </section>
      )}

      {/* ROUTES GPX */}
      {mappedRoutes.length > 0 && (
        <section className="max-w-6xl mx-auto px-6 py-12">
          <h2 className="font-display text-3xl font-black uppercase mb-6">
            Trasee &amp; Hărți GPX<span className="text-trail">.</span>
          </h2>
          <div
            className={`grid gap-6 ${
              mappedRoutes.length === 1 ? "max-w-2xl" : "sm:grid-cols-2 lg:grid-cols-2"
            }`}
          >
            {mappedRoutes.map((route) => (
              <RouteCard key={route.id} route={route} accentHex={accent} />
            ))}
          </div>
        </section>
      )}

      {/* RULES */}
      {race.rules && (
        <section className="max-w-4xl mx-auto px-6 py-10 pb-18">
          <div className="flex items-center justify-between gap-4 mb-5">
            <h2 className="font-display text-3xl font-black uppercase">
              Regulament<span className="text-trail">.</span>
            </h2>
            {race.rules_pdf_url && (
              <a
                href={race.rules_pdf_url}
                download
                className="inline-flex items-center gap-1.5 text-xs font-display font-bold uppercase tracking-wide text-trail hover:underline"
              >
                <FileText className="w-4 h-4" />
                Descarcă PDF
              </a>
            )}
          </div>
          <div className="bg-white border border-ink/10 p-6 md:p-10 overflow-hidden">
            <MarkdownContent content={race.rules} />
          </div>
        </section>
      )}
    </div>
  );
}
