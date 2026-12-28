import { useEffect, useState } from "react";
import { Calendar, Check, CheckCircle2, ExternalLink, Heart, Plus, RotateCcw, Save } from "lucide-react";
import api from "../../services/api.js";
import BurseProgressBar from "../burse/BurseProgressBar.jsx";
import BurseTransfersCalendar from "../burse/BurseTransfersCalendar.jsx";
import {
  DEFAULT_BURSE_PROGRESS,
  EMPTY_MONTHLY_TRANSFERS,
  MONTH_LABELS_RO,
  formatLei,
  normalizeMonthlyTransfers,
} from "../burse/useBurseProgress.js";

function parseNum(raw, fallback = 0) {
  const cleaned = String(raw ?? "").replace(/\s+/g, "").replace(",", ".");
  if (cleaned === "") return 0;
  const n = Number(cleaned);
  return Number.isFinite(n) ? n : fallback;
}

export default function BurseManager() {
  const [raisedInput, setRaisedInput] = useState(String(DEFAULT_BURSE_PROGRESS.raised));
  const [goalInput, setGoalInput] = useState(String(DEFAULT_BURSE_PROGRESS.goal));
  const [deltaInput, setDeltaInput] = useState("");
  const [transferYearInput, setTransferYearInput] = useState(
    String(DEFAULT_BURSE_PROGRESS.transfer_year),
  );
  const [transferGoalInput, setTransferGoalInput] = useState(
    String(DEFAULT_BURSE_PROGRESS.transfer_goal),
  );
  const [monthInputs, setMonthInputs] = useState(() =>
    EMPTY_MONTHLY_TRANSFERS.map((v) => (v > 0 ? String(v) : "")),
  );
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
          setTransferYearInput(String(res.transfer_year ?? DEFAULT_BURSE_PROGRESS.transfer_year));
          setTransferGoalInput(String(res.transfer_goal ?? DEFAULT_BURSE_PROGRESS.transfer_goal));
          const months = normalizeMonthlyTransfers(res.monthly_transfers);
          setMonthInputs(months.map((v) => (v > 0 ? String(v) : "")));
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
  const previewYear = (() => {
    const y = Number(transferYearInput);
    return Number.isInteger(y) && y >= 2020 && y <= 2100 ? y : DEFAULT_BURSE_PROGRESS.transfer_year;
  })();
  const previewTransferGoal = Math.max(
    1,
    parseNum(transferGoalInput, DEFAULT_BURSE_PROGRESS.transfer_goal),
  );
  const previewMonths = monthInputs.map((v) => Math.max(0, parseNum(v, 0)));
  const previewMonthlyDefault = Math.round((previewTransferGoal / 12) * 100) / 100;

  function handleQuickAdd() {
    const delta = parseNum(deltaInput, NaN);
    if (!Number.isFinite(delta) || delta <= 0) return;
    const next = Math.round((previewRaised + delta) * 100) / 100;
    setRaisedInput(String(next));
    setDeltaInput("");
    setSavedOk(false);
  }

  function updateMonth(idx, val) {
    setMonthInputs((prev) => prev.map((item, i) => (i === idx ? val : item)));
    setSavedOk(false);
  }

  async function handleSave(e) {
    e.preventDefault();
    setError("");
    setSavedOk(false);

    const raised = parseNum(raisedInput, NaN);
    const goal = parseNum(goalInput, NaN);
    const transfer_year = Number(transferYearInput);
    const transfer_goal = parseNum(transferGoalInput, NaN);
    const monthly_transfers = monthInputs.map((raw) => parseNum(raw, NaN));

    if (!Number.isFinite(raised) || raised < 0) {
      setError("Suma strânsă trebuie să fie un număr pozitiv sau 0.");
      return;
    }
    if (!Number.isFinite(goal) || goal <= 0) {
      setError("Obiectivul campaniei trebuie să fie un număr mai mare ca 0.");
      return;
    }
    if (!Number.isInteger(transfer_year) || transfer_year < 2020 || transfer_year > 2100) {
      setError("Anul calendarului trebuie să fie un număr întreg între 2020 și 2100.");
      return;
    }
    if (!Number.isFinite(transfer_goal) || transfer_goal <= 0) {
      setError("Obiectivul anual de transferuri trebuie să fie un număr mai mare ca 0.");
      return;
    }
    const invalidMonthIdx = monthly_transfers.findIndex((n) => !Number.isFinite(n) || n < 0);
    if (invalidMonthIdx !== -1) {
      setError(
        `Suma pentru luna ${MONTH_LABELS_RO[invalidMonthIdx]} trebuie să fie un număr pozitiv sau 0.`,
      );
      return;
    }

    setSaving(true);
    try {
      const res = await api.put("/api/admin/burse-progress", {
        raised,
        goal,
        transfer_year,
        transfer_goal,
        monthly_transfers,
      });
      setRaisedInput(String(res.raised));
      setGoalInput(String(res.goal));
      setTransferYearInput(String(res.transfer_year));
      setTransferGoalInput(String(res.transfer_goal));
      setMonthInputs(
        normalizeMonthlyTransfers(res.monthly_transfers).map((v) => (v > 0 ? String(v) : "")),
      );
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
    <div className="max-w-4xl space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <span className="inline-flex items-center gap-1.5 font-mono text-xs uppercase tracking-[0.2em] text-trail">
            <Heart className="w-3.5 h-3.5" />
            Campanie caritabilă
          </span>
          <h2 className="font-display text-2xl md:text-3xl font-black uppercase text-ink mt-1">
            Bursele Specialiștilor — Progres &amp; Transferuri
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
      <div className="space-y-4">
        <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-mist">
          Previzualizare live
        </p>
        <BurseProgressBar raised={previewRaised} goal={previewGoal} />
        <BurseTransfersCalendar
          year={previewYear}
          transferGoal={previewTransferGoal}
          monthlyTransfers={previewMonths}
        />
      </div>

      {/* Editor form */}
      <form onSubmit={handleSave} className="bg-white border border-ink/15 p-6 space-y-7">
        {error && (
          <div className="bg-trail/10 border border-trail text-trail px-4 py-3 text-sm font-medium">
            {error}
          </div>
        )}

        {/* Section 1: Fonduri colectate */}
        <div className="space-y-4">
          <h3 className="font-display text-sm font-black uppercase tracking-[0.18em] text-trail">
            1. Fonduri colectate
          </h3>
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
                placeholder="10672"
                className="w-full border border-ink/20 bg-paper/40 px-3.5 py-2.5 font-mono text-base font-bold text-ink focus:outline-none focus:border-trail"
              />
            </div>

            <div>
              <label
                htmlFor="burse-goal"
                className="block font-display text-xs font-bold uppercase tracking-wider text-ink mb-1.5"
              >
                Obiectiv strângere fonduri (LEI)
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
          <div className="pt-1">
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
        </div>

        {/* Section 2: Calendarul transferurilor */}
        <div className="border-t border-ink/10 pt-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="inline-flex items-center gap-1.5 font-display text-sm font-black uppercase tracking-[0.18em] text-emerald-700">
              <Calendar className="w-4 h-4" />
              2. Calendarul transferurilor lunare
            </h3>
            <span className="font-mono text-xs text-ink/60">
              Lasă gol sau 0 pentru lunile fără transfer efectuat
            </span>
          </div>

          <div className="grid sm:grid-cols-2 gap-5">
            <div>
              <label
                htmlFor="burse-transfer-year"
                className="block font-display text-xs font-bold uppercase tracking-wider text-ink mb-1.5"
              >
                An calendar
              </label>
              <input
                id="burse-transfer-year"
                type="number"
                min="2020"
                max="2100"
                value={transferYearInput}
                onChange={(e) => {
                  setTransferYearInput(e.target.value);
                  setSavedOk(false);
                }}
                className="w-full border border-ink/20 bg-paper/40 px-3.5 py-2.5 font-mono text-base font-bold text-ink focus:outline-none focus:border-emerald-600"
              />
            </div>

            <div>
              <label
                htmlFor="burse-transfer-goal"
                className="block font-display text-xs font-bold uppercase tracking-wider text-ink mb-1.5"
              >
                Obiectiv anual transferuri (LEI)
              </label>
              <input
                id="burse-transfer-goal"
                type="text"
                inputMode="decimal"
                value={transferGoalInput}
                onChange={(e) => {
                  setTransferGoalInput(e.target.value);
                  setSavedOk(false);
                }}
                placeholder="24000"
                className="w-full border border-ink/20 bg-paper/40 px-3.5 py-2.5 font-mono text-base font-bold text-ink focus:outline-none focus:border-emerald-600"
              />
            </div>
          </div>

          {/* 12 editable month inputs */}
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
            {MONTH_LABELS_RO.map((label, idx) => {
              const rawVal = monthInputs[idx];
              const amount = previewMonths[idx];
              const isPaid = amount > 0;
              return (
                <div
                  key={label}
                  className={`rounded-lg border p-3 transition-colors ${
                    isPaid
                      ? "bg-emerald-50/80 border-emerald-300"
                      : "bg-paper/40 border-ink/15"
                  }`}
                >
                  <div className="flex items-center justify-between gap-1 mb-2">
                    <label
                      htmlFor={`burse-month-${idx}`}
                      className={`inline-flex items-center gap-1 font-display text-sm font-black tracking-wide ${
                        isPaid ? "text-emerald-900" : "text-ink"
                      }`}
                    >
                      {isPaid && <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />}
                      {label}
                    </label>

                    {isPaid ? (
                      <button
                        type="button"
                        onClick={() => updateMonth(idx, "")}
                        title={`Resetează ${label}`}
                        className="inline-flex items-center gap-0.5 font-mono text-[10px] uppercase text-ink/50 hover:text-trail transition-colors"
                      >
                        <RotateCcw className="w-3 h-3" />
                        0
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => updateMonth(idx, String(previewMonthlyDefault))}
                        title={`Completează ${formatLei(previewMonthlyDefault)} lei`}
                        className="font-mono text-[10px] font-bold text-emerald-700 hover:text-emerald-900 bg-emerald-600/10 hover:bg-emerald-600/20 px-1.5 py-0.5 rounded transition-colors"
                      >
                        +{formatLei(previewMonthlyDefault)}
                      </button>
                    )}
                  </div>

                  <div className="relative">
                    <input
                      id={`burse-month-${idx}`}
                      type="text"
                      inputMode="decimal"
                      value={rawVal}
                      onChange={(e) => updateMonth(idx, e.target.value)}
                      placeholder="0"
                      className="w-full border border-ink/20 bg-white pl-2.5 pr-10 py-1.5 font-mono text-sm font-bold text-ink focus:outline-none focus:border-emerald-600"
                    />
                    <span className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 font-mono text-[11px] text-ink/45">
                      lei
                    </span>
                  </div>
                </div>
              );
            })}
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
            {saving ? "Se salvează…" : savedOk ? "Salvat!" : "Salvează modificările"}
          </button>
        </div>
      </form>
    </div>
  );
}
