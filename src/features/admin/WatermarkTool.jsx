import { useEffect, useMemo, useRef, useState } from "react";
import {
  Check,
  Download,
  FolderArchive,
  ImagePlus,
  Loader2,
  Plus,
  Sparkles,
  Trash2,
  Upload,
  X,
} from "lucide-react";
import api from "../../services/api.js";
import { buildZipBlob } from "../../utils/zipStore.js";
import { loadLogoImages, renderWatermarkedPhoto } from "../gallery/watermark.js";
import WatermarkConfigurator from "./WatermarkConfigurator.jsx";

const RESOLUTION_OPTIONS = [
  { value: 0, label: "Original (fără redimensionare)" },
  { value: 2560, label: "Max 2560px (2.5K)" },
  { value: 1920, label: "Max 1920px (Full HD)" },
];

const FORMAT_OPTIONS = [
  { value: "image/jpeg", quality: 0.92, label: "JPEG (92%)" },
  { value: "image/webp", quality: 0.88, label: "WebP (88%)" },
  { value: "image/png", quality: 1, label: "PNG (fără pierderi)" },
];

function formatBytes(bytes) {
  const b = Number(bytes) || 0;
  if (b < 1024) return `${b} B`;
  if (b < 1024 * 1024) return `${(b / 1024).toFixed(0)} KB`;
  return `${(b / (1024 * 1024)).toFixed(2)} MB`;
}

function triggerDownload(blob, filename) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 4000);
}

export default function WatermarkTool() {
  const [savedLogos, setSavedLogos] = useState([]);
  const [localLogos, setLocalLogos] = useState([]);
  const [loadingLogos, setLoadingLogos] = useState(true);

  const [wmConfig, setWmConfig] = useState({
    watermark_logo_ids: [],
    watermark_position: "bottom-right",
    watermark_scale: 0.09,
    watermark_opacity: 0.92,
  });

  const [maxSide, setMaxSide] = useState(0);
  const [format, setFormat] = useState("image/jpeg");

  const [queue, setQueue] = useState([]); // [{ id, file, previewUrl }]
  const [activePreviewId, setActivePreviewId] = useState(null);
  const [dragOver, setDragOver] = useState(false);

  const [results, setResults] = useState([]); // [{ id, blob, previewUrl, filename, width, height, size }]
  const [processing, setProcessing] = useState(false);
  const [progress, setProgress] = useState({ done: 0, total: 0 });
  const [zipping, setZipping] = useState(false);
  const [error, setError] = useState("");

  const photoInputRef = useRef(null);
  const localLogoInputRef = useRef(null);
  const urlsRef = useRef(new Set());

  function trackUrl(blobOrFile) {
    const u = URL.createObjectURL(blobOrFile);
    urlsRef.current.add(u);
    return u;
  }

  function revokeUrl(u) {
    if (!u) return;
    URL.revokeObjectURL(u);
    urlsRef.current.delete(u);
  }

  useEffect(() => {
    const tracked = urlsRef.current;
    return () => {
      for (const u of tracked) URL.revokeObjectURL(u);
      tracked.clear();
    };
  }, []);

  useEffect(() => {
    let cancelled = false;
    api
      .get("/api/admin/gallery/logos")
      .then((res) => {
        if (!cancelled) {
          setSavedLogos(res?.items || []);
        }
      })
      .catch(() => {})
      .finally(() => {
        if (!cancelled) setLoadingLogos(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const allLogos = useMemo(() => [...savedLogos, ...localLogos], [savedLogos, localLogos]);

  const selectedLogos = useMemo(() => {
    const map = new Map(allLogos.map((l) => [l.id, l]));
    return wmConfig.watermark_logo_ids.map((id) => map.get(id)).filter(Boolean);
  }, [allLogos, wmConfig.watermark_logo_ids]);

  const activePreviewUrl = useMemo(() => {
    const found = queue.find((item) => item.id === activePreviewId) || queue[0];
    return found?.previewUrl || "/images/hero1-800.webp";
  }, [queue, activePreviewId]);

  function addPhotos(fileList) {
    const incoming = Array.from(fileList || []).filter((f) => f && f.type.startsWith("image/"));
    if (!incoming.length) return;
    setError("");

    const newItems = incoming.map((file, idx) => ({
      id: `${Date.now()}-${idx}-${Math.random().toString(36).slice(2, 7)}`,
      file,
      previewUrl: trackUrl(file),
    }));

    setQueue((prev) => {
      const next = [...prev, ...newItems];
      if (!activePreviewId && next.length > 0) {
        setActivePreviewId(next[0].id);
      }
      return next;
    });
  }

  function addLocalLogos(fileList) {
    const incoming = Array.from(fileList || []).filter((f) => f && f.type.startsWith("image/"));
    if (!incoming.length) return;
    const added = incoming.map((file, idx) => ({
      id: `local-${Date.now()}-${idx}-${Math.random().toString(36).slice(2, 6)}`,
      name: `${file.name.replace(/\.[^.]+$/, "")} (local)`,
      image_url: trackUrl(file),
      isLocal: true,
    }));
    setLocalLogos((prev) => [...prev, ...added]);
    setWmConfig((prev) => ({
      ...prev,
      watermark_logo_ids: [...prev.watermark_logo_ids, ...added.map((l) => l.id)],
    }));
  }

  function removeQueuedPhoto(id) {
    setQueue((prev) => {
      const target = prev.find((p) => p.id === id);
      if (target) revokeUrl(target.previewUrl);
      const next = prev.filter((p) => p.id !== id);
      if (activePreviewId === id) {
        setActivePreviewId(next[0]?.id || null);
      }
      return next;
    });
  }

  function clearResults() {
    setResults((prev) => {
      prev.forEach((r) => revokeUrl(r.previewUrl));
      return [];
    });
  }

  function clearAll() {
    setQueue((prev) => {
      prev.forEach((p) => revokeUrl(p.previewUrl));
      return [];
    });
    setActivePreviewId(null);
    clearResults();
    setError("");
  }

  async function handleProcess({ autoDownloadSingle = true } = {}) {
    if (!queue.length || processing) return;
    setError("");
    clearResults();

    if (selectedLogos.length === 0) {
      setError("Selectează cel puțin o siglă înainte de a procesa pozele.");
      return;
    }

    setProcessing(true);
    setProgress({ done: 0, total: queue.length });

    try {
      const logoImgs = await loadLogoImages(selectedLogos);
      if (logoImgs.length === 0) {
        throw new Error("Nu am putut încărca siglele selectate.");
      }

      const fmtCfg = FORMAT_OPTIONS.find((f) => f.value === format) || FORMAT_OPTIONS[0];
      const out = new Array(queue.length);
      let nextIdx = 0;
      let doneCount = 0;

      const workers = Array.from({ length: Math.min(4, queue.length) }, async () => {
        while (nextIdx < queue.length) {
          const i = nextIdx++;
          const item = queue[i];
          const rendered = await renderWatermarkedPhoto(item.file, {
            logoImgs,
            position: wmConfig.watermark_position,
            scale: wmConfig.watermark_scale,
            opacity: wmConfig.watermark_opacity,
            maxSide,
            format: fmtCfg.value,
            quality: fmtCfg.quality,
          });
          out[i] = {
            id: item.id,
            ...rendered,
            previewUrl: trackUrl(rendered.blob),
          };
          doneCount++;
          setProgress({ done: doneCount, total: queue.length });
        }
      });

      await Promise.all(workers);
      const valid = out.filter(Boolean);
      setResults(valid);

      if (autoDownloadSingle && valid.length === 1) {
        triggerDownload(valid[0].blob, valid[0].filename);
      }
    } catch (err) {
      setError(err?.message || "A apărut o eroare la procesarea pozelor.");
    } finally {
      setProcessing(false);
    }
  }

  async function handleDownloadAllZip() {
    if (!results.length || zipping) return;
    setZipping(true);
    setError("");
    try {
      const files = await Promise.all(
        results.map(async (r) => ({
          name: r.filename,
          data: new Uint8Array(await r.blob.arrayBuffer()),
        })),
      );
      const zipBlob = buildZipBlob(files);
      const stamp = new Date().toISOString().slice(0, 10);
      triggerDownload(zipBlob, `poze-watermark-${stamp}.zip`);
    } catch (err) {
      setError(err?.message || "Nu am putut genera arhiva ZIP.");
    } finally {
      setZipping(false);
    }
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <span className="inline-flex items-center gap-1.5 font-mono text-xs uppercase tracking-[0.2em] text-trail">
            <Sparkles className="w-3.5 h-3.5" />
            Procesare locală în browser • Fără salvare în baza de date
          </span>
          <h2 className="font-display text-2xl md:text-3xl font-black uppercase text-ink mt-1">
            Tool Watermark rapid (doar descărcare)
          </h2>
          <p className="text-sm text-ink/70 mt-1 max-w-2xl">
            Aplică siglele presetate din galerie (sau o siglă locală temporară) peste una sau mai
            multe poze și descarcă-le direct. Nimic nu se încarcă pe server și nu ocupă spațiu în R2
            sau D1.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <input
            ref={localLogoInputRef}
            type="file"
            accept="image/png,image/webp,image/svg+xml,image/*"
            multiple
            className="hidden"
            onChange={(e) => {
              addLocalLogos(e.target.files);
              e.target.value = "";
            }}
          />
          <button
            type="button"
            onClick={() => localLogoInputRef.current?.click()}
            className="inline-flex items-center gap-1.5 border border-ink/20 bg-white hover:border-trail hover:text-trail px-3.5 py-2 text-xs font-display font-bold uppercase tracking-wide text-ink transition-colors"
          >
            <Plus className="w-3.5 h-3.5" />
            Adaugă siglă locală temporară
          </button>
        </div>
      </div>

      {/* Watermark configurator (reuses exact same layout & preview engine as Gallery) */}
      {loadingLogos ? (
        <div className="border border-ink/15 bg-white p-8 text-center">
          <p className="font-mono text-xs uppercase tracking-[0.2em] text-mist">
            Se încarcă siglele presetate…
          </p>
        </div>
      ) : (
        <WatermarkConfigurator
          logos={allLogos}
          selectedIds={wmConfig.watermark_logo_ids}
          position={wmConfig.watermark_position}
          scale={wmConfig.watermark_scale}
          opacity={wmConfig.watermark_opacity}
          previewImageUrl={activePreviewUrl}
          title="1. Configurează siglele și poziția"
          subtitle="Folosește siglele presetate din galerie sau adaugă una locală temporară de mai sus. Dacă adaugi poze mai jos, previzualizarea arată direct poza selectată."
          selectLabel="Alege siglele de aplicat"
          emptyMessage="Nu există sigle presetate încă. Poți adăuga sigle permanente în tab-ul „Galerie” sau poți folosi butonul „Adaugă siglă locală temporară” de mai sus."
          footerHint="Procesarea are loc 100% local în browser — pozele nu sunt salvate în baza de date sau R2."
          onChange={(patch) => setWmConfig((prev) => ({ ...prev, ...patch }))}
        />
      )}

      {/* Step 2: Export options + photo picker */}
      <div className="bg-white border border-ink/15 p-5 md:p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h3 className="font-display text-lg font-black uppercase text-ink">
              2. Încarcă pozele și alege formatul de export
            </h3>
            <p className="text-xs text-ink/65">
              Selectează una sau mai multe poze (poți face click pe oricare pentru a o vedea în
              previzualizarea live de mai sus).
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div>
              <label
                htmlFor="wm-tool-res"
                className="block font-mono text-[10px] uppercase tracking-wider text-ink/55 mb-1"
              >
                Rezoluție export
              </label>
              <select
                id="wm-tool-res"
                value={String(maxSide)}
                onChange={(e) => setMaxSide(Number(e.target.value))}
                className="bg-paper/40 border border-ink/20 px-3 py-2 text-xs text-ink"
              >
                {RESOLUTION_OPTIONS.map((opt) => (
                  <option key={opt.value} value={String(opt.value)}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="wm-tool-fmt"
                className="block font-mono text-[10px] uppercase tracking-wider text-ink/55 mb-1"
              >
                Format fișier
              </label>
              <select
                id="wm-tool-fmt"
                value={format}
                onChange={(e) => setFormat(e.target.value)}
                className="bg-paper/40 border border-ink/20 px-3 py-2 text-xs text-ink"
              >
                {FORMAT_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {/* Dropzone */}
        <div
          onDragOver={(e) => {
            e.preventDefault();
            setDragOver(true);
          }}
          onDragLeave={() => setDragOver(false)}
          onDrop={(e) => {
            e.preventDefault();
            setDragOver(false);
            addPhotos(e.dataTransfer.files);
          }}
          onClick={() => photoInputRef.current?.click()}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === " ") {
              e.preventDefault();
              photoInputRef.current?.click();
            }
          }}
          className={`cursor-pointer border-2 border-dashed p-8 text-center transition-colors ${
            dragOver
              ? "border-trail bg-trail/5"
              : "border-ink/20 bg-paper/40 hover:border-trail"
          }`}
        >
          <input
            ref={photoInputRef}
            type="file"
            accept="image/*"
            multiple
            className="hidden"
            onChange={(e) => {
              addPhotos(e.target.files);
              e.target.value = "";
            }}
          />
          <ImagePlus className="w-8 h-8 text-trail mx-auto mb-2.5" />
          <p className="font-display text-base font-bold uppercase text-ink">
            Trage pozele aici sau apasă pentru a selecta
          </p>
          <p className="text-xs text-ink/60 mt-1">
            JPG, PNG, WebP — poți selecta câte poze dorești simultan.
          </p>
        </div>

        {error && (
          <div className="bg-trail/10 border border-trail text-trail px-4 py-3 text-sm font-medium">
            {error}
          </div>
        )}

        {/* Selected queue */}
        {queue.length > 0 && (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <p className="font-mono text-xs uppercase tracking-wider text-ink/70">
                Poze selectate: <strong className="text-ink">{queue.length}</strong>
              </p>
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={clearAll}
                  disabled={processing}
                  className="inline-flex items-center gap-1.5 border border-ink/20 px-3.5 py-2 text-xs font-display font-bold uppercase tracking-wide text-ink/70 hover:text-trail hover:border-trail disabled:opacity-50 transition-colors"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  Curăță lista
                </button>
                <button
                  type="button"
                  onClick={() => handleProcess({ autoDownloadSingle: true })}
                  disabled={processing}
                  className="inline-flex items-center gap-2 bg-trail hover:bg-ink disabled:opacity-60 text-paper font-display font-bold uppercase tracking-wide text-xs px-5 py-2.5 transition-colors"
                >
                  {processing ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      Se procesează ({progress.done}/{progress.total})…
                    </>
                  ) : (
                    <>
                      <Upload className="w-4 h-4 rotate-180" />
                      {queue.length === 1
                        ? "Aplică logo și descarcă"
                        : `Aplică logo pe toate (${queue.length})`}
                    </>
                  )}
                </button>
              </div>
            </div>

            {processing && (
              <div className="h-2 w-full bg-ink/10 overflow-hidden">
                <div
                  className="h-full bg-trail transition-all duration-200"
                  style={{
                    width: `${progress.total ? Math.round((progress.done / progress.total) * 100) : 0}%`,
                  }}
                />
              </div>
            )}

            <div className="grid grid-cols-3 sm:grid-cols-5 md:grid-cols-6 gap-2.5">
              {queue.map((item) => {
                const isPreviewing = activePreviewId === item.id || (!activePreviewId && queue[0]?.id === item.id);
                return (
                  <div
                    key={item.id}
                    className={`relative group border overflow-hidden bg-ink ${
                      isPreviewing ? "border-trail ring-2 ring-trail/40" : "border-ink/15"
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => setActivePreviewId(item.id)}
                      className="block w-full aspect-[4/3]"
                      title="Click pentru previzualizare"
                    >
                      <img
                        src={item.previewUrl}
                        alt={item.file.name}
                        className="w-full h-full object-contain"
                      />
                    </button>
                    <button
                      type="button"
                      onClick={() => removeQueuedPhoto(item.id)}
                      aria-label={`Elimină ${item.file.name}`}
                      className="absolute top-1 right-1 w-6 h-6 bg-ink/80 hover:bg-trail text-paper flex items-center justify-center transition-colors"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                    <div className="px-1.5 py-1 bg-white text-[10px] font-mono text-ink/70 truncate">
                      {item.file.name}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* Step 3: Processed results ready for download */}
      {results.length > 0 && (
        <div className="bg-white border border-ink/15 border-l-4 border-l-trail p-5 md:p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <span className="inline-flex items-center gap-1.5 font-mono text-xs font-bold uppercase tracking-wider text-emerald-700">
                <Check className="w-4 h-4" />
                {results.length === 1
                  ? "1 poză procesată și gata de descărcare"
                  : `${results.length} poze procesate și gata de descărcare`}
              </span>
            </div>

            {results.length > 1 && (
              <button
                type="button"
                onClick={handleDownloadAllZip}
                disabled={zipping}
                className="inline-flex items-center gap-2 bg-ink hover:bg-trail disabled:opacity-60 text-paper font-display font-bold uppercase tracking-wide text-xs px-5 py-2.5 transition-colors"
              >
                {zipping ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    Se creează ZIP…
                  </>
                ) : (
                  <>
                    <FolderArchive className="w-4 h-4" />
                    Descarcă toate ca ZIP ({results.length})
                  </>
                )}
              </button>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {results.map((r) => (
              <div key={r.id} className="border border-ink/15 bg-paper/40 overflow-hidden flex flex-col">
                <div className="aspect-[4/3] bg-ink flex items-center justify-center overflow-hidden">
                  <img
                    src={r.previewUrl}
                    alt={r.filename}
                    className="w-full h-full object-contain"
                  />
                </div>
                <div className="p-3 flex items-center justify-between gap-2 bg-white border-t border-ink/10">
                  <div className="min-w-0">
                    <p className="text-xs font-semibold text-ink truncate">{r.filename}</p>
                    <p className="text-[11px] font-mono text-ink/55">
                      {r.width}×{r.height} • {formatBytes(r.size)}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => triggerDownload(r.blob, r.filename)}
                    className="inline-flex items-center gap-1.5 bg-trail hover:bg-ink text-paper font-display font-bold uppercase text-[11px] tracking-wide px-3 py-2 shrink-0 transition-colors"
                  >
                    <Download className="w-3.5 h-3.5" />
                    Descarcă
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
