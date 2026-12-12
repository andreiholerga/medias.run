import { useEffect, useState } from "react";
import { Check, ExternalLink, Heart, Plus, Save } from "lucide-react";
import api from "../../services/api.js";
import BurseProgressBar from "../burse/BurseProgressBar.jsx";
import { DEFAULT_BURSE_PROGRESS } from "../burse/useBurseProgress.js";

function parseNum(raw, fallback = 0) {
  const cleaned = String(raw ?? "").replace(/\s+/g, "").replace(",", ".");
  const n = Number(cleaned);
  return Number.isFinite(n) ? n : fallback;
}

export default function BurseManager() {
  const [raisedInput, setRaisedInput] = useState(String(DEFAULT_BURSE_PROGRESS.raised));
  const [goalInput, setGoalInput] = useState(String(DEFAULT_BURSE_PROGRESS.goal));
  const [deltaInput, setDeltaInput] = useState("");
  const [updatedAt, setUpdatedAt] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [savedOk, setSavedOk] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;
    api
      .get("/api/admin/burse-progress")
      .then((res) => {
        if (!cancelled && res) {
          setRaisedInput(String(res.raised ?? DEFAULT_BURSE_PROGRESS.raised));
          setGoalInput(String(res.goal ?? DEFAULT_BURSE_PROGRESS.goal));
          setUpdatedAt(res.updated_at || null);
        }
      })
      .catch((err) => {
        if (!cancelled) setError(err?.message || "Nu am putut încărca datele campaniei.");
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const previewRaised = Math.max(0, parseNum(raisedInput, 0));
  const previewGoal = Math.max(1, parseNum(goalInput, DEFAULT_BURSE_PROGRESS.goal));

  function handleQuickAdd() {
    const delta = parseNum(deltaInput, NaN);
    if (!Number.isFinite(delta) || delta <= 0) return;
    const next = Math.round((previewRaised + delta) * 100) / 100;
    setRaisedInput(String(next));
    setDeltaInput("");
    setSavedOk(false);
  }

  async function handleSave(e) {
    e.preventDefault();
    setError("");
    setSavedOk(false);

    const raised = parseNum(raisedInput, NaN);
    const goal = parseNum(goalInput, NaN);

    if (!Number.isFinite(raised) || raised < 0) {
      setError("Suma strânsă trebuie să fie un număr pozitiv sau 0.");
      return;
    }
    if (!Number.isFinite(goal) || goal <= 0) {
      setError("Obiectivul trebuie să fie un număr mai mare ca 0.");
      return;
    }

    setSaving(true);
    try {
      const res = await api.put("/api/admin/burse-progress", { raised, goal });
      setRaisedInput(String(res.raised));
      setGoalInput(String(res.goal));
      setUpdatedAt(res.updated_at || null);
      setSavedOk(true);
      setTimeout(() => setSavedOk(false), 3000);
    } catch (err) {
      setError(err?.message || "Nu am putut salva modificările.");
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return (
      <div className="py-12 text-center">
        <p className="font-mono text-xs uppercase tracking-[0.2em] text-mist">Se încarcă…</p>
      </div>
    );
  }

  return (
    <div className="max-w-3xl space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <span className="inline-flex items-center gap-1.5 font-mono text-xs uppercase tracking-[0.2em] text-trail">
            <Heart className="w-3.5 h-3.5" />
            Campanie caritabilă
          </span>
          <h2 className="font-display text-2xl md:text-3xl font-black uppercase text-ink mt-1">
            Bursele Specialiștilor — Bară de progres
          </h2>
        </div>
        <a
          href="/bursele-specialistilor"
          target="_blank"
          rel="noreferrer"
          className="inline-flex items-center gap-1.5 border border-ink/20 bg-white px-3.5 py-2 text-xs font-display font-bold uppercase tracking-wide text-ink hover:border-trail hover:text-trail transition-colors"
        >
          Vezi pagina publică
          <ExternalLink className="w-3.5 h-3.5" />
        </a>
      </div>

      {/* Live Preview */}
      <div>
        <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-mist mb-2">
          Previzualizare live
        </p>
        <BurseProgressBar raised={previewRaised} goal={previewGoal} />
      </div>

      {/* Editor form */}
      <form onSubmit={handleSave} className="bg-white border border-ink/15 p-6 space-y-5">
        {error && (
          <div className="bg-trail/10 border border-trail text-trail px-4 py-3 text-sm font-medium">
            {error}
          </div>
        )}

        <div className="grid sm:grid-cols-2 gap-5">
          <div>
            <label
              htmlFor="burse-raised"
              className="block font-display text-xs font-bold uppercase tracking-wider text-ink mb-1.5"
            >
              Suma strânsă (LEI)
            </label>
            <input
              id="burse-raised"
              type="text"
              inputMode="decimal"
              value={raisedInput}
              onChange={(e) => {
                setRaisedInput(e.target.value);
                setSavedOk(false);
              }}
              placeholder="10436"
              className="w-full border border-ink/20 bg-paper/40 px-3.5 py-2.5 font-mono text-base font-bold text-ink focus:outline-none focus:border-trail"
            />
          </div>

          <div>
            <label
              htmlFor="burse-goal"
              className="block font-display text-xs font-bold uppercase tracking-wider text-ink mb-1.5"
            >
              Obiectiv / Goal (LEI)
            </label>
            <input
              id="burse-goal"
              type="text"
              inputMode="decimal"
              value={goalInput}
              onChange={(e) => {
                setGoalInput(e.target.value);
                setSavedOk(false);
              }}
              placeholder="30000"
              className="w-full border border-ink/20 bg-paper/40 px-3.5 py-2.5 font-mono text-base font-bold text-ink focus:outline-none focus:border-trail"
            />
          </div>
        </div>

        {/* Quick add donation helper */}
        <div className="border-t border-ink/10 pt-4">
          <label
            htmlFor="burse-delta"
            className="block font-mono text-[11px] uppercase tracking-wider text-ink/60 mb-2"
          >
            Adaugă rapid o donație nouă la suma curentă (opțional)
          </label>
          <div className="flex flex-wrap gap-2">
            <input
              id="burse-delta"
              type="text"
              inputMode="decimal"
              value={deltaInput}
              onChange={(e) => setDeltaInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault();
                  handleQuickAdd();
                }
              }}
              placeholder="ex: 250"
              className="w-40 border border-ink/20 bg-paper/40 px-3 py-2 font-mono text-sm text-ink focus:outline-none focus:border-trail"
            />
            <button
              type="button"
              onClick={handleQuickAdd}
              className="inline-flex items-center gap-1.5 border border-ink/25 bg-paper px-4 py-2 text-xs font-display font-bold uppercase tracking-wide text-ink hover:bg-ink hover:text-paper transition-colors"
            >
              <Plus className="w-3.5 h-3.5" />
              Adaugă la total
            </button>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4 border-t border-ink/10 pt-4">
          <div className="text-xs font-mono text-ink/55">
            {updatedAt ? `Ultima actualizare: ${updatedAt} UTC` : "Valori inițiale (nesalvate încă în D1)"}
          </div>

          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-2 bg-trail hover:bg-ink disabled:opacity-60 text-paper font-display font-bold uppercase tracking-wide text-xs px-6 py-3 transition-colors"
          >
            {savedOk ? <Check className="w-4 h-4" /> : <Save className="w-4 h-4" />}
            {saving ? "Se salvează…" : savedOk ? "Salvat!" : "Salvează progresul"}
          </button>
        </div>
      </form>
    </div>
  );
}
