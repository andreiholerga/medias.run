import { useRef, useState } from "react";
import { ImagePlus, Loader2, Trash2 } from "lucide-react";
import { measureImageFile } from "../gallery/watermark.js";

const CHECKER_STYLE = {
  backgroundImage:
    "linear-gradient(45deg, #d6d3cb 25%, transparent 25%), linear-gradient(-45deg, #d6d3cb 25%, transparent 25%), linear-gradient(45deg, transparent 75%, #d6d3cb 75%), linear-gradient(-45deg, transparent 75%, #d6d3cb 75%)",
  backgroundSize: "16px 16px",
  backgroundPosition: "0 0, 0 8px, 8px -8px, -8px 0px",
  backgroundColor: "#eceae4",
};

export default function LogosManager({ logos, loading, onChanged }) {
  const [name, setName] = useState("");
  const [uploading, setUploading] = useState(false);
  const [deletingId, setDeletingId] = useState(null);
  const [error, setError] = useState("");
  const fileRef = useRef(null);

  async function handleFileSelect(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    setError("");
    setUploading(true);
    try {
      const dims = await measureImageFile(file).catch(() => ({ width: 0, height: 0 }));
      const form = new FormData();
      form.append("file", file);
      form.append("name", name.trim() || file.name.replace(/\.[^.]+$/, ""));
      if (dims.width) form.append("width", String(dims.width));
      if (dims.height) form.append("height", String(dims.height));

      const res = await fetch("/api/admin/gallery/logos", {
        method: "POST",
        credentials: "same-origin",
        body: form,
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(json?.error || "Eroare la încărcarea siglei.");
      setName("");
      if (fileRef.current) fileRef.current.value = "";
      onChanged?.();
    } catch (err) {
      setError(err?.message || "Nu am putut încărca sigla.");
    } finally {
      setUploading(false);
    }
  }

  async function handleDelete(logo) {
    if (!window.confirm(`Ștergi sigla „${logo.name}”? Va fi scoasă și din albumele care o folosesc.`)) {
      return;
    }
    setError("");
    setDeletingId(logo.id);
    try {
      const res = await fetch(`/api/admin/gallery/logos/${logo.id}`, {
        method: "DELETE",
        credentials: "same-origin",
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(json?.error || "Nu am putut șterge sigla.");
      onChanged?.();
    } catch (err) {
      setError(err?.message || "Eroare la ștergere.");
    } finally {
      setDeletingId(null);
    }
  }

  return (
    <div className="space-y-6">
      <div className="bg-white border border-ink/10 p-5 md:p-6">
        <h3 className="font-display text-xl font-black uppercase mb-1">Adaugă siglă presetată</h3>
        <p className="text-xs text-ink/65 mb-4">
          Încarcă sigle PNG sau WebP cu fundal transparent (ex: Binderbubi, BRH, MST, sponsori). Le vei
          putea selecta ulterior pe fiecare album pentru aplicare automată peste fotografii.
        </p>

        <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-end">
          <div className="flex-1">
            <label htmlFor="logo-name" className="block font-mono text-[11px] uppercase tracking-wider text-ink/60 mb-1">
              Nume siglă (opțional)
            </label>
            <input
              id="logo-name"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="ex: Binderbubi Run & Hike alb"
              className="w-full border border-ink/20 px-3.5 py-2.5 text-sm text-ink focus:border-trail outline-none"
            />
          </div>

          <div>
            <input
              ref={fileRef}
              type="file"
              accept="image/png,image/webp"
              onChange={handleFileSelect}
              className="hidden"
              id="logo-file-input"
            />
            <label
              htmlFor="logo-file-input"
              className={`inline-flex items-center justify-center gap-2 w-full sm:w-auto bg-trail hover:bg-ink text-paper font-display font-bold uppercase tracking-wide text-xs px-5 py-3 cursor-pointer transition-colors ${
                uploading ? "opacity-60 pointer-events-none" : ""
              }`}
            >
              {uploading ? <Loader2 className="w-4 h-4 animate-spin" /> : <ImagePlus className="w-4 h-4" />}
              {uploading ? "Se încarcă…" : "Încarcă PNG / WebP"}
            </label>
          </div>
        </div>

        {error && (
          <p className="mt-3 text-xs bg-trail/10 border border-trail text-trail px-3 py-2">{error}</p>
        )}
      </div>

      {loading ? (
        <p className="font-mono text-xs text-mist">Se încarcă siglele…</p>
      ) : logos.length === 0 ? (
        <div className="bg-white border border-ink/10 p-10 text-center">
          <p className="font-display text-lg font-bold uppercase text-ink/80">
            Nu ai încă sigle presetate
          </p>
          <p className="text-xs text-ink/60 mt-1">
            Încarcă una sau mai multe sigle transparente mai sus pentru a le folosi pe albume.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
          {logos.map((logo) => (
            <div key={logo.id} className="bg-white border border-ink/10 flex flex-col overflow-hidden">
              <div
                style={CHECKER_STYLE}
                className="h-32 p-4 flex items-center justify-center border-b border-ink/10"
              >
                <img
                  src={logo.image_url}
                  alt={logo.name}
                  className="max-h-full max-w-full object-contain"
                />
              </div>
              <div className="p-3 flex items-center justify-between gap-2">
                <div className="min-w-0">
                  <p className="text-xs font-semibold text-ink truncate" title={logo.name}>
                    {logo.name}
                  </p>
                  {logo.width && logo.height ? (
                    <p className="font-mono text-[10px] text-mist">
                      {logo.width}×{logo.height}px
                    </p>
                  ) : null}
                </div>
                <button
                  type="button"
                  onClick={() => handleDelete(logo)}
                  disabled={deletingId === logo.id}
                  aria-label={`Șterge ${logo.name}`}
                  className="p-1.5 text-ink/45 hover:text-trail transition-colors shrink-0"
                >
                  {deletingId === logo.id ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <Trash2 className="w-4 h-4" />
                  )}
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
