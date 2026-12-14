import { useEffect, useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";
import {
  ArrowLeft,
  Calendar,
  Check,
  CheckSquare,
  Download,
  Eye,
  EyeOff,
  Images,
  Loader2,
  Lock,
  Package,
  X,
} from "lucide-react";
import api from "../services/api.js";
import PhotoCarousel from "../features/gallery/PhotoCarousel.jsx";
import { buildZipBlob } from "../utils/zipStore.js";
import { formatDateRo } from "../utils/formatDate.js";
import usePageMeta from "../utils/usePageMeta.js";

const PAGE_SIZE = 48;
const MAX_ZIP_PHOTOS = 50;

function readBootstrappedAlbum(slug) {
  try {
    const boot = window.__INITIAL_DATA__;
    if (boot?.type === "album" && boot.slug === slug && boot.item) {
      return boot.item;
    }
  } catch {}
  return null;
}

function triggerBlobDownload(blob, filename) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 2000);
}

export default function AlbumDetailPage() {
  const { slug } = useParams();
  const initial = readBootstrappedAlbum(slug);
  const [album, setAlbum] = useState(initial);
  const [locked, setLocked] = useState(Boolean(initial?.locked));
  const [loading, setLoading] = useState(!initial);
  const [notFound, setNotFound] = useState(false);

  const [codeInput, setCodeInput] = useState("");
  const [showCode, setShowCode] = useState(false);
  const [unlocking, setUnlocking] = useState(false);
  const [unlockError, setUnlockError] = useState("");

  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);
  const [carouselIdx, setCarouselIdx] = useState(null);

  // Multi-select & bulk ZIP download state
  const [selectMode, setSelectMode] = useState(false);
  const [selectedIds, setSelectedIds] = useState([]);
  const [zipState, setZipState] = useState({ running: false, done: 0, total: 0, error: "" });

  usePageMeta({
    title: album ? `${album.title} | Galerie Foto Binderbubi Run & Hike` : "Album Foto | Binderbubi Run & Hike",
    description: album?.description || undefined,
    noindex: Boolean(album?.is_private) || notFound,
  });

  async function tryUnlock(code, silent = false) {
    if (!code) return false;
    setUnlocking(true);
    if (!silent) setUnlockError("");
    try {
      const res = await api.post(`/api/gallery/albums/${encodeURIComponent(slug)}/unlock`, { code });
      if (res?.item) {
        setAlbum(res.item);
        setLocked(false);
        setCodeInput("");
        try {
          sessionStorage.setItem(`brh_album_code:${slug}`, code);
        } catch {}
        return true;
      }
      return false;
    } catch (err) {
      if (!silent) setUnlockError(err?.message || "Parolă incorectă.");
      return false;
    } finally {
      setUnlocking(false);
    }
  }

  useEffect(() => {
    const boot = readBootstrappedAlbum(slug);
    if (boot) {
      setAlbum(boot);
      setLocked(Boolean(boot.locked));
      setLoading(false);
      setNotFound(false);
      try {
        delete window.__INITIAL_DATA__;
      } catch {}
      if (boot.locked) {
        try {
          const saved = sessionStorage.getItem(`brh_album_code:${slug}`);
          if (saved) tryUnlock(saved, true);
        } catch {}
      }
      return;
    }

    let cancelled = false;
    setLoading(true);
    setNotFound(false);
    setLocked(false);
    setUnlockError("");
    setSelectedIds([]);
    setSelectMode(false);
    setVisibleCount(PAGE_SIZE);

    api
      .get(`/api/gallery/albums/${encodeURIComponent(slug)}`)
      .then((res) => {
        if (cancelled) return;
        setAlbum(res?.item || null);
        const isLocked = Boolean(res?.locked);
        setLocked(isLocked);
        if (isLocked) {
          try {
            const saved = sessionStorage.getItem(`brh_album_code:${slug}`);
            if (saved) tryUnlock(saved, true);
          } catch {}
        }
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

  const photos = album?.photos || [];
  const selectedSet = useMemo(() => new Set(selectedIds), [selectedIds]);
  const visiblePhotos = useMemo(() => photos.slice(0, visibleCount), [photos, visibleCount]);

  function toggleSelect(photoId) {
    setZipState((prev) => ({ ...prev, error: "" }));
    setSelectedIds((prev) => {
      if (prev.includes(photoId)) return prev.filter((id) => id !== photoId);
      if (prev.length >= MAX_ZIP_PHOTOS) {
        setZipState((z) => ({
          ...z,
          error: `Poți selecta maxim ${MAX_ZIP_PHOTOS} de poze per arhivă ZIP.`,
        }));
        return prev;
      }
      return [...prev, photoId];
    });
  }

  function selectAllVisible() {
    const cap = photos.slice(0, MAX_ZIP_PHOTOS).map((p) => p.id);
    setSelectedIds(cap);
    setSelectMode(true);
  }

  async function downloadSinglePhoto(photo) {
    try {
      const res = await fetch(photo.original_url);
      if (!res.ok) throw new Error();
      const blob = await res.blob();
      triggerBlobDownload(blob, photo.filename || "medias-run-foto.jpg");
    } catch {
      // Fallback direct navigation download
      const a = document.createElement("a");
      a.href = `${photo.original_url}?download=1`;
      a.download = photo.filename || "medias-run-foto.jpg";
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
    }
  }

  async function handleBulkDownload() {
    const chosen = photos.filter((p) => selectedSet.has(p.id));
    if (!chosen.length) return;
    if (chosen.length === 1) {
      await downloadSinglePhoto(chosen[0]);
      return;
    }

    setZipState({ running: true, done: 0, total: chosen.length, error: "" });
    const entries = new Array(chosen.length);
    let cursor = 0;
    let failed = 0;

    async function fetchWorker() {
      while (cursor < chosen.length) {
        const i = cursor++;
        const photo = chosen[i];
        try {
          const res = await fetch(photo.original_url);
          if (!res.ok) throw new Error(`HTTP ${res.status}`);
          const buf = await res.arrayBuffer();
          entries[i] = { name: photo.filename || `foto_${i + 1}.jpg`, data: new Uint8Array(buf) };
        } catch {
          failed++;
        } finally {
          setZipState((prev) => ({ ...prev, done: prev.done + 1 }));
        }
      }
    }

    await Promise.all(Array.from({ length: Math.min(4, chosen.length) }, () => fetchWorker()));

    const validEntries = entries.filter(Boolean);
    if (!validEntries.length) {
      setZipState({
        running: false,
        done: 0,
        total: 0,
        error: "Nu am putut descărca pozele selectate. Încearcă din nou.",
      });
      return;
    }

    const zipBlob = buildZipBlob(validEntries);
    triggerBlobDownload(zipBlob, `${album.slug || "album"}-poze.zip`);
    setZipState({
      running: false,
      done: validEntries.length,
      total: chosen.length,
      error: failed ? `${failed} poze nu au putut fi incluse în arhivă.` : "",
    });
  }

  if (loading) {
    return (
      <div className="max-w-6xl mx-auto px-6 py-16 min-h-[100dvh] animate-pulse space-y-6">
        <div className="h-4 w-32 bg-ink/10" />
        <div className="h-12 w-2/3 bg-ink/10" />
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
          {Array.from({ length: 8 }).map((_, i) => (
            <div key={i} className="aspect-[4/3] bg-ink/10" />
          ))}
        </div>
      </div>
    );
  }

  if (notFound || !album) {
    return (
      <div className="max-w-xl mx-auto px-6 py-28 min-h-[70vh] text-center">
        <h1 className="font-display text-4xl font-black uppercase mb-3">Album negăsit</h1>
        <p className="text-ink/70 mb-8">Acest album nu există sau nu este publicat încă.</p>
        <Link
          to="/galerie"
          className="inline-flex items-center gap-2 bg-trail text-paper font-display font-bold uppercase tracking-wide px-7 py-3.5 hover:bg-ink transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          Înapoi la galerie
        </Link>
      </div>
    );
  }

  if (locked) {
    return (
      <div className="max-w-md mx-auto px-6 py-20 min-h-[75vh] flex flex-col justify-center">
        <div className="bg-white border border-ink/15 overflow-hidden shadow-lg">
          {album.cover_url && (
            <div className="aspect-[16/9] bg-ink/10 overflow-hidden">
              <img src={album.cover_url} alt={album.title} className="w-full h-full object-cover" />
            </div>
          )}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              tryUnlock(codeInput.trim(), false);
            }}
            className="p-6 sm:p-7 space-y-4"
          >
            <div className="inline-flex items-center gap-1.5 bg-gold/20 text-ink font-mono text-[11px] font-bold uppercase tracking-wider px-2.5 py-1">
              <Lock className="w-3.5 h-3.5 text-trail" />
              Album privat
            </div>
            <h1 className="font-display text-3xl font-black uppercase leading-tight text-ink">
              {album.title}
            </h1>
            <p className="text-sm text-ink/70">
              Acest album ({album.photo_count || 0} fotografii) este protejat cu parolă. Introdu
              parola primită pentru a vedea și descărca pozele.
            </p>
            <div>
              <label htmlFor="album-code" className="block font-mono text-[11px] uppercase tracking-wider text-ink/60 mb-1">
                Parolă album
              </label>
              <div className="relative">
                <input
                  id="album-code"
                  type={showCode ? "text" : "password"}
                  autoFocus
                  required
                  value={codeInput}
                  onChange={(e) => setCodeInput(e.target.value)}
                  className="w-full border border-ink/20 px-3.5 py-2.5 pr-10 text-sm text-ink focus:border-trail outline-none"
                />
                <button
                  type="button"
                  onClick={() => setShowCode((v) => !v)}
                  aria-label={showCode ? "Ascunde parola" : "Arată parola"}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-ink/45 hover:text-ink"
                >
                  {showCode ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>
            {unlockError && <p className="text-xs text-trail font-semibold">{unlockError}</p>}
            <button
              type="submit"
              disabled={unlocking}
              className="w-full inline-flex items-center justify-center gap-2 bg-trail hover:bg-ink disabled:opacity-60 text-paper font-display font-bold uppercase tracking-wide text-sm py-3 transition-colors"
            >
              {unlocking ? <Loader2 className="w-4 h-4 animate-spin" /> : <Lock className="w-4 h-4" />}
              {unlocking ? "Se verifică…" : "Deschide albumul"}
            </button>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 md:px-8 py-10 md:py-16 pb-28">
      <Link
        to="/galerie"
        className="inline-flex items-center gap-1.5 font-display font-bold uppercase text-xs tracking-wide text-trail hover:text-ink transition-colors mb-6"
      >
        <ArrowLeft className="w-4 h-4" />
        Toate albumele
      </Link>

      {/* Album Header */}
      <header className="flex flex-col md:flex-row md:items-end justify-between gap-5 pb-8 mb-8 border-b border-ink/10">
        <div>
          <div className="flex flex-wrap items-center gap-3 text-xs font-mono text-mist mb-3">
            <span className="bg-trail text-paper font-bold uppercase tracking-widest px-2.5 py-0.5 text-[10px]">
              {album.category === "weekly" ? "Alergări săptămânale" : "Evenimente"}
            </span>
            {album.is_private && (
              <span className="inline-flex items-center gap-1 bg-gold/25 text-ink font-bold uppercase tracking-wider px-2 py-0.5 text-[10px]">
                <Lock className="w-3 h-3 text-trail" />
                Album privat
              </span>
            )}
            {album.event_date && (
              <span className="inline-flex items-center gap-1">
                <Calendar className="w-3.5 h-3.5 text-trail" />
                {formatDateRo(album.event_date)}
              </span>
            )}
            <span className="inline-flex items-center gap-1">
              <Images className="w-3.5 h-3.5 text-trail" />
              {photos.length} {photos.length === 1 ? "fotografie" : "fotografii"}
            </span>
          </div>
          <h1 className="font-display text-3xl sm:text-5xl font-black uppercase leading-[0.98] text-ink">
            {album.title}
          </h1>
          {album.description && (
            <p className="text-ink/70 mt-3 max-w-2xl leading-relaxed">{album.description}</p>
          )}
        </div>

        {photos.length > 0 && (
          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => {
                if (selectMode) {
                  setSelectMode(false);
                  setSelectedIds([]);
                } else {
                  setSelectMode(true);
                }
              }}
              className={`inline-flex items-center gap-2 px-4 py-2.5 text-xs font-display font-bold uppercase tracking-wide border transition-colors ${
                selectMode
                  ? "bg-ink text-paper border-ink"
                  : "bg-white text-ink border-ink/20 hover:border-trail hover:text-trail"
              }`}
            >
              <CheckSquare className="w-4 h-4" />
              {selectMode ? "Ieși din selecție" : "Selectează mai multe"}
            </button>

            {selectMode && (
              <button
                type="button"
                onClick={selectAllVisible}
                className="px-3.5 py-2.5 text-xs font-mono bg-white border border-ink/15 hover:border-trail text-ink/80"
              >
                Selectează {Math.min(photos.length, MAX_ZIP_PHOTOS)}
              </button>
            )}
          </div>
        )}
      </header>

      {/* Photo Grid */}
      {photos.length === 0 ? (
        <div className="bg-white border border-ink/10 p-10 text-center">
          <p className="font-display text-xl font-bold uppercase mb-1">Album în curs de pregătire</p>
          <p className="text-sm text-ink/65">Fotografiile vor fi adăugate în curând.</p>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-2.5 sm:gap-4">
            {visiblePhotos.map((photo, idx) => {
              const isSelected = selectedSet.has(photo.id);
              return (
                <div
                  key={photo.id}
                  className={`group relative bg-ink overflow-hidden border transition-all ${
                    isSelected ? "border-trail ring-2 ring-trail/50" : "border-ink/15 hover:border-trail"
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => {
                      if (selectMode) toggleSelect(photo.id);
                      else setCarouselIdx(idx);
                    }}
                    className="flex items-center justify-center w-full aspect-[4/3] bg-ink overflow-hidden focus:outline-none"
                    aria-label={
                      selectMode ? `Selectează ${photo.filename}` : `Deschide ${photo.filename} în carusel`
                    }
                  >
                    <img
                      src={photo.webp_url}
                      alt={photo.filename}
                      width={photo.width || 800}
                      height={photo.height || 600}
                      loading="lazy"
                      decoding="async"
                      className="w-full h-full object-contain transition-transform duration-300 group-hover:scale-[1.03]"
                    />
                  </button>

                  {/* Select checkbox */}
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      toggleSelect(photo.id);
                    }}
                    aria-label={isSelected ? "Deselectează poza" : "Selectează poza"}
                    className={`absolute top-2 left-2 w-7 h-7 flex items-center justify-center border transition-all ${
                      isSelected
                        ? "bg-trail border-trail text-paper opacity-100"
                        : selectMode
                          ? "bg-ink/65 border-paper/80 text-transparent opacity-100"
                          : "bg-ink/55 border-paper/70 text-transparent opacity-0 group-hover:opacity-100 focus:opacity-100"
                    }`}
                  >
                    <Check className="w-4 h-4" />
                  </button>

                  {/* Quick single-photo HD download button */}
                  {!selectMode && (
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        downloadSinglePhoto(photo);
                      }}
                      title="Descarcă poza la calitate maximă"
                      aria-label={`Descarcă ${photo.filename}`}
                      className="absolute bottom-2 right-2 w-8 h-8 flex items-center justify-center bg-ink/75 hover:bg-trail text-paper opacity-90 sm:opacity-0 sm:group-hover:opacity-100 focus:opacity-100 transition-all"
                    >
                      <Download className="w-4 h-4" />
                    </button>
                  )}
                </div>
              );
            })}
          </div>

          {visibleCount < photos.length && (
            <div className="flex justify-center mt-10">
              <button
                type="button"
                onClick={() => setVisibleCount((n) => n + PAGE_SIZE)}
                className="inline-flex items-center gap-2 bg-ink hover:bg-trail text-paper font-display font-bold uppercase tracking-wide text-sm px-8 py-3.5 transition-colors"
              >
                Încarcă mai multe ({photos.length - visibleCount} rămase)
              </button>
            </div>
          )}
        </>
      )}

      {/* Floating Multi-Select & ZIP Download Bar */}
      {(selectedIds.length > 0 || zipState.running || zipState.error) && (
        <div className="fixed bottom-4 left-1/2 -translate-x-1/2 z-[1500] w-[calc(100%-1.5rem)] max-w-2xl bg-ink text-paper border border-paper/20 shadow-2xl px-4 py-3">
          {zipState.error && (
            <p className="text-xs text-trail-light font-mono mb-2">{zipState.error}</p>
          )}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2.5 text-xs sm:text-sm font-mono">
              <Package className="w-4 h-4 text-trail-light shrink-0" />
              {zipState.running ? (
                <span>
                  Se pregătește ZIP: <strong>{zipState.done}</strong> / {zipState.total}…
                </span>
              ) : (
                <span>
                  <strong>{selectedIds.length}</strong>{" "}
                  {selectedIds.length === 1 ? "poză selectată" : "poze selectate"}{" "}
                  <span className="text-paper/45">(max {MAX_ZIP_PHOTOS}/ZIP)</span>
                </span>
              )}
            </div>

            <div className="flex items-center gap-2 ml-auto">
              {!zipState.running && (
                <button
                  type="button"
                  onClick={() => {
                    setSelectedIds([]);
                    setZipState((z) => ({ ...z, error: "" }));
                  }}
                  className="inline-flex items-center gap-1 px-3 py-2 text-xs font-mono text-paper/70 hover:text-paper"
                >
                  <X className="w-3.5 h-3.5" />
                  Anulează
                </button>
              )}
              <button
                type="button"
                disabled={zipState.running || selectedIds.length === 0}
                onClick={handleBulkDownload}
                className="inline-flex items-center gap-2 bg-trail hover:bg-trail-light disabled:opacity-60 text-paper font-display font-bold uppercase tracking-wide text-xs px-4 py-2.5 transition-colors"
              >
                {zipState.running ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <Download className="w-4 h-4" />
                )}
                {zipState.running
                  ? "Se arhivează…"
                  : selectedIds.length === 1
                    ? "Descarcă HD"
                    : `Descarcă ZIP (${selectedIds.length})`}
              </button>
            </div>
          </div>

          {zipState.running && zipState.total > 0 && (
            <div className="h-1.5 bg-paper/15 mt-2.5 overflow-hidden">
              <div
                className="h-full bg-trail transition-all duration-150"
                style={{ width: `${Math.round((zipState.done / zipState.total) * 100)}%` }}
              />
            </div>
          )}
        </div>
      )}

      {/* Fullscreen Carousel Lightbox */}
      {carouselIdx !== null && (
        <PhotoCarousel
          photos={photos}
          index={carouselIdx}
          onChangeIndex={setCarouselIdx}
          onClose={() => setCarouselIdx(null)}
          selectedSet={selectedSet}
          onToggleSelect={toggleSelect}
          onDownloadOne={downloadSinglePhoto}
        />
      )}

      <nav
        aria-label="Continuă navigarea"
        className="mt-12 pt-6 border-t border-ink/10 flex flex-wrap items-center justify-between gap-4 text-xs font-display font-bold uppercase tracking-wide"
      >
        <Link to="/galerie" className="inline-flex items-center gap-1.5 text-ink hover:text-trail">
          <ArrowLeft className="w-4 h-4" />
          Înapoi la Galerie Foto
        </Link>
        <div className="flex flex-wrap gap-4">
          <Link to="/alergari" className="text-ink/80 hover:text-trail">
            Alergări săptămânale &amp; Trasee GPX
          </Link>
          <Link to="/summertrails" className="text-trail hover:text-ink">
            Mediaș Summer Trails 2027
          </Link>
        </div>
      </nav>
    </div>
  );
}
