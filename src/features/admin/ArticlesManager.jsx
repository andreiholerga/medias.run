import { useEffect, useState } from "react";
import { ArrowLeft, ExternalLink, ImagePlus, Pencil, Plus, Save, Send, Trash2 } from "lucide-react";
import api from "../../services/api.js";
import RichMarkdownEditor from "./RichMarkdownEditor.jsx";
import { compressImageFile, slugifyClient } from "./imageCompress.js";
import { formatShortDateRo } from "../../utils/formatDate.js";

const CATEGORIES = ["Noutăți", "Evenimente", "Comunitate", "Caritabil", "Trasee"];

const emptyForm = () => ({
  id: null,
  title: "",
  slug: "",
  category: "Noutăți",
  published_at: new Date().toISOString().slice(0, 10),
  excerpt: "",
  cover_url: "",
  content: "",
  status: "draft",
});

export default function ArticlesManager() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const [slugTouched, setSlugTouched] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState(null);

  async function load() {
    setLoading(true);
    try {
      const res = await api.get("/api/admin/articles");
      setItems(res?.items || []);
    } catch (err) {
      setFeedback({ type: "error", text: err?.message || "Nu am putut încărca articolele." });
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, []);

  function startNew() {
    setForm(emptyForm());
    setSlugTouched(false);
    setFeedback(null);
    setEditing(true);
  }

  function startEdit(article) {
    setForm({
      id: article.id,
      title: article.title || "",
      slug: article.slug || "",
      category: article.category || "Noutăți",
      published_at: article.published_at || new Date().toISOString().slice(0, 10),
      excerpt: article.excerpt || "",
      cover_url: article.cover_url || "",
      content: article.content || "",
      status: article.status || "draft",
    });
    setSlugTouched(true);
    setFeedback(null);
    setEditing(true);
  }

  function updateField(key, val) {
    setForm((prev) => {
      const next = { ...prev, [key]: val };
      if (key === "title" && !slugTouched) {
        next.slug = slugifyClient(val);
      }
      return next;
    });
  }

  async function handleCoverUpload(e) {
    const raw = e.target.files?.[0];
    e.target.value = "";
    if (!raw) return;
    setUploading(true);
    setFeedback(null);
    try {
      const file = await compressImageFile(raw);
      const fd = new FormData();
      fd.append("file", file);
      fd.append("kind", "image");
      const res = await api.post("/api/admin/upload", fd);
      updateField("cover_url", res.url);
      setFeedback({ type: "ok", text: `Imagine încărcată (${Math.round(res.size / 1024)} KB, ${res.storage.toUpperCase()}).` });
    } catch (err) {
      setFeedback({ type: "error", text: err?.message || "Eroare la încărcarea imaginii." });
    } finally {
      setUploading(false);
    }
  }

  async function handleSave(targetStatus) {
    setSaving(true);
    setFeedback(null);
    const payload = { ...form, status: targetStatus };
    try {
      if (form.id) {
        await api.put(`/api/admin/articles/${form.id}`, payload);
      } else {
        await api.post("/api/admin/articles", payload);
      }
      await load();
      setEditing(false);
      setFeedback({
        type: "ok",
        text: targetStatus === "published" ? "Articol publicat cu succes!" : "Ciornă salvată!",
      });
    } catch (err) {
      setFeedback({ type: "error", text: err?.message || "Nu am putut salva articolul." });
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(article) {
    if (!window.confirm(`Ștergi definitiv articolul „${article.title}”?`)) return;
    try {
      await api.del(`/api/admin/articles/${article.id}`);
      await load();
      setFeedback({ type: "ok", text: "Articol șters." });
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
            onClick={() => setEditing(false)}
            className="inline-flex items-center gap-1.5 text-sm font-display font-bold uppercase text-ink/70 hover:text-trail"
          >
            <ArrowLeft className="w-4 h-4" />
            Înapoi la listă
          </button>
          <h2 className="font-display text-2xl font-black uppercase">
            {form.id ? "Editează articol" : "Articol nou"}
          </h2>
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

        <div className="bg-white border border-ink/10 p-6 md:p-8 space-y-5">
          <div className="grid md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-display font-bold uppercase tracking-wider text-ink/70 mb-1.5">
                Titlu *
              </label>
              <input
                type="text"
                value={form.title}
                onChange={(e) => updateField("title", e.target.value)}
                placeholder="Ex: Povestea alergării de sâmbătă pe Via Transilvanica"
                className="w-full border border-ink/20 px-3.5 py-2.5 text-sm focus:border-trail outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-display font-bold uppercase tracking-wider text-ink/70 mb-1.5">
                Adresă URL (slug) *
              </label>
              <input
                type="text"
                value={form.slug}
                onChange={(e) => {
                  setSlugTouched(true);
                  updateField("slug", slugifyClient(e.target.value));
                }}
                placeholder="povestea-alergarii-via-transilvanica"
                className="w-full border border-ink/20 px-3.5 py-2.5 text-sm font-mono focus:border-trail outline-none"
              />
            </div>
          </div>

          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-display font-bold uppercase tracking-wider text-ink/70 mb-1.5">
                Categorie
              </label>
              <select
                value={form.category}
                onChange={(e) => updateField("category", e.target.value)}
                className="w-full border border-ink/20 px-3.5 py-2.5 text-sm bg-white focus:border-trail outline-none"
              >
                {CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-display font-bold uppercase tracking-wider text-ink/70 mb-1.5">
                Data publicării
              </label>
              <input
                type="date"
                value={form.published_at}
                onChange={(e) => updateField("published_at", e.target.value)}
                className="w-full border border-ink/20 px-3.5 py-2.5 text-sm focus:border-trail outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-display font-bold uppercase tracking-wider text-ink/70 mb-1.5">
              Rezumat scurt (apare pe card și în Google)
            </label>
            <textarea
              rows={2}
              value={form.excerpt}
              onChange={(e) => updateField("excerpt", e.target.value)}
              placeholder="1-2 propoziții despre ce conține articolul..."
              className="w-full border border-ink/20 px-3.5 py-2.5 text-sm focus:border-trail outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-display font-bold uppercase tracking-wider text-ink/70 mb-1.5">
              Imagine Cover
            </label>
            <div className="flex flex-wrap items-center gap-3">
              <label className="inline-flex items-center gap-2 bg-ink text-paper px-4 py-2.5 text-xs font-display font-bold uppercase tracking-wide cursor-pointer hover:bg-trail transition-colors">
                <ImagePlus className="w-4 h-4" />
                {uploading ? "Se încarcă…" : "Încarcă imagine"}
                <input
                  type="file"
                  accept="image/webp,image/jpeg,image/png,image/avif"
                  onChange={handleCoverUpload}
                  disabled={uploading}
                  className="hidden"
                />
              </label>
              <input
                type="text"
                value={form.cover_url}
                onChange={(e) => updateField("cover_url", e.target.value)}
                placeholder="sau lipește un URL de imagine..."
                className="flex-1 min-w-[200px] border border-ink/20 px-3.5 py-2.5 text-xs font-mono focus:border-trail outline-none"
              />
            </div>
            {form.cover_url && (
              <img
                src={form.cover_url}
                alt="Previzualizare cover"
                className="mt-3 max-h-48 border border-ink/10 object-cover"
              />
            )}
          </div>

          <RichMarkdownEditor
            label="Conținut articol *"
            value={form.content}
            onChange={(val) => updateField("content", val)}
            placeholder="Scrie articolul aici. Folosește bara de mai sus pentru titluri, bold, liste sau link-uri..."
            rows={12}
          />

          <div className="flex flex-wrap items-center justify-end gap-3 pt-4 border-t border-ink/10">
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
              {saving ? "Se salvează…" : "Publică Articol"}
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-2xl md:text-3xl font-black uppercase">Articole &amp; Noutăți</h2>
          <p className="text-sm text-ink/60">Publică noutăți fără cod, direct pe pagina /articole.</p>
        </div>
        <button
          type="button"
          onClick={startNew}
          className="inline-flex items-center gap-2 bg-trail text-paper px-5 py-3 font-display font-bold uppercase tracking-wide text-xs hover:bg-ink transition-colors"
        >
          <Plus className="w-4 h-4" />
          Articol nou
        </button>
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

      {loading ? (
        <p className="text-sm text-mist font-mono">Se încarcă articolele…</p>
      ) : items.length === 0 ? (
        <div className="bg-white border border-ink/10 p-10 text-center">
          <p className="font-display text-xl font-bold uppercase mb-2">Nu există articole încă</p>
          <p className="text-sm text-ink/65 mb-5">Apasă butonul de mai sus pentru a scrie primul articol.</p>
        </div>
      ) : (
        <div className="bg-white border border-ink/10 divide-y divide-ink/10">
          {items.map((a) => (
            <div key={a.id} className="p-4 md:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2 mb-1">
                  <span
                    className={`font-mono text-[10px] font-bold uppercase px-2 py-0.5 ${
                      a.status === "published"
                        ? "bg-moss/15 text-moss"
                        : "bg-gold/25 text-ink"
                    }`}
                  >
                    {a.status === "published" ? "Publicat" : "Ciornă"}
                  </span>
                  <span className="font-mono text-xs text-trail">{a.category}</span>
                  <span className="font-mono text-xs text-mist">· {formatShortDateRo(a.published_at)}</span>
                </div>
                <p className="font-display font-bold text-xl uppercase truncate">{a.title}</p>
                <p className="font-mono text-xs text-ink/50 truncate">/articole/{a.slug}</p>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                {a.status === "published" && (
                  <a
                    href={`/articole/${a.slug}`}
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
                  onClick={() => startEdit(a)}
                  className="inline-flex items-center gap-1.5 border border-ink/15 px-3 py-2 text-xs font-display font-bold uppercase hover:border-ink hover:bg-ink hover:text-paper transition-colors"
                >
                  <Pencil className="w-3.5 h-3.5" />
                  Editează
                </button>
                <button
                  type="button"
                  onClick={() => handleDelete(a)}
                  aria-label="Șterge articol"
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
