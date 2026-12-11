import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowLeft,
  Check,
  Copy,
  Edit3,
  ExternalLink,
  Eye,
  EyeOff,
  FolderPlus,
  Image as ImageIcon,
  Images,
  Loader2,
  Lock,
  Save,
  Sparkles,
  Star,
  Trash2,
  Upload,
  X,
} from "lucide-react";
import api from "../../services/api.js";
import { compressImageFile, slugifyClient } from "./imageCompress.js";
import LogosManager from "./LogosManager.jsx";
import WatermarkConfigurator from "./WatermarkConfigurator.jsx";
import { loadLogoImages, processGalleryPhoto } from "../gallery/watermark.js";

const UPLOAD_CONCURRENCY = 6;

const EMPTY_ALBUM = {
  id: null,
  title: "",
  slug: "",
  description: "",
  event_date: new Date().toISOString().slice(0, 10),
  cover_url: "",
  cover_r2_key: "",
  watermark_position: "bottom-right",
  watermark_logo_ids: [],
  watermark_scale: 0.09,
  watermark_opacity: 0.92,
  status: "draft",
  category: "events",
  is_private: false,
  access_code: "",
};

function fmtSize(bytes) {
  if (!bytes) return "";
  if (bytes >= 1024 * 1024) return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  return `${Math.round(bytes / 1024)} KB`;
}

export default function GalleryManager() {
  const [subTab, setSubTab] = useState("albums");
  const [albums, setAlbums] = useState([]);
  const [logos, setLogos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  // Active album editor state
  const [editing, setEditing] = useState(null); // null = list view, object = editor view
  const [photos, setPhotos] = useState([]);
  const [loadingPhotos, setLoadingPhotos] = useState(false);
  const [saving, setSaving] = useState(false);
  const [slugTouched, setSlugTouched] = useState(false);
  const [uploadingCover, setUploadingCover] = useState(false);

  // Bulk photo upload state
  const [uploadState, setUploadState] = useState({
    running: false,
    total: 0,
    done: 0,
    failed: [],
    currentName: "",
  });
  const cancelUploadRef = useRef(false);
  const dropInputRef = useRef(null);
  const [dragOver, setDragOver] = useState(false);

  // Multi-select delete in admin album grid
  const [selectedPhotoIds, setSelectedPhotoIds] = useState([]);
  const [deletingBulk, setDeletingBulk] = useState(false);
  const [copiedSlug, setCopiedSlug] = useState("");
  const [showCode, setShowCode] = useState(false);
  const [listCat, setListCat] = useState("all");

  async function copyAlbumLink(slug) {
    if (!slug) return;
    try {
      await navigator.clipboard.writeText(`${window.location.origin}/galerie/${slug}`);
      setCopiedSlug(slug);
      setTimeout(() => setCopiedSlug((cur) => (cur === slug ? "" : cur)), 2000);
    } catch {}
  }

  function visibilityValue(alb) {
    if (!alb || alb.status !== "published") return "draft";
    return alb.is_private ? "private" : "public";
  }

  const loadAll = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const [albRes, logoRes] = await Promise.all([
        api.get("/api/admin/gallery/albums"),
        api.get("/api/admin/gallery/logos"),
      ]);
      setAlbums(albRes?.items || []);
      setLogos(logoRes?.items || []);
    } catch (err) {
      setError(err?.message || "Nu am putut încărca galeria. Verifică migrarea D1.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  async function openAlbum(album) {
    setError("");
    setNotice("");
    setSelectedPhotoIds([]);
    setSlugTouched(true);
    setEditing({ ...EMPTY_ALBUM, ...album });
    setPhotos([]);
    setLoadingPhotos(true);
    try {
      const res = await api.get(`/api/admin/gallery/albums/${album.id}`);
      if (res?.item) {
        setEditing({ ...EMPTY_ALBUM, ...res.item });
        setPhotos(res.item.photos || []);
      }
    } catch (err) {
      setError(err?.message || "Nu am putut încărca pozele albumului.");
    } finally {
      setLoadingPhotos(false);
    }
  }

  function startNewAlbum() {
    setError("");
    setNotice("");
    setSelectedPhotoIds([]);
    setPhotos([]);
    setSlugTouched(false);
    setEditing({ ...EMPTY_ALBUM });
  }

  async function handleSaveAlbum(e) {
    e?.preventDefault?.();
    if (!editing) return;
    setSaving(true);
    setError("");
    setNotice("");
    try {
      const payload = {
        title: editing.title,
        slug: editing.slug,
        description: editing.description,
        event_date: editing.event_date,
        cover_url: editing.cover_url,
        cover_r2_key: editing.cover_r2_key,
        watermark_position: editing.watermark_position,
        watermark_logo_ids: editing.watermark_logo_ids,
        watermark_scale: editing.watermark_scale,
        watermark_opacity: editing.watermark_opacity,
        status: editing.status,
        category: editing.category === "weekly" ? "weekly" : "events",
        is_private: Boolean(editing.is_private),
        access_code: editing.is_private ? editing.access_code || "" : "",
      };

      const res = editing.id
        ? await api.put(`/api/admin/gallery/albums/${editing.id}`, payload)
        : await api.post("/api/admin/gallery/albums", payload);

      const saved = res?.item;
      if (saved) {
        setEditing((prev) => ({ ...prev, ...saved }));
        setSlugTouched(true);
        setNotice(editing.id ? "Album actualizat." : "Album creat! Acum poți încărca poze mai jos.");
        loadAll();
      }
    } catch (err) {
      setError(err?.message || "Nu am putut salva albumul.");
    } finally {
      setSaving(false);
    }
  }

  async function handleDeleteAlbum(album) {
    if (
      !window.confirm(
        `Ștergi definitiv albumul „${album.title}” și toate cele ${album.photo_count || 0} poze din R2?`,
      )
    ) {
      return;
    }
    setError("");
    try {
      await api.del(`/api/admin/gallery/albums/${album.id}`);
      if (editing?.id === album.id) setEditing(null);
      loadAll();
    } catch (err) {
      setError(err?.message || "Nu am putut șterge albumul.");
    }
  }

  async function handleCoverUpload(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingCover(true);
    setError("");
    try {
      const compressed = await compressImageFile(file, { maxWidth: 1600, quality: 0.85 });
      const form = new FormData();
      form.append("file", compressed);
      form.append("kind", "image");
      const res = await fetch("/api/admin/upload", {
        method: "POST",
        credentials: "same-origin",
        body: form,
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data?.error || "Eroare la încărcarea copertei.");
      setEditing((prev) => ({
        ...prev,
        cover_url: data.url,
        cover_r2_key: data.key || "",
      }));
    } catch (err) {
      setError(err?.message || "Nu am putut încărca coperta.");
    } finally {
      setUploadingCover(false);
      e.target.value = "";
    }
  }

  const selectedWatermarkLogos = useMemo(() => {
    if (!editing) return [];
    const byId = new Map(logos.map((l) => [l.id, l]));
    return (editing.watermark_logo_ids || []).map((id) => byId.get(id)).filter(Boolean);
  }, [editing, logos]);

  async function startBulkUpload(fileList) {
    if (!editing?.id) {
      setError("Salvează mai întâi albumul, apoi încarcă pozele.");
      return;
    }
    const files = Array.from(fileList || []).filter((f) => f.type.startsWith("image/"));
    if (!files.length) return;

    cancelUploadRef.current = false;
    setError("");
    setNotice("");
    setUploadState({
      running: true,
      total: files.length,
      done: 0,
      failed: [],
      currentName: files[0]?.name || "",
    });

    // Preload selected watermark logo images once for the entire batch
    const logoImgs = await loadLogoImages(selectedWatermarkLogos);
    const wmConfig = {
      logoImgs,
      position: editing.watermark_position,
      scale: editing.watermark_scale,
      opacity: editing.watermark_opacity,
    };

    const albumId = editing.id;
    let nextIndex = 0;
    const failed = [];

    async function worker() {
      while (nextIndex < files.length && !cancelUploadRef.current) {
        const idx = nextIndex++;
        const file = files[idx];
        setUploadState((prev) => ({ ...prev, currentName: file.name }));
        try {
          const processed = await processGalleryPhoto(file, wmConfig);
          if (cancelUploadRef.current) break;

          const form = new FormData();
          form.append("webp", processed.webpFile);
          form.append("original", processed.originalFile);
          form.append("filename", processed.filename);
          form.append("width", String(processed.width));
          form.append("height", String(processed.height));

          const res = await fetch(`/api/admin/gallery/albums/${albumId}/photos`, {
            method: "POST",
            credentials: "same-origin",
            body: form,
          });
          const data = await res.json().catch(() => ({}));
          if (!res.ok) throw new Error(data?.error || `HTTP ${res.status}`);

          if (data?.item) {
            setPhotos((prev) => [...prev, data.item]);
            setEditing((prev) =>
              prev && !prev.cover_url ? { ...prev, cover_url: data.item.webp_url } : prev,
            );
          }
        } catch (err) {
          failed.push({ file, reason: err?.message || "Eroare la încărcare" });
        } finally {
          setUploadState((prev) => ({
            ...prev,
            done: prev.done + 1,
            failed: [...failed],
          }));
        }
      }
    }

    const poolSize = Math.min(UPLOAD_CONCURRENCY, files.length);
    await Promise.all(Array.from({ length: poolSize }, () => worker()));

    setUploadState((prev) => ({ ...prev, running: false, currentName: "" }));
    if (failed.length === 0 && !cancelUploadRef.current) {
      setNotice(`${files.length} ${files.length === 1 ? "poză încărcată" : "poze încărcate"} cu succes!`);
    }
    loadAll();
  }

  async function handleDeletePhoto(photoId) {
    try {
      await api.del(`/api/admin/gallery/photos/${photoId}`);
      setPhotos((prev) => prev.filter((p) => p.id !== photoId));
      setSelectedPhotoIds((prev) => prev.filter((id) => id !== photoId));
      loadAll();
    } catch (err) {
      setError(err?.message || "Nu am putut șterge poza.");
    }
  }

  async function handleBulkDeletePhotos() {
    if (!selectedPhotoIds.length) return;
    if (!window.confirm(`Ștergi definitiv cele ${selectedPhotoIds.length} poze selectate?`)) return;
    setDeletingBulk(true);
    try {
      await api.post("/api/admin/gallery/photos/bulk-delete", { ids: selectedPhotoIds });
      const removed = new Set(selectedPhotoIds);
      setPhotos((prev) => prev.filter((p) => !removed.has(p.id)));
      setSelectedPhotoIds([]);
      loadAll();
    } catch (err) {
      setError(err?.message || "Nu am putut șterge pozele selectate.");
    } finally {
      setDeletingBulk(false);
    }
  }

  async function handleSetPhotoAsCover(photo) {
    if (!editing?.id) return;
    try {
      const next = { ...editing, cover_url: photo.webp_url, cover_r2_key: "" };
      const res = await api.put(`/api/admin/gallery/albums/${editing.id}`, {
        title: next.title,
        slug: next.slug,
        description: next.description,
        event_date: next.event_date,
        cover_url: next.cover_url,
        cover_r2_key: "",
        watermark_position: next.watermark_position,
        watermark_logo_ids: next.watermark_logo_ids,
        watermark_scale: next.watermark_scale,
        watermark_opacity: next.watermark_opacity,
        status: next.status,
        category: next.category === "weekly" ? "weekly" : "events",
        is_private: Boolean(next.is_private),
        access_code: next.is_private ? next.access_code || "" : "",
      });
      if (res?.item) {
        setEditing((prev) => ({ ...prev, ...res.item }));
        setNotice("Coperta albumului a fost actualizată.");
        loadAll();
      }
    } catch (err) {
      setError(err?.message || "Nu am putut seta coperta.");
    }
  }

  return (
    <div className="space-y-6">
      {/* Sub-navigation: Albume vs Sigle presetate */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-ink/10 pb-3">
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => setSubTab("albums")}
            className={`inline-flex items-center gap-2 px-4 py-2 text-xs font-display font-bold uppercase tracking-wider transition-colors ${
              subTab === "albums" ? "bg-ink text-paper" : "bg-white border border-ink/15 text-ink/70 hover:text-ink"
            }`}
          >
            <Images className="w-4 h-4" />
            Albume ({albums.length})
          </button>
          <button
            type="button"
            onClick={() => setSubTab("logos")}
            className={`inline-flex items-center gap-2 px-4 py-2 text-xs font-display font-bold uppercase tracking-wider transition-colors ${
              subTab === "logos" ? "bg-ink text-paper" : "bg-white border border-ink/15 text-ink/70 hover:text-ink"
            }`}
          >
            <Sparkles className="w-4 h-4" />
            Sigle presetate ({logos.length})
          </button>
        </div>

        {subTab === "albums" && !editing && (
          <button
            type="button"
            onClick={startNewAlbum}
            className="inline-flex items-center gap-2 bg-trail hover:bg-ink text-paper font-display font-bold uppercase tracking-wide text-xs px-5 py-2.5 transition-colors"
          >
            <FolderPlus className="w-4 h-4" />
            Album nou
          </button>
        )}
      </div>

      {error && (
        <div className="bg-trail/10 border border-trail text-trail px-4 py-3 text-sm flex items-center justify-between gap-3">
          <span>{error}</span>
          <button type="button" onClick={() => setError("")} aria-label="Închide eroarea">
            <X className="w-4 h-4" />
          </button>
        </div>
      )}
      {notice && (
        <div className="bg-moss/15 border border-moss text-ink px-4 py-3 text-sm flex items-center justify-between gap-3">
          <span>{notice}</span>
          <button type="button" onClick={() => setNotice("")} aria-label="Închide notificarea">
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* SUB-TAB: SIGLE PRESETATE */}
      {subTab === "logos" && <LogosManager logos={logos} loading={loading} onChanged={loadAll} />}

      {/* SUB-TAB: ALBUME LIST */}
      {subTab === "albums" && !editing && (
        <>
          {loading ? (
            <p className="font-mono text-xs text-mist">Se încarcă albumele…</p>
          ) : albums.length === 0 ? (
            <div className="bg-white border border-ink/10 p-12 text-center">
              <Images className="w-10 h-10 text-trail/60 mx-auto mb-3" />
              <p className="font-display text-2xl font-black uppercase mb-1">Niciun album încă</p>
              <p className="text-sm text-ink/65 mb-5">
                Creează primul album foto, alege siglele presetate și încarcă pozele de la evenimente.
              </p>
              <button
                type="button"
                onClick={startNewAlbum}
                className="inline-flex items-center gap-2 bg-trail hover:bg-ink text-paper font-display font-bold uppercase tracking-wide text-xs px-6 py-3 transition-colors"
              >
                <FolderPlus className="w-4 h-4" />
                Creează primul album
              </button>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="flex flex-wrap gap-1.5 text-xs font-mono">
                {[
                  { id: "all", label: `Toate (${albums.length})` },
                  {
                    id: "events",
                    label: `Evenimente (${albums.filter((a) => a.category !== "weekly").length})`,
                  },
                  {
                    id: "weekly",
                    label: `Alergări săptămânale (${albums.filter((a) => a.category === "weekly").length})`,
                  },
                ].map((c) => (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => setListCat(c.id)}
                    className={`px-3 py-1.5 uppercase transition-colors border ${
                      listCat === c.id
                        ? "bg-trail text-paper border-trail font-bold"
                        : "bg-white text-ink/70 border-ink/15 hover:border-trail"
                    }`}
                  >
                    {c.label}
                  </button>
                ))}
              </div>

              <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
                {albums
                  .filter((a) =>
                    listCat === "all"
                      ? true
                      : listCat === "weekly"
                        ? a.category === "weekly"
                        : a.category !== "weekly",
                  )
                  .map((album) => (
                <div key={album.id} className="bg-white border border-ink/10 flex flex-col overflow-hidden">
                  <div className="relative aspect-[16/10] bg-ink/10 overflow-hidden">
                    {album.cover_url ? (
                      <img
                        src={album.cover_url}
                        alt={album.title}
                        loading="lazy"
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-ink/30">
                        <ImageIcon className="w-10 h-10" />
                      </div>
                    )}
                    <span
                      className={`absolute top-2.5 left-2.5 inline-flex items-center gap-1 font-mono text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 ${
                        album.status !== "published"
                          ? "bg-ink/80 text-paper/85"
                          : album.is_private
                            ? "bg-gold text-ink"
                            : "bg-moss text-paper"
                      }`}
                    >
                      {album.status === "published" && album.is_private && <Lock className="w-2.5 h-2.5" />}
                      {album.status !== "published"
                        ? "Draft"
                        : album.is_private
                          ? album.access_code
                            ? "Privat · Parolă"
                            : "Privat"
                          : "Public"}
                    </span>
                    <span className="absolute top-2.5 right-2.5 bg-paper/90 text-ink font-mono text-[10px] font-bold uppercase px-2 py-0.5">
                      {album.category === "weekly" ? "Alergări săpt." : "Evenimente"}
                    </span>
                    <span className="absolute bottom-2.5 right-2.5 bg-ink/80 text-paper font-mono text-[11px] px-2 py-0.5">
                      {album.photo_count || 0} poze
                    </span>
                  </div>

                  <div className="p-4 flex flex-col flex-1">
                    <h3 className="font-display text-xl font-black uppercase leading-tight text-ink mb-1">
                      {album.title}
                    </h3>
                    <p className="font-mono text-[11px] text-mist mb-3">
                      /galerie/{album.slug}
                      {album.event_date ? ` · ${album.event_date}` : ""}
                    </p>
                    <div className="mt-auto flex flex-wrap items-center gap-2 pt-3 border-t border-ink/10">
                      <button
                        type="button"
                        onClick={() => openAlbum(album)}
                        className="inline-flex items-center gap-1.5 bg-trail hover:bg-ink text-paper font-display font-bold uppercase text-xs px-3.5 py-2 transition-colors"
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                        Poze &amp; Setări
                      </button>
                      {album.status === "published" && (
                        <>
                          <a
                            href={`/galerie/${album.slug}`}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center gap-1 border border-ink/15 px-3 py-2 text-xs text-ink/70 hover:text-trail"
                          >
                            <ExternalLink className="w-3.5 h-3.5" />
                            Vezi
                          </a>
                          {album.is_private && (
                            <button
                              type="button"
                              onClick={() => copyAlbumLink(album.slug)}
                              className="inline-flex items-center gap-1 border border-ink/15 px-2.5 py-2 text-xs font-mono text-ink/75 hover:border-trail hover:text-trail"
                            >
                              {copiedSlug === album.slug ? (
                                <Check className="w-3.5 h-3.5 text-moss" />
                              ) : (
                                <Copy className="w-3.5 h-3.5" />
                              )}
                              {copiedSlug === album.slug ? "Copiat" : "Link"}
                            </button>
                          )}
                        </>
                      )}
                      <button
                        type="button"
                        onClick={() => handleDeleteAlbum(album)}
                        aria-label={`Șterge ${album.title}`}
                        className="ml-auto p-2 text-ink/45 hover:text-trail transition-colors"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
              </div>
            </div>
          )}
        </>
      )}

      {/* SUB-TAB: ALBUM EDITOR + BULK PHOTO UPLOADER */}
      {subTab === "albums" && editing && (
        <div className="space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <button
              type="button"
              onClick={() => {
                if (uploadState.running) {
                  if (!window.confirm("Există încărcări în curs. Vrei să le oprești?")) return;
                  cancelUploadRef.current = true;
                }
                setEditing(null);
              }}
              className="inline-flex items-center gap-1.5 font-display font-bold uppercase text-xs text-trail hover:text-ink"
            >
              <ArrowLeft className="w-4 h-4" />
              Înapoi la albume
            </button>

            {editing.id && editing.status === "published" && (
              <a
                href={`/galerie/${editing.slug}`}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 font-mono text-xs text-trail hover:underline"
              >
                Deschide /galerie/{editing.slug}
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            )}
          </div>

          {/* Album Settings Form */}
          <form onSubmit={handleSaveAlbum} className="bg-white border border-ink/10 p-5 md:p-6 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h3 className="font-display text-2xl font-black uppercase">
                {editing.id ? `Editează: ${editing.title}` : "Album foto nou"}
              </h3>
              <button
                type="submit"
                disabled={saving}
                className="inline-flex items-center gap-2 bg-trail hover:bg-ink disabled:opacity-60 text-paper font-display font-bold uppercase tracking-wide text-xs px-6 py-2.5 transition-colors"
              >
                {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
                {saving ? "Se salvează…" : "Salvează albumul"}
              </button>
            </div>

            <div className="grid md:grid-cols-2 gap-4">
              <div>
                <label className="block font-mono text-[11px] uppercase tracking-wider text-ink/60 mb-1">
                  Titlu album *
                </label>
                <input
                  type="text"
                  required
                  value={editing.title}
                  onChange={(e) => {
                    const val = e.target.value;
                    setEditing((prev) => ({
                      ...prev,
                      title: val,
                      slug: slugTouched ? prev.slug : slugifyClient(val),
                    }));
                  }}
                  placeholder="ex: Mediaș Coffee Run — 6 Decembrie 2026"
                  className="w-full border border-ink/20 px-3.5 py-2.5 text-sm text-ink focus:border-trail outline-none"
                />
              </div>

              <div>
                <label className="block font-mono text-[11px] uppercase tracking-wider text-ink/60 mb-1">
                  Slug URL
                </label>
                <input
                  type="text"
                  required
                  value={editing.slug}
                  onChange={(e) => {
                    setSlugTouched(true);
                    setEditing((prev) => ({ ...prev, slug: slugifyClient(e.target.value) }));
                  }}
                  placeholder="medias-coffee-run-2026"
                  className="w-full border border-ink/20 px-3.5 py-2.5 text-sm font-mono text-ink focus:border-trail outline-none"
                />
              </div>

              <div>
                <label className="block font-mono text-[11px] uppercase tracking-wider text-ink/60 mb-1">
                  Data evenimentului
                </label>
                <input
                  type="date"
                  value={editing.event_date || ""}
                  onChange={(e) => setEditing((prev) => ({ ...prev, event_date: e.target.value }))}
                  className="w-full border border-ink/20 px-3.5 py-2.5 text-sm font-mono text-ink focus:border-trail outline-none"
                />
              </div>

              <div>
                <label className="block font-mono text-[11px] uppercase tracking-wider text-ink/60 mb-1">
                  Secțiune galerie
                </label>
                <select
                  value={editing.category === "weekly" ? "weekly" : "events"}
                  onChange={(e) => setEditing((prev) => ({ ...prev, category: e.target.value }))}
                  className="w-full border border-ink/20 px-3.5 py-2.5 text-sm text-ink bg-white focus:border-trail outline-none"
                >
                  <option value="events">Albume de evenimente</option>
                  <option value="weekly">Albume de alergări săptămânale</option>
                </select>
              </div>

              <div>
                <label className="block font-mono text-[11px] uppercase tracking-wider text-ink/60 mb-1">
                  Vizibilitate album
                </label>
                <select
                  value={visibilityValue(editing)}
                  onChange={(e) => {
                    const v = e.target.value;
                    if (v === "public") {
                      setEditing((prev) => ({ ...prev, status: "published", is_private: false }));
                    } else if (v === "private") {
                      setEditing((prev) => ({ ...prev, status: "published", is_private: true }));
                    } else {
                      setEditing((prev) => ({ ...prev, status: "draft", is_private: false }));
                    }
                  }}
                  className="w-full border border-ink/20 px-3.5 py-2.5 text-sm text-ink bg-white focus:border-trail outline-none"
                >
                  <option value="public">Public (vizibil pe /galerie și în Google)</option>
                  <option value="private">Privat (doar cu link direct, ascuns din /galerie)</option>
                  <option value="draft">Draft (ascuns complet, doar în Admin)</option>
                </select>
              </div>
            </div>

            {visibilityValue(editing) === "private" && (
              <div className="bg-gold/10 border border-gold/40 p-4 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="inline-flex items-center gap-1.5 font-display font-bold uppercase text-sm text-ink">
                    <Lock className="w-4 h-4 text-trail" />
                    Album privat (acces doar cu link)
                  </p>
                  {editing.slug && (
                    <button
                      type="button"
                      onClick={() => copyAlbumLink(editing.slug)}
                      className="inline-flex items-center gap-1.5 bg-ink hover:bg-trail text-paper font-mono text-xs px-3 py-1.5 transition-colors"
                    >
                      {copiedSlug === editing.slug ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                      {copiedSlug === editing.slug ? "Link copiat!" : "Copiază link privat"}
                    </button>
                  )}
                </div>
                <p className="text-xs text-ink/70">
                  Acest album nu apare pe <code>/galerie</code> și nu este indexat de Google. Oricine
                  primește link-ul direct îl poate deschide.
                </p>
                <div className="max-w-sm">
                  <label className="block font-mono text-[11px] uppercase tracking-wider text-ink/65 mb-1">
                    Parolă album (opțional — lasă gol pentru acces doar cu link)
                  </label>
                  <div className="relative">
                    <input
                      type={showCode ? "text" : "password"}
                      value={editing.access_code || ""}
                      onChange={(e) => setEditing((prev) => ({ ...prev, access_code: e.target.value }))}
                      placeholder="ex: binderbubi2026"
                      className="w-full bg-white border border-ink/20 px-3.5 py-2 pr-10 text-sm font-mono text-ink focus:border-trail outline-none"
                    />
                    <button
                      type="button"
                      onClick={() => setShowCode((v) => !v)}
                      aria-label={showCode ? "Ascunde parola" : "Arată parola"}
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 text-ink/50 hover:text-ink"
                    >
                      {showCode ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>
              </div>
            )}

            <div>
              <label className="block font-mono text-[11px] uppercase tracking-wider text-ink/60 mb-1">
                Descriere (opțional)
              </label>
              <textarea
                rows={2}
                value={editing.description || ""}
                onChange={(e) => setEditing((prev) => ({ ...prev, description: e.target.value }))}
                placeholder="Scurtă descriere a albumului sau credit fotograf..."
                className="w-full border border-ink/20 px-3.5 py-2.5 text-sm text-ink focus:border-trail outline-none"
              />
            </div>

            {/* Cover Upload */}
            <div>
              <label className="block font-mono text-[11px] uppercase tracking-wider text-ink/60 mb-2">
                Copertă album (sau se setează automat din prima poză încărcată)
              </label>
              <div className="flex flex-wrap items-center gap-4">
                {editing.cover_url && (
                  <img
                    src={editing.cover_url}
                    alt="Copertă"
                    className="h-24 w-36 object-cover border border-ink/15"
                  />
                )}
                <label className="inline-flex items-center gap-2 bg-ink hover:bg-trail text-paper font-display font-bold uppercase text-xs px-4 py-2.5 cursor-pointer transition-colors">
                  {uploadingCover ? <Loader2 className="w-4 h-4 animate-spin" /> : <Upload className="w-4 h-4" />}
                  {uploadingCover ? "Se încarcă…" : "Încarcă copertă"}
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleCoverUpload}
                    disabled={uploadingCover}
                    className="hidden"
                  />
                </label>
                {editing.cover_url && (
                  <button
                    type="button"
                    onClick={() => setEditing((prev) => ({ ...prev, cover_url: "", cover_r2_key: "" }))}
                    className="text-xs font-mono text-ink/55 hover:text-trail"
                  >
                    Elimină coperta
                  </button>
                )}
              </div>
            </div>

            {/* Watermark Configurator */}
            <WatermarkConfigurator
              logos={logos}
              selectedIds={editing.watermark_logo_ids || []}
              position={editing.watermark_position || "bottom-right"}
              scale={editing.watermark_scale ?? 0.09}
              opacity={editing.watermark_opacity ?? 0.92}
              previewImageUrl={editing.cover_url || photos[0]?.webp_url || "/images/hero1-800.webp"}
              onChange={(patch) => setEditing((prev) => ({ ...prev, ...patch }))}
            />
          </form>

          {/* BULK PHOTO UPLOADER & PHOTO GRID */}
          {!editing.id ? (
            <div className="bg-white border border-dashed border-ink/25 p-8 text-center text-sm text-ink/65">
              Apasă <strong>„Salvează albumul”</strong> mai sus pentru a activa încărcarea pozelor.
            </div>
          ) : (
            <div className="bg-white border border-ink/10 p-5 md:p-6 space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h3 className="font-display text-2xl font-black uppercase">
                    Poze în album ({photos.length})
                  </h3>
                  <p className="text-xs text-ink/60 mt-0.5">
                    Încarcă oricâte poze simultan — fiecare este optimizată automat la max 2560px JPEG (88%)
                    cu siglele selectate + variantă WebP pentru afișare rapidă.
                  </p>
                </div>

                {selectedPhotoIds.length > 0 && (
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setSelectedPhotoIds([])}
                      className="text-xs font-mono text-ink/60 hover:text-ink px-2 py-1"
                    >
                      Anulează ({selectedPhotoIds.length})
                    </button>
                    <button
                      type="button"
                      onClick={handleBulkDeletePhotos}
                      disabled={deletingBulk}
                      className="inline-flex items-center gap-1.5 bg-trail hover:bg-ink text-paper font-display font-bold uppercase text-xs px-4 py-2 transition-colors"
                    >
                      {deletingBulk ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Trash2 className="w-3.5 h-3.5" />}
                      Șterge selectate ({selectedPhotoIds.length})
                    </button>
                  </div>
                )}
              </div>

              {/* Drag & Drop Multi-file Upload Zone */}
              <div
                onDragOver={(e) => {
                  e.preventDefault();
                  setDragOver(true);
                }}
                onDragLeave={() => setDragOver(false)}
                onDrop={(e) => {
                  e.preventDefault();
                  setDragOver(false);
                  if (!uploadState.running) startBulkUpload(e.dataTransfer.files);
                }}
                className={`border-2 border-dashed p-7 text-center transition-colors ${
                  dragOver
                    ? "border-trail bg-trail/5"
                    : "border-ink/20 bg-paper/40 hover:border-trail/60"
                }`}
              >
                <input
                  ref={dropInputRef}
                  type="file"
                  accept="image/*"
                  multiple
                  disabled={uploadState.running}
                  onChange={(e) => {
                    startBulkUpload(e.target.files);
                    e.target.value = "";
                  }}
                  className="hidden"
                />
                <Upload className="w-8 h-8 text-trail mx-auto mb-2" />
                <p className="font-display text-lg font-bold uppercase text-ink">
                  Trage pozele aici sau alege din calculator
                </p>
                <p className="text-xs text-ink/60 mt-1 mb-4">
                  Poți selecta 10, 100 sau 500 de poze odată · Se aplică{" "}
                  <strong>{selectedWatermarkLogos.length}</strong>{" "}
                  {selectedWatermarkLogos.length === 1 ? "siglă" : "sigle"} ({editing.watermark_position})
                </p>
                <button
                  type="button"
                  disabled={uploadState.running}
                  onClick={() => dropInputRef.current?.click()}
                  className="inline-flex items-center gap-2 bg-trail hover:bg-ink disabled:opacity-50 text-paper font-display font-bold uppercase tracking-wide text-xs px-6 py-3 transition-colors"
                >
                  <Upload className="w-4 h-4" />
                  Selectează poze
                </button>
              </div>

              {/* Bulk Upload Progress */}
              {(uploadState.running || uploadState.failed.length > 0) && (
                <div className="bg-ink text-paper p-4 space-y-2.5">
                  <div className="flex items-center justify-between gap-3 text-xs font-mono">
                    <span>
                      {uploadState.running
                        ? `Se încarcă ${uploadState.done} / ${uploadState.total} (${uploadState.currentName})`
                        : `Finalizat: ${uploadState.done - uploadState.failed.length} / ${uploadState.total} reușite`}
                    </span>
                    {uploadState.running && (
                      <button
                        type="button"
                        onClick={() => {
                          cancelUploadRef.current = true;
                        }}
                        className="text-trail-light hover:underline"
                      >
                        Oprește
                      </button>
                    )}
                  </div>
                  <div className="h-2 bg-paper/15 overflow-hidden">
                    <div
                      className="h-full bg-trail transition-all duration-200"
                      style={{
                        width: `${uploadState.total ? Math.round((uploadState.done / uploadState.total) * 100) : 0}%`,
                      }}
                    />
                  </div>
                  {uploadState.failed.length > 0 && (
                    <div className="pt-2 border-t border-paper/15 flex flex-wrap items-center justify-between gap-2 text-xs">
                      <span className="text-trail-light">
                        {uploadState.failed.length} poze au eșuat (ex: {uploadState.failed[0].reason}).
                      </span>
                      {!uploadState.running && (
                        <button
                          type="button"
                          onClick={() => startBulkUpload(uploadState.failed.map((f) => f.file))}
                          className="bg-trail text-paper font-display font-bold uppercase px-3 py-1.5"
                        >
                          Reîncearcă eșuate ({uploadState.failed.length})
                        </button>
                      )}
                    </div>
                  )}
                </div>
              )}

              {/* Admin Photos Grid */}
              {loadingPhotos ? (
                <p className="font-mono text-xs text-mist">Se încarcă pozele albumului…</p>
              ) : photos.length === 0 ? (
                <p className="text-sm text-ink/55 text-center py-6">
                  Albumul nu are încă fotografii. Încarcă primele poze folosind zona de mai sus.
                </p>
              ) : (
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3">
                  {photos.map((photo) => {
                    const checked = selectedPhotoIds.includes(photo.id);
                    const isCover = editing.cover_url === photo.webp_url;
                    return (
                      <div
                        key={photo.id}
                        className={`group relative border overflow-hidden bg-ink/5 ${
                          checked ? "border-trail ring-2 ring-trail/40" : "border-ink/10"
                        }`}
                      >
                        <div className="aspect-[4/3] overflow-hidden bg-ink flex items-center justify-center">
                          <img
                            src={photo.webp_url}
                            alt={photo.filename}
                            loading="lazy"
                            decoding="async"
                            className="w-full h-full object-contain"
                          />
                        </div>

                        <button
                          type="button"
                          onClick={() =>
                            setSelectedPhotoIds((prev) =>
                              prev.includes(photo.id)
                                ? prev.filter((id) => id !== photo.id)
                                : [...prev, photo.id],
                            )
                          }
                          aria-label={`Selectează ${photo.filename}`}
                          className={`absolute top-2 left-2 w-6 h-6 flex items-center justify-center border transition-colors ${
                            checked
                              ? "bg-trail border-trail text-paper"
                              : "bg-ink/60 border-paper/60 text-transparent hover:border-paper"
                          }`}
                        >
                          <Check className="w-3.5 h-3.5" />
                        </button>

                        {isCover && (
                          <span className="absolute top-2 right-2 bg-gold text-ink font-mono text-[9px] font-bold uppercase px-1.5 py-0.5">
                            Copertă
                          </span>
                        )}

                        <div className="p-2 bg-white flex items-center justify-between gap-1 text-[10px]">
                          <span className="font-mono text-ink/65 truncate" title={photo.filename}>
                            {fmtSize(photo.original_size) || photo.filename}
                          </span>
                          <div className="flex items-center gap-1 shrink-0">
                            {!isCover && (
                              <button
                                type="button"
                                onClick={() => handleSetPhotoAsCover(photo)}
                                title="Setează ca copertă"
                                className="p-1 text-ink/45 hover:text-gold transition-colors"
                              >
                                <Star className="w-3.5 h-3.5" />
                              </button>
                            )}
                            <button
                              type="button"
                              onClick={() => handleDeletePhoto(photo.id)}
                              title="Șterge poza"
                              className="p-1 text-ink/45 hover:text-trail transition-colors"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
