import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, Calendar, Camera, Flag, Images, Search, Users, X } from "lucide-react";
import api from "../services/api.js";
import { formatShortDateRo } from "../utils/formatDate.js";
import usePageMeta from "../utils/usePageMeta.js";

function AlbumCard({ album }) {
  return (
    <Link
      to={`/galerie/${album.slug}`}
      className="group flex flex-col bg-white border border-ink/10 hover:border-trail hover:shadow-lg hover:-translate-y-0.5 transition-all overflow-hidden"
    >
      <div className="relative aspect-[16/10] bg-ink/5 overflow-hidden">
        {album.cover_url ? (
          <img
            src={album.cover_url}
            alt={album.title}
            width={640}
            height={400}
            loading="lazy"
            decoding="async"
            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
          />
        ) : (
          <div className="w-full h-full bg-ink flex items-center justify-center p-6">
            <Camera className="w-10 h-10 text-paper/40" />
          </div>
        )}
        <span className="absolute bottom-3 right-3 inline-flex items-center gap-1.5 bg-ink/85 text-paper font-mono text-[11px] font-bold px-2.5 py-1">
          <Images className="w-3.5 h-3.5 text-trail-light" />
          {album.photo_count || 0} {album.photo_count === 1 ? "poză" : "poze"}
        </span>
      </div>

      <div className="p-5 flex flex-col flex-1">
        {album.event_date && (
          <p className="inline-flex items-center gap-1.5 font-mono text-xs text-mist mb-2">
            <Calendar className="w-3.5 h-3.5 text-trail/80" />
            {formatShortDateRo(album.event_date)}
          </p>
        )}
        <h3 className="font-display font-bold text-2xl leading-tight text-ink group-hover:text-trail transition-colors mb-2 break-words">
          {album.title}
        </h3>
        {album.description && (
          <p className="text-sm text-ink/70 leading-relaxed line-clamp-2 mb-4">
            {album.description}
          </p>
        )}
        <span className="mt-auto inline-flex items-center gap-1.5 font-display font-bold uppercase text-xs tracking-wide text-trail">
          Deschide albumul
          <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-1" />
        </span>
      </div>
    </Link>
  );
}

function AlbumSection({ eyebrow, title, subtitle, icon: Icon, albums, emptyText }) {
  return (
    <section className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3 border-b border-ink/10 pb-4">
        <div>
          <span className="inline-flex items-center gap-1.5 font-mono text-xs tracking-[0.2em] uppercase text-trail mb-1.5">
            <Icon className="w-3.5 h-3.5" />
            {eyebrow}
          </span>
          <h2 className="font-display text-3xl md:text-4xl font-black uppercase leading-none text-ink">
            {title}
          </h2>
          {subtitle && <p className="text-sm text-ink/65 mt-1.5">{subtitle}</p>}
        </div>
        <span className="font-mono text-xs text-mist">
          {albums.length} {albums.length === 1 ? "album" : "albume"}
        </span>
      </div>

      {albums.length > 0 ? (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {albums.map((album) => (
            <AlbumCard key={album.id || album.slug} album={album} />
          ))}
        </div>
      ) : (
        <div className="bg-white border border-ink/10 p-8 text-center">
          <p className="text-sm text-ink/60">{emptyText}</p>
        </div>
      )}
    </section>
  );
}

export default function GalleryPage() {
  usePageMeta({
    title: "Galerie Foto Albume Alergare & Evenimente Mediaș | medias.run",
    description:
      "Albume foto din alergările de grup, concursurile și evenimentele organizate de Asociația Binderbubi Run & Hike în Mediaș. Răsfoiește și descarcă pozele la calitate HD.",
  });

  const [albums, setAlbums] = useState([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState("");
  const [sectionFilter, setSectionFilter] = useState("all");

  useEffect(() => {
    let cancelled = false;
    api
      .get("/api/gallery/albums")
      .then((res) => {
        if (!cancelled) setAlbums(res?.items || []);
      })
      .catch(() => {
        if (!cancelled) setAlbums([]);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return albums;
    return albums.filter(
      (a) =>
        (a.title || "").toLowerCase().includes(q) ||
        (a.description || "").toLowerCase().includes(q) ||
        (a.event_date || "").toLowerCase().includes(q),
    );
  }, [albums, query]);

  const eventAlbums = useMemo(
    () => filtered.filter((a) => a.category !== "weekly"),
    [filtered],
  );
  const weeklyAlbums = useMemo(
    () => filtered.filter((a) => a.category === "weekly"),
    [filtered],
  );

  const showEvents = sectionFilter === "all" || sectionFilter === "events";
  const showWeekly = sectionFilter === "all" || sectionFilter === "weekly";

  return (
    <div className="max-w-6xl mx-auto px-6 md:px-8 py-14 md:py-20">
      <div className="mb-10">
        <span className="inline-block font-mono text-xs tracking-[0.2em] uppercase text-trail mb-2">
          Momente de pe traseu
        </span>
        <h1 className="font-display text-4xl md:text-6xl font-black uppercase leading-none mb-3">
          Galerie <span className="text-trail">Foto</span>
        </h1>
        <p className="text-ink/70 max-w-2xl leading-relaxed">
          Albume foto din competițiile și evenimentele organizate în Mediaș, precum și din alergările
          noastre săptămânale de grup. Răsfoiește și descarcă pozele individual sau în arhivă ZIP.
        </p>
      </div>

      {/* Section tabs + Search */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-12">
        <div className="flex flex-wrap gap-2" role="group" aria-label="Secțiuni galerie">
          {[
            { id: "all", label: `Toate (${filtered.length})` },
            { id: "events", label: `Evenimente (${eventAlbums.length})` },
            { id: "weekly", label: `Alergări săptămânale (${weeklyAlbums.length})` },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setSectionFilter(tab.id)}
              className={`px-4 py-2 font-display font-bold uppercase tracking-wide text-xs border transition-colors ${
                sectionFilter === tab.id
                  ? "bg-trail text-paper border-trail"
                  : "bg-white text-ink/75 border-ink/15 hover:border-trail"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {albums.length > 3 && (
          <div className="relative w-full md:max-w-xs">
            <Search className="w-4 h-4 text-ink/40 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Caută album..."
              aria-label="Caută album foto"
              className="w-full bg-white border border-ink/15 pl-10 pr-9 py-2 text-sm text-ink placeholder:text-ink/40 focus:border-trail outline-none"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery("")}
                aria-label="Șterge căutarea"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-ink/40 hover:text-trail"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>
        )}
      </div>

      {loading ? (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1, 2, 3].map((n) => (
            <div key={n} className="bg-white border border-ink/10 p-4 animate-pulse">
              <div className="aspect-[16/10] bg-ink/10 mb-4" />
              <div className="h-3 w-24 bg-ink/10 mb-2" />
              <div className="h-6 w-3/4 bg-ink/10" />
            </div>
          ))}
        </div>
      ) : albums.length === 0 ? (
        <div className="bg-white border border-ink/10 p-10 text-center max-w-xl mx-auto">
          <Camera className="w-9 h-9 text-trail/60 mx-auto mb-3" />
          <p className="font-display text-2xl font-bold uppercase mb-2">În curând albume foto noi</p>
          <p className="text-sm text-ink/65">
            Pregătim primele albume cu poze din alergările și evenimentele comunității Binderbubi.
          </p>
        </div>
      ) : (
        <div className="space-y-16">
          {showEvents && (
            <AlbumSection
              eyebrow="Competiții & Caritabile"
              title="Albume de evenimente"
              subtitle="Fotografii de la concursurile, crosurile și evenimentele speciale din Mediaș."
              icon={Flag}
              albums={eventAlbums}
              emptyText={
                query
                  ? "Niciun album de evenimente nu corespunde căutării."
                  : "În curând vom adăuga albume de la evenimente."
              }
            />
          )}

          {showWeekly && (
            <AlbumSection
              eyebrow="Marți & Joi · Comunitate"
              title="Albume de alergări săptămânale"
              subtitle="Surprinderi din alergările de grup Binderbubi Backyard Running pe poteci și prin oraș."
              icon={Users}
              albums={weeklyAlbums}
              emptyText={
                query
                  ? "Niciun album de alergări săptămânale nu corespunde căutării."
                  : "În curând vom adăuga albume din alergările săptămânale."
              }
            />
          )}
        </div>
      )}
    </div>
  );
}
