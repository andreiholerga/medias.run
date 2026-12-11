import { useEffect, useRef, useState } from "react";
import { Check, ChevronLeft, ChevronRight, Download, Loader2, X } from "lucide-react";

function fmtSize(bytes) {
  if (!bytes) return "";
  if (bytes >= 1024 * 1024) return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  return `${Math.round(bytes / 1024)} KB`;
}

export default function PhotoCarousel({
  photos = [],
  index = 0,
  onChangeIndex,
  onClose,
  selectedSet,
  onToggleSelect,
  onDownloadOne,
}) {
  const photo = photos[index];
  const [hdLoadedUrl, setHdLoadedUrl] = useState("");
  const [downloading, setDownloading] = useState(false);
  const touchStartX = useRef(null);

  const canPrev = index > 0;
  const canNext = index < photos.length - 1;

  function goPrev() {
    if (canPrev) onChangeIndex(index - 1);
  }
  function goNext() {
    if (canNext) onChangeIndex(index + 1);
  }

  // Keyboard navigation & scroll lock
  useEffect(() => {
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e) => {
      if (e.key === "Escape") onClose();
      else if (e.key === "ArrowLeft" && index > 0) onChangeIndex(index - 1);
      else if (e.key === "ArrowRight" && index < photos.length - 1) onChangeIndex(index + 1);
    };
    document.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      document.removeEventListener("keydown", onKey);
    };
  }, [index, photos.length, onChangeIndex, onClose]);

  // Progressive HD preload for current + adjacent photos
  useEffect(() => {
    if (!photo) return;
    let cancelled = false;

    const img = new Image();
    img.onload = () => {
      if (!cancelled) setHdLoadedUrl(photo.original_url);
    };
    img.src = photo.original_url;

    // Quietly prefetch next & previous original images for instant arrow stepping
    const neighbors = [photos[index + 1], photos[index - 1]].filter(Boolean);
    const preloaders = neighbors.map((n) => {
      const p = new Image();
      p.src = n.original_url;
      return p;
    });

    return () => {
      cancelled = true;
      preloaders.length = 0;
    };
  }, [photo, index, photos]);

  if (!photo) return null;

  const isSelected = selectedSet?.has(photo.id);
  const isHdReady = hdLoadedUrl === photo.original_url;
  const displaySrc = isHdReady ? photo.original_url : photo.webp_url;

  async function handleDownload() {
    setDownloading(true);
    try {
      await onDownloadOne(photo);
    } finally {
      setDownloading(false);
    }
  }

  function handleTouchStart(e) {
    touchStartX.current = e.touches?.[0]?.clientX ?? null;
  }

  function handleTouchEnd(e) {
    if (touchStartX.current === null) return;
    const endX = e.changedTouches?.[0]?.clientX ?? touchStartX.current;
    const dx = endX - touchStartX.current;
    touchStartX.current = null;
    if (dx > 45) goPrev();
    else if (dx < -45) goNext();
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`Fotografie ${index + 1} din ${photos.length}`}
      className="fixed inset-0 z-[2000] bg-ink/96 text-paper flex flex-col select-none"
      onClick={onClose}
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
    >
      {/* Top toolbar */}
      <div
        className="flex items-center justify-between gap-3 px-4 sm:px-6 py-3.5 border-b border-paper/10 bg-ink/80 backdrop-blur-sm"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="min-w-0">
          <p className="font-mono text-xs sm:text-sm font-bold text-paper">
            {index + 1} <span className="text-paper/45">/ {photos.length}</span>
            {!isHdReady && (
              <span className="ml-2 text-[10px] font-normal text-paper/45">Se încarcă HD…</span>
            )}
          </p>
          <p className="font-mono text-[11px] text-paper/50 truncate">
            {photo.filename}
            {photo.width && photo.height ? ` · ${photo.width}×${photo.height}` : ""}
            {photo.original_size ? ` · ${fmtSize(photo.original_size)}` : ""}
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {onToggleSelect && (
            <button
              type="button"
              onClick={() => onToggleSelect(photo.id)}
              className={`inline-flex items-center gap-1.5 px-3 py-2 text-xs font-display font-bold uppercase tracking-wide border transition-colors ${
                isSelected
                  ? "bg-trail border-trail text-paper"
                  : "bg-paper/10 border-paper/20 text-paper hover:border-trail-light"
              }`}
            >
              <Check className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">{isSelected ? "Selectată" : "Selectează"}</span>
            </button>
          )}

          <button
            type="button"
            onClick={handleDownload}
            disabled={downloading}
            className="inline-flex items-center gap-1.5 bg-trail hover:bg-trail-light disabled:opacity-60 text-paper px-3.5 py-2 text-xs font-display font-bold uppercase tracking-wide transition-colors"
          >
            {downloading ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
            ) : (
              <Download className="w-3.5 h-3.5" />
            )}
            <span className="hidden sm:inline">Descarcă HD</span>
          </button>

          <button
            type="button"
            onClick={onClose}
            aria-label="Închide caruselul"
            className="inline-flex items-center justify-center w-9 h-9 bg-paper/10 hover:bg-paper/20 text-paper transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Main photo stage with Left / Right arrows */}
      <div className="relative flex-1 flex items-center justify-center p-3 sm:p-10 min-h-0">
        {canPrev && (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              goPrev();
            }}
            aria-label="Fotografia anterioară"
            className="absolute left-2 sm:left-5 top-1/2 -translate-y-1/2 z-10 inline-flex items-center justify-center w-11 h-11 sm:w-12 sm:h-12 bg-ink/75 hover:bg-trail border border-paper/20 text-paper transition-colors"
          >
            <ChevronLeft className="w-6 h-6" />
          </button>
        )}

        <img
          src={displaySrc}
          alt={photo.filename}
          onClick={(e) => e.stopPropagation()}
          className="max-w-full max-h-full object-contain shadow-2xl"
        />

        {canNext && (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              goNext();
            }}
            aria-label="Fotografia următoare"
            className="absolute right-2 sm:right-5 top-1/2 -translate-y-1/2 z-10 inline-flex items-center justify-center w-11 h-11 sm:w-12 sm:h-12 bg-ink/75 hover:bg-trail border border-paper/20 text-paper transition-colors"
          >
            <ChevronRight className="w-6 h-6" />
          </button>
        )}
      </div>

      {/* Bottom thumbnail strip */}
      {photos.length > 1 && (
        <div
          className="hidden sm:flex items-center justify-center gap-1.5 px-4 py-2.5 border-t border-paper/10 bg-ink/85 overflow-x-auto"
          onClick={(e) => e.stopPropagation()}
        >
          {photos
            .slice(Math.max(0, index - 6), Math.min(photos.length, index + 7))
            .map((thumb) => {
              const realIdx = photos.indexOf(thumb);
              const active = realIdx === index;
              return (
                <button
                  key={thumb.id}
                  type="button"
                  onClick={() => onChangeIndex(realIdx)}
                  className={`relative h-12 w-16 shrink-0 overflow-hidden border transition-all ${
                    active
                      ? "border-trail-light ring-2 ring-trail-light/50 opacity-100"
                      : "border-paper/15 opacity-50 hover:opacity-90"
                  }`}
                >
                  <img
                    src={thumb.webp_url}
                    alt=""
                    loading="lazy"
                    className="w-full h-full object-contain bg-ink"
                  />
                </button>
              );
            })}
        </div>
      )}
    </div>
  );
}
