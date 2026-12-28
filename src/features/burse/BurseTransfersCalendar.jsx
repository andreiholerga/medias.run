import { Calendar, CheckCircle2 } from "lucide-react";
import {
  DEFAULT_BURSE_PROGRESS,
  MONTH_LABELS_RO,
  formatLei,
  normalizeMonthlyTransfers,
} from "./useBurseProgress.js";

export default function BurseTransfersCalendar({
  year = DEFAULT_BURSE_PROGRESS.transfer_year,
  transferGoal = DEFAULT_BURSE_PROGRESS.transfer_goal,
  monthlyTransfers = DEFAULT_BURSE_PROGRESS.monthly_transfers,
  className = "",
}) {
  const months = normalizeMonthlyTransfers(monthlyTransfers);
  const safeGoal = Math.max(1, Number(transferGoal) || DEFAULT_BURSE_PROGRESS.transfer_goal);
  const totalTransferred =
    Math.round(months.reduce((sum, v) => sum + (Number(v) || 0), 0) * 100) / 100;
  const completedCount = months.filter((v) => v > 0).length;
  const rawPercent = (totalTransferred / safeGoal) * 100;
  const barPercent = Math.min(100, Math.max(0, rawPercent));
  const reached = totalTransferred >= safeGoal;

  const percentLabel = new Intl.NumberFormat("ro-RO", {
    minimumFractionDigits: rawPercent > 0 && rawPercent < 100 && !Number.isInteger(rawPercent) ? 2 : 0,
    maximumFractionDigits: 2,
  }).format(rawPercent);

  return (
    <div
      className={`border border-ink/15 border-l-4 border-l-emerald-600 bg-white text-ink p-6 md:p-8 ${className}`}
    >
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
        <div>
          <span className="inline-flex items-center gap-1.5 font-mono text-xs font-bold uppercase tracking-[0.2em] text-emerald-700">
            <Calendar className="w-3.5 h-3.5" />
            Transparență lunară
          </span>
          <h2 className="font-display text-2xl md:text-3xl font-black uppercase text-ink mt-1 leading-tight">
            Calendarul transferurilor – {year}
          </h2>
        </div>

        <span
          className={`font-mono text-xs font-bold uppercase tracking-wider px-2.5 py-1 ${
            completedCount > 0
              ? "bg-emerald-600/15 text-emerald-700"
              : "bg-ink/5 text-ink/60"
          }`}
        >
          {completedCount} / 12 luni transferate
        </span>
      </div>

      {/* 12-Month Grid: 3x4 on mobile (matching reference), 4x3 on sm, 6x2 on md+ */}
      <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 gap-2.5 sm:gap-3">
        {MONTH_LABELS_RO.map((label, idx) => {
          const amount = months[idx] || 0;
          const isPaid = amount > 0;
          return (
            <div
              key={label}
              className={`rounded-lg border px-2.5 py-3.5 flex flex-col items-center justify-center text-center transition-colors ${
                isPaid
                  ? "bg-emerald-50 border-emerald-300/90"
                  : "bg-paper/65 border-ink/10"
              }`}
            >
              <span
                className={`font-display text-base sm:text-lg font-black tracking-wide leading-none ${
                  isPaid ? "text-emerald-950" : "text-ink/75"
                }`}
              >
                {label}
              </span>

              <div className="my-2">
                {isPaid ? (
                  <CheckCircle2
                    className="w-5 h-5 text-emerald-600"
                    aria-label="Transfer confirmat"
                  />
                ) : (
                  <Calendar className="w-4 h-4 text-ink/30" aria-hidden="true" />
                )}
              </div>

              <span
                className={`font-mono text-xs sm:text-[13px] tabular-nums leading-tight ${
                  isPaid ? "font-bold text-emerald-800" : "text-ink/35"
                }`}
              >
                {isPaid ? `${formatLei(amount)} lei` : "—"}
              </span>
            </div>
          );
        })}
      </div>

      {/* Total transferred summary */}
      <div className="border-t border-ink/10 pt-6 mt-6">
        <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1 mb-3">
          <div>
            <p className="font-display text-base md:text-lg font-bold uppercase tracking-wide text-ink/80">
              Total transferat în {year}
            </p>
            <p className="font-mono text-3xl sm:text-4xl font-bold text-emerald-600 tabular-nums mt-1">
              {formatLei(totalTransferred)}{" "}
              <span className="font-display text-xl sm:text-2xl font-black uppercase">LEI</span>
            </p>
          </div>
          {reached && (
            <span className="font-mono text-xs font-bold uppercase tracking-wider px-2.5 py-1 bg-emerald-600/15 text-emerald-700">
              Obiectiv anual atins!
            </span>
          )}
        </div>

        <div
          className="relative h-3.5 md:h-4 w-full overflow-hidden rounded-full bg-ink/10"
          role="progressbar"
          aria-valuenow={Math.round(totalTransferred)}
          aria-valuemin={0}
          aria-valuemax={Math.round(safeGoal)}
          aria-label={`Total transferat în ${year}: ${formatLei(totalTransferred)} lei din ${formatLei(safeGoal)} lei`}
        >
          <div
            className="h-full rounded-full bg-gradient-to-r from-emerald-600 to-emerald-400 transition-all duration-700 ease-out"
            style={{ width: `${barPercent}%` }}
          />
        </div>

        <div className="flex items-center justify-between gap-2 mt-2.5 text-xs sm:text-sm font-mono">
          <span className="text-ink/65">{percentLabel}% din obiectiv</span>
          <span className="font-bold text-ink tabular-nums">{formatLei(safeGoal)} lei</span>
        </div>
      </div>
    </div>
  );
}
