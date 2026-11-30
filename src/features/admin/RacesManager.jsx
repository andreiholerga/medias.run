import { useEffect, useRef, useState } from "react";
import {
  ArrowLeft,
  ExternalLink,
  FileUp,
  History,
  ImagePlus,
  MapPin,
  Pencil,
  Plus,
  Save,
  Send,
  Trash2,
  Upload,
} from "lucide-react";
import api from "../../services/api.js";
import RichMarkdownEditor from "./RichMarkdownEditor.jsx";
import AutosaveStatusBadge from "./AutosaveStatusBadge.jsx";
import GpxMap from "../maps/GpxMap.jsx";
import { parseGpxXml } from "../maps/parseGpx.js";
import { compressImageFile, slugifyClient } from "./imageCompress.js";
import {
  clearLocalDraft,
  formatSaveTime,
  listLocalDrafts,
  readLocalDraft,
  useDraftAutosave,
} from "./useDraftAutosave.js";
import { formatShortDateRo } from "../../utils/formatDate.js";

const ACCENT_PRESETS = ["#C7361F", "#ff751f", "#4B5D45", "#AC0000", "#1E40AF"];

const emptyRace = () => ({
  id: null,
  title: "",
  slug: "",
  eyebrow: "Mediaș",
  event_date: "",
  date_label: "",
  location: "",
  location_url: "",
  summary: "",
  description: "",
  rules: "",
  rules_pdf_url: "",
  register_url: "",
  cover_url: "",
  accent_color: "#C7361F",
  status: "draft",
  routes: [],
});

const emptyRoute = () => ({
  _key: crypto.randomUUID(),
  name: "",
  distance_km: "",
  elevation_m: "",
  surface: "trail",
  description: "",
  gpx_url: "",
  _gpxText: "",
});

function stripGpxTextForStorage(raceForm) {
  return {
    ...raceForm,
    routes: (raceForm.routes || []).map(({ _gpxText, ...rest }) => rest),
  };
}

export default function RacesManager() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState(emptyRace);
  const [dirty, setDirty] = useState(false);
  const [slugTouched, setSlugTouched] = useState(false);
  const [busyKey, setBusyKey] = useState(null);
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState(null);
  const [localDrafts, setLocalDrafts] = useState(() => listLocalDrafts("race"));
  const editVersionRef = useRef(0);

  function refreshLocalDrafts() {
    setLocalDrafts(listLocalDrafts("race"));
  }

  async function load() {
    setLoading(true);
    try {
      const res = await api.get("/api/admin/races");
      setItems(res?.items || []);
    } catch (err) {
      setFeedback({ type: "error", text: err?.message || "Nu am putut încărca concursurile." });
    } finally {
      setLoading(false);
      refreshLocalDrafts();
    }
  }

  useEffect(() => {
    load();
  }, []);

  const canServerSave = Boolean(form.title.trim() && (form.slug.trim() || slugifyClient(form.title)));

  const { autosaveState } = useDraftAutosave({
    entity: "race",
    active: editing,
    form,
    dirty,
    canServerSave,
    serializeForLocal: stripGpxTextForStorage,
    onServerSave: async (snapshot) => {
      const snapVersion = editVersionRef.current;
      const baseSlug = slugifyClient(snapshot.slug || snapshot.title);
      const payload = {
        ...snapshot,
        slug: baseSlug,
        status: "draft",
        routes: (snapshot.routes || []).map(({ _key, _gpxText, ...rest }) => rest),
      };

      if (snapshot.id) {
        const res = await api.put(`/api/admin/races/${snapshot.id}`, payload);
        clearLocalDraft("race", snapshot.id);
        if (editVersionRef.current === snapVersion) {
          setDirty(false);
        }
        return res;
      }

      let res;
      try {
        res = await api.post("/api/admin/races", payload);
      } catch (err) {
        if (err?.status === 409) {
          const uniqueSlug = `${baseSlug}-${Math.random().toString(36).slice(2, 6)}`;
          res = await api.post("/api/admin/races", { ...payload, slug: uniqueSlug });
        } else {
          throw err;
        }
      }

      clearLocalDraft("race", null);
      if (res?.item?.id) {
        setSlugTouched(true);
        setForm((prev) => ({
          ...prev,
          id: res.item.id,
          slug: res.item.slug,
          status: "draft",
        }));
      }
      if (editVersionRef.current === snapVersion) {
        setDirty(false);
      }
      return res;
    },
  });

  function startNew() {
    const saved = readLocalDraft("race", null);
    if (saved?.data) {
      setForm({
        ...emptyRace(),
        ...saved.data,
        id: null,
        routes: (saved.data.routes || []).map((r) => ({
          ...emptyRoute(),
          ...r,
          _key: r._key || crypto.randomUUID(),
          _gpxText: "",
        })),
      });
      setDirty(true);
      setSlugTouched(Boolean(saved.data.slug));
      setFeedback({ type: "ok", text: "Am restaurat automat ciorna nesalvată local." });
    } else {
      setForm(emptyRace());
      setDirty(false);
      setSlugTouched(false);
      setFeedback(null);
    }
    setEditing(true);
  }

  function startEdit(race) {
    const saved = readLocalDraft("race", race.id);
    if (saved?.data) {
      setForm({
        ...emptyRace(),
        ...saved.data,
        id: race.id,
        routes: (saved.data.routes || []).map((r) => ({
          ...emptyRoute(),
          ...r,
          _key: r._key || String(r.id || crypto.randomUUID()),
          _gpxText: "",
        })),
      });
      setDirty(true);
      setFeedback({ type: "ok", text: "Am restaurat modificările nesalvate local pentru acest concurs." });
    } else {
      setForm({
        id: race.id,
        title: race.title || "",
        slug: race.slug || "",
        eyebrow: race.eyebrow || "Mediaș",
        event_date: race.event_date || "",
        date_label: race.date_label || "",
        location: race.location || "",
        location_url: race.location_url || "",
        summary: race.summary || "",
        description: race.description || "",
        rules: race.rules || "",
        rules_pdf_url: race.rules_pdf_url || "",
        register_url: race.register_url || "",
        cover_url: race.cover_url || "",
        accent_color: race.accent_color || "#C7361F",
        status: race.status || "draft",
        routes: (race.routes || []).map((r) => ({
          _key: String(r.id || crypto.randomUUID()),
          name: r.name || "",
          distance_km: r.distance_km ?? "",
          elevation_m: r.elevation_m ?? "",
          surface: r.surface || "trail",
          description: r.description || "",
          gpx_url: r.gpx_url || "",
          _gpxText: "",
        })),
      });
      setDirty(false);
      setFeedback(null);
    }
    setSlugTouched(true);
    setEditing(true);
  }

  function restoreLocalDraft(draft) {
    const id = draft.id === "new" ? null : Number(draft.id);
    setForm({
      ...emptyRace(),
      ...draft.data,
      id: Number.isFinite(id) ? id : null,
      routes: (draft.data?.routes || []).map((r) => ({
        ...emptyRoute(),
        ...r,
        _key: r._key || String(r.id || crypto.randomUUID()),
        _gpxText: "",
      })),
    });
    setSlugTouched(Boolean(draft.data?.slug));
    setDirty(true);
    setFeedback({ type: "ok", text: "Ciornă locală restaurată." });
    setEditing(true);
  }

  function discardLocalDraft(draft) {
    clearLocalDraft("race", draft.id === "new" ? null : draft.id);
    refreshLocalDrafts();
  }

  function closeEditor() {
    setEditing(false);
    load();
  }

  function updateField(key, val) {
    editVersionRef.current += 1;
    setDirty(true);
    setForm((prev) => {
      const next = { ...prev, [key]: val };
      if (key === "title" && !slugTouched) {
        next.slug = slugifyClient(val);
      }
      return next;
    });
  }

  function updateRoute(routeKey, patch) {
    editVersionRef.current += 1;
    setDirty(true);
    setForm((prev) => ({
      ...prev,
      routes: prev.routes.map((r) => (r._key === routeKey ? { ...r, ...patch } : r)),
    }));
  }

  function addRoute() {
    editVersionRef.current += 1;
    setDirty(true);
    setForm((prev) => ({ ...prev, routes: [...prev.routes, emptyRoute()] }));
  }

  function removeRoute(routeKey) {
    editVersionRef.current += 1;
    setDirty(true);
    setForm((prev) => ({
      ...prev,
      routes: prev.routes.filter((r) => r._key !== routeKey),
    }));
  }

  async function handleFileUpload(e, kind, onDone, keyId) {
    const raw = e.target.files?.[0];
    e.target.value = "";
    if (!raw) return;
    setBusyKey(keyId);
    setFeedback(null);
    try {
      const file = kind === "image" ? await compressImageFile(raw) : raw;
      let parsedGpx = null;
      let gpxText = "";
      if (kind === "gpx") {
        gpxText = await file.text();
        parsedGpx = parseGpxXml(gpxText);
      }
      const fd = new FormData();
      fd.append("file", file);
      fd.append("kind", kind);
      const res = await api.post("/api/admin/upload", fd);
      onDone({ res, parsedGpx, gpxText, filename: raw.name });
      setFeedback({
        type: "ok",
        text: `Fișier încărcat (${Math.round(res.size / 1024)} KB, ${res.storage.toUpperCase()}).`,
      });
    } catch (err) {
      setFeedback({ type: "error", text: err?.message || "Eroare la încărcarea fișierului." });
    } finally {
      setBusyKey(null);
    }
  }

  async function handleSave(targetStatus) {
    setSaving(true);
    setFeedback(null);
    const payload = {
      ...form,
      status: targetStatus,
      routes: form.routes.map(({ _key, _gpxText, ...rest }) => rest),
    };
    try {
      if (form.id) {
        await api.put(`/api/admin/races/${form.id}`, payload);
        clearLocalDraft("race", form.id);
      } else {
        await api.post("/api/admin/races", payload);
        clearLocalDraft("race", null);
      }
      setDirty(false);
      await load();
      setEditing(false);
      setFeedback({
        type: "ok",
        text:
          targetStatus === "published"
            ? "Concurs publicat! Pagina este live și apare automat în secțiunea de evenimente."
            : "Ciornă de concurs salvată!",
      });
    } catch (err) {
      setFeedback({ type: "error", text: err?.message || "Nu am putut salva concursul." });
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(race) {
    if (!window.confirm(`Ștergi definitiv concursul „${race.title}” și traseele asociate?`)) return;
    try {
      await api.del(`/api/admin/races/${race.id}`);
      clearLocalDraft("race", race.id);
      await load();
      setFeedback({ type: "ok", text: "Concurs șters." });
    } catch (err) {
      setFeedback({ type: "error", text: err?.message || "Eroare la ștergere." });
    }
  }

  if (editing) {
    return (
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={closeEditor}
            className="inline-flex items-center gap-1.5 text-sm font-display font-bold uppercase text-ink/70 hover:text-trail"
          >
            <ArrowLeft className="w-4 h-4" />
            Înapoi la concursuri
          </button>

          <div className="flex flex-wrap items-center gap-4">
            <AutosaveStatusBadge state={autosaveState} />
            <h2 className="font-display text-2xl font-black uppercase">
              {form.id ? "Editează concurs" : "Concurs nou"}
            </h2>
          </div>
        </div>

        {feedback && (
          <div
            className={`p-3.5 text-sm border ${
              feedback.type === "error"
                ? "bg-trail/10 border-trail text-trail-dark"
                : "bg-moss/10 border-moss text-moss"
            }`}
          >
            {feedback.text}
          </div>
        )}

        <div className="bg-white border border-ink/10 p-6 md:p-8 space-y-6">
          <div className="grid md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-display font-bold uppercase tracking-wider text-ink/70 mb-1.5">
                Nume concurs *
              </label>
              <input
                type="text"
                value={form.title}
                onChange={(e) => updateField("title", e.target.value)}
                placeholder="Ex: Crosul Primăverii Mediaș 2027"
                className="w-full border border-ink/20 px-3.5 py-2.5 text-sm focus:border-trail outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-display font-bold uppercase tracking-wider text-ink/70 mb-1.5">
                Link pagină (/concurs/...) *
              </label>
              <input
                type="text"
                value={form.slug}
                onChange={(e) => {
                  setSlugTouched(true);
                  updateField("slug", slugifyClient(e.target.value));
                }}
                placeholder="crosul-primaverii-2027"
                className="w-full border border-ink/20 px-3.5 py-2.5 text-sm font-mono focus:border-trail outline-none"
              />
            </div>
          </div>

          <div className="grid sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-display font-bold uppercase tracking-wider text-ink/70 mb-1.5">
                Data &amp; ora start *
              </label>
              <input
                type="datetime-local"
                value={form.event_date}
                onChange={(e) => updateField("event_date", e.target.value)}
                className="w-full border border-ink/20 px-3.5 py-2.5 text-sm focus:border-trail outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-display font-bold uppercase tracking-wider text-ink/70 mb-1.5">
                Text dată pe card (opțional)
              </label>
              <input
                type="text"
                value={form.date_label}
                onChange={(e) => updateField("date_label", e.target.value)}
                placeholder="Ex: 15 MAI 2027"
                className="w-full border border-ink/20 px-3.5 py-2.5 text-sm focus:border-trail outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-display font-bold uppercase tracking-wider text-ink/70 mb-1.5">
                Etichetă / Oraș
              </label>
              <input
                type="text"
                value={form.eyebrow}
                onChange={(e) => updateField("eyebrow", e.target.value)}
                placeholder="Mediaș"
                className="w-full border border-ink/20 px-3.5 py-2.5 text-sm focus:border-trail outline-none"
              />
            </div>
          </div>

          <div className="grid md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-display font-bold uppercase tracking-wider text-ink/70 mb-1.5">
                Locație Start
              </label>
              <input
                type="text"
                value={form.location}
                onChange={(e) => updateField("location", e.target.value)}
                placeholder="Ex: Piața Corneliu Coposu, Mediaș"
                className="w-full border border-ink/20 px-3.5 py-2.5 text-sm focus:border-trail outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-display font-bold uppercase tracking-wider text-ink/70 mb-1.5">
                Link Google Maps (opțional)
              </label>
              <input
                type="url"
                value={form.location_url}
                onChange={(e) => updateField("location_url", e.target.value)}
                placeholder="https://maps.app.goo.gl/..."
                className="w-full border border-ink/20 px-3.5 py-2.5 text-sm font-mono focus:border-trail outline-none"
              />
            </div>
          </div>

          <div className="grid md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-display font-bold uppercase tracking-wider text-ink/70 mb-1.5">
                Link formular înscriere
              </label>
              <input
                type="url"
                value={form.register_url}
                onChange={(e) => updateField("register_url", e.target.value)}
                placeholder="https://..."
                className="w-full border border-ink/20 px-3.5 py-2.5 text-sm font-mono focus:border-trail outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-display font-bold uppercase tracking-wider text-ink/70 mb-1.5">
                Culoare accent pagină &amp; traseu
              </label>
              <div className="flex items-center gap-2">
                {ACCENT_PRESETS.map((hex) => (
                  <button
                    key={hex}
                    type="button"
                    onClick={() => updateField("accent_color", hex)}
                    aria-label={`Culoare ${hex}`}
                    className={`w-8 h-8 border-2 ${
                      form.accent_color === hex ? "border-ink scale-110" : "border-transparent"
                    }`}
                    style={{ backgroundColor: hex }}
                  />
                ))}
                <input
                  type="color"
                  value={form.accent_color}
                  onChange={(e) => updateField("accent_color", e.target.value)}
                  className="w-9 h-9 border border-ink/20 cursor-pointer"
                />
              </div>
            </div>
          </div>

          <div>
            <label className="block text-xs font-display font-bold uppercase tracking-wider text-ink/70 mb-1.5">
              Afiș / Imagine Cover
            </label>
            <div className="flex flex-wrap items-center gap-3">
              <label className="inline-flex items-center gap-2 bg-ink text-paper px-4 py-2.5 text-xs font-display font-bold uppercase tracking-wide cursor-pointer hover:bg-trail transition-colors">
                <ImagePlus className="w-4 h-4" />
                {busyKey === "cover" ? "Se încarcă…" : "Încarcă afiș"}
                <input
                  type="file"
                  accept="image/webp,image/jpeg,image/png,image/avif"
                  disabled={busyKey === "cover"}
                  onChange={(e) =>
                    handleFileUpload(e, "image", ({ res }) => updateField("cover_url", res.url), "cover")
                  }
                  className="hidden"
                />
              </label>
              <input
                type="text"
                value={form.cover_url}
                onChange={(e) => updateField("cover_url", e.target.value)}
                placeholder="sau URL imagine..."
                className="flex-1 min-w-[200px] border border-ink/20 px-3.5 py-2.5 text-xs font-mono focus:border-trail outline-none"
              />
            </div>
            {form.cover_url && (
              <img src={form.cover_url} alt="Afiș concurs" className="mt-3 max-h-48 border border-ink/10 object-cover" />
            )}
          </div>

          <div>
            <label className="block text-xs font-display font-bold uppercase tracking-wider text-ink/70 mb-1.5">
              Rezumat scurt
            </label>
            <textarea
              rows={2}
              value={form.summary}
              onChange={(e) => updateField("summary", e.target.value)}
              placeholder="Descriere scurtă care apare în antetul concursului..."
              className="w-full border border-ink/20 px-3.5 py-2.5 text-sm whitespace-pre-wrap break-words focus:border-trail outline-none"
            />
          </div>

          <RichMarkdownEditor
            label="Descriere detaliată eveniment"
            value={form.description}
            onChange={(val) => updateField("description", val)}
            placeholder="Povestea concursului, program, taxe, cauză caritabilă..."
            rows={8}
          />

          <div className="space-y-3">
            <RichMarkdownEditor
              label="Regulament"
              value={form.rules}
              onChange={(val) => updateField("rules", val)}
              placeholder="Reguli de participare, echipament obligatoriu, condiții de siguranță..."
              rows={8}
            />
            <div className="flex flex-wrap items-center gap-3">
              <label className="inline-flex items-center gap-2 border border-ink/20 bg-paper/60 px-4 py-2 text-xs font-display font-bold uppercase cursor-pointer hover:border-trail">
                <FileUp className="w-4 h-4 text-trail" />
                {busyKey === "pdf" ? "Se încarcă PDF…" : "Atașează Regulament PDF (opțional)"}
                <input
                  type="file"
                  accept="application/pdf,.pdf"
                  disabled={busyKey === "pdf"}
                  onChange={(e) =>
                    handleFileUpload(e, "pdf", ({ res }) => updateField("rules_pdf_url", res.url), "pdf")
                  }
                  className="hidden"
                />
              </label>
              {form.rules_pdf_url && (
                <span className="text-xs font-mono text-moss">PDF atașat: {form.rules_pdf_url}</span>
              )}
            </div>
          </div>

          {/* TRASEE GPX */}
          <div className="border-t border-ink/10 pt-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h3 className="font-display text-xl font-black uppercase">
                  Trasee GPX pentru Harta Interactivă
                </h3>
                <p className="text-xs text-ink/60">
                  Încarcă unul sau mai multe fișiere .gpx — distanța, elevația și harta se generează automat.
                </p>
              </div>
              <button
                type="button"
                onClick={addRoute}
                className="inline-flex items-center gap-1.5 bg-ink text-paper px-4 py-2.5 text-xs font-display font-bold uppercase hover:bg-trail transition-colors"
              >
                <Plus className="w-4 h-4" />
                Adaugă traseu GPX
              </button>
            </div>

            {form.routes.length === 0 && (
              <p className="text-sm text-mist bg-paper/50 border border-dashed border-ink/15 p-5 text-center">
                Niciun traseu adăugat încă. Apasă „Adaugă traseu GPX” pentru a încărca fișiere .gpx.
              </p>
            )}

            <div className="space-y-5">
              {form.routes.map((rt, idx) => (
                <div key={rt._key} className="border border-ink/15 bg-paper/40 p-5 space-y-4">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-xs font-bold uppercase text-trail">
                      Traseu #{idx + 1}
                    </span>
                    <button
                      type="button"
                      onClick={() => removeRoute(rt._key)}
                      className="inline-flex items-center gap-1 text-xs text-trail hover:underline"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      Elimină
                    </button>
                  </div>

                  <div className="flex flex-wrap items-center gap-3">
                    <label className="inline-flex items-center gap-2 bg-trail text-paper px-4 py-2.5 text-xs font-display font-bold uppercase cursor-pointer hover:bg-ink transition-colors">
                      <Upload className="w-4 h-4" />
                      {busyKey === rt._key ? "Se încarcă .gpx…" : rt.gpx_url ? "Înlocuiește .gpx" : "Încarcă fișier .gpx"}
                      <input
                        type="file"
                        accept=".gpx,application/gpx+xml,application/xml,text/xml"
                        disabled={busyKey === rt._key}
                        onChange={(e) =>
                          handleFileUpload(
                            e,
                            "gpx",
                            ({ res, parsedGpx, gpxText, filename }) => {
                              updateRoute(rt._key, {
                                gpx_url: res.url,
                                _gpxText: gpxText,
                                name: rt.name || parsedGpx?.name || filename.replace(/\.gpx$/i, ""),
                                distance_km: parsedGpx?.distanceKm ?? rt.distance_km,
                                elevation_m: parsedGpx?.elevationGainM ?? rt.elevation_m,
                              });
                            },
                            rt._key,
                          )
                        }
                        className="hidden"
                      />
                    </label>
                    {rt.gpx_url && (
                      <span className="font-mono text-xs text-moss truncate max-w-xs">{rt.gpx_url}</span>
                    )}
                  </div>

                  <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3">
                    <input
                      type="text"
                      value={rt.name}
                      onChange={(e) => updateRoute(rt._key, { name: e.target.value })}
                      placeholder="Nume probă (ex: Cros 10K)"
                      className="bg-white border border-ink/20 px-3 py-2 text-sm focus:border-trail outline-none"
                    />
                    <input
                      type="number"
                      step="0.1"
                      value={rt.distance_km}
                      onChange={(e) => updateRoute(rt._key, { distance_km: e.target.value })}
                      placeholder="Distanță (km)"
                      className="bg-white border border-ink/20 px-3 py-2 text-sm font-mono focus:border-trail outline-none"
                    />
                    <input
                      type="number"
                      value={rt.elevation_m}
                      onChange={(e) => updateRoute(rt._key, { elevation_m: e.target.value })}
                      placeholder="Elevație D+ (m)"
                      className="bg-white border border-ink/20 px-3 py-2 text-sm font-mono focus:border-trail outline-none"
                    />
                    <select
                      value={rt.surface}
                      onChange={(e) => updateRoute(rt._key, { surface: e.target.value })}
                      className="bg-white border border-ink/20 px-3 py-2 text-sm focus:border-trail outline-none"
                    >
                      <option value="trail">Trail</option>
                      <option value="road">Șosea</option>
                      <option value="mixt">Mixt</option>
                    </select>
                  </div>

                  <textarea
                    rows={2}
                    value={rt.description}
                    onChange={(e) => updateRoute(rt._key, { description: e.target.value })}
                    placeholder="Detalii opționale despre traseu (puncte de hidratare, teren, recomandări)..."
                    className="w-full bg-white border border-ink/20 px-3 py-2 text-sm whitespace-pre-wrap break-words focus:border-trail outline-none"
                  />

                  {(rt._gpxText || rt.gpx_url) && (
                    <div className="border border-ink/10 overflow-hidden bg-white">
                      <GpxMap
                        gpxText={rt._gpxText || undefined}
                        gpxUrl={!rt._gpxText ? rt.gpx_url : undefined}
                        title={rt.name || `Traseu #${idx + 1}`}
                        accent={form.accent_color}
                        heightClass="h-48"
                        showElevation
                      />
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-ink/10">
            <AutosaveStatusBadge state={autosaveState} />
            <div className="flex flex-wrap items-center gap-3 ml-auto">
              <button
                type="button"
                disabled={saving}
                onClick={() => handleSave("draft")}
                className="inline-flex items-center gap-2 border border-ink/25 px-5 py-3 text-xs font-display font-bold uppercase tracking-wide hover:bg-ink hover:text-paper disabled:opacity-50 transition-colors"
              >
                <Save className="w-4 h-4" />
                Salvează Ciornă
              </button>
              <button
                type="button"
                disabled={saving}
                onClick={() => handleSave("published")}
                className="inline-flex items-center gap-2 bg-trail text-paper px-6 py-3 text-xs font-display font-bold uppercase tracking-wide hover:bg-ink disabled:opacity-50 transition-colors"
              >
                <Send className="w-4 h-4" />
                {saving ? "Se salvează…" : "Publică Concurs"}
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-2xl md:text-3xl font-black uppercase">Concursuri &amp; Evenimente</h2>
          <p className="text-sm text-ink/60">
            Modificările se salvează automat ca ciornă pe măsură ce editezi.
          </p>
        </div>
        <button
          type="button"
          onClick={startNew}
          className="inline-flex items-center gap-2 bg-trail text-paper px-5 py-3 font-display font-bold uppercase tracking-wide text-xs hover:bg-ink transition-colors"
        >
          <Plus className="w-4 h-4" />
          Concurs nou
        </button>
      </div>

      {localDrafts.length > 0 && (
        <div className="bg-gold/15 border border-gold p-4 space-y-2">
          <p className="inline-flex items-center gap-2 text-xs font-display font-bold uppercase tracking-wider text-ink">
            <History className="w-4 h-4 text-trail" />
            Modificări nesalvate recuperabile din browser
          </p>
          {localDrafts.map((d) => (
            <div key={d.key} className="flex flex-wrap items-center justify-between gap-3 text-sm bg-white/80 p-3 border border-ink/10">
              <span className="truncate">
                <strong>{d.data?.title || "Concurs fără titlu"}</strong>{" "}
                <span className="text-xs font-mono text-mist">
                  · salvat local la {formatSaveTime(d.savedAt)}
                </span>
              </span>
              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => restoreLocalDraft(d)}
                  className="bg-ink text-paper px-3 py-1.5 text-xs font-display font-bold uppercase hover:bg-trail transition-colors"
                >
                  Continuă editarea
                </button>
                <button
                  type="button"
                  onClick={() => discardLocalDraft(d)}
                  className="border border-ink/20 px-3 py-1.5 text-xs font-display font-bold uppercase text-ink/70 hover:text-trail transition-colors"
                >
                  Renunță
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {feedback && (
        <div
          className={`p-3.5 text-sm border ${
            feedback.type === "error"
              ? "bg-trail/10 border-trail text-trail-dark"
              : "bg-moss/10 border-moss text-moss"
          }`}
        >
          {feedback.text}
        </div>
      )}

      {loading ? (
        <p className="text-sm text-mist font-mono">Se încarcă concursurile…</p>
      ) : items.length === 0 ? (
        <div className="bg-white border border-ink/10 p-10 text-center">
          <p className="font-display text-xl font-bold uppercase mb-2">Niciun concurs dinamic încă</p>
          <p className="text-sm text-ink/65">
            Concursurile clasice (MST, Coffee Run etc.) rămân active, iar orice concurs nou creat aici va primi automat propria pagină la <code>/concurs/...</code>.
          </p>
        </div>
      ) : (
        <div className="bg-white border border-ink/10 divide-y divide-ink/10">
          {items.map((r) => (
            <div key={r.id} className="p-4 md:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2 mb-1">
                  <span
                    className={`font-mono text-[10px] font-bold uppercase px-2 py-0.5 ${
                      r.status === "published" ? "bg-moss/15 text-moss" : "bg-gold/25 text-ink"
                    }`}
                  >
                    {r.status === "published" ? "Publicat" : "Ciornă"}
                  </span>
                  <span className="font-mono text-xs text-trail">
                    {r.date_label || formatShortDateRo(r.event_date)}
                  </span>
                  <span className="font-mono text-xs text-mist">
                    · {(r.routes || []).length} {(r.routes || []).length === 1 ? "traseu GPX" : "trasee GPX"}
                  </span>
                </div>
                <p className="font-display font-bold text-xl uppercase truncate">{r.title}</p>
                <p className="font-mono text-xs text-ink/50 inline-flex items-center gap-1">
                  <MapPin className="w-3 h-3" />
                  /concurs/{r.slug}
                </p>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                {r.status === "published" && (
                  <a
                    href={`/concurs/${r.slug}`}
                    target="_blank"
                    rel="noreferrer"
                    title="Deschide pagina publică"
                    className="inline-flex items-center justify-center w-9 h-9 border border-ink/15 text-ink/70 hover:border-trail hover:text-trail transition-colors"
                  >
                    <ExternalLink className="w-4 h-4" />
                  </a>
                )}
                <button
                  type="button"
                  onClick={() => startEdit(r)}
                  className="inline-flex items-center gap-1.5 border border-ink/15 px-3 py-2 text-xs font-display font-bold uppercase hover:border-ink hover:bg-ink hover:text-paper transition-colors"
                >
                  <Pencil className="w-3.5 h-3.5" />
                  Editează
                </button>
                <button
                  type="button"
                  onClick={() => handleDelete(r)}
                  aria-label="Șterge concurs"
                  className="inline-flex items-center justify-center w-9 h-9 border border-ink/15 text-trail hover:bg-trail hover:text-paper transition-colors"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
