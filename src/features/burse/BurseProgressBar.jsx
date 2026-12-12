import { Heart } from "lucide-react";
import { formatLei } from "./useBurseProgress.js";

export default function BurseProgressBar({
  raised = 10436,
  goal = 30000,
  compact = false,
  dark = false,
  className = "",
}) {
  const safeRaised = Math.max(0, Number(raised) || 0);
  const safeGoal = Math.max(1, Number(goal) || 30000);
  const rawPercent = (safeRaised / safeGoal) * 100;
  const barPercent = Math.min(100, Math.max(0, rawPercent));
  const remaining = Math.max(0, safeGoal - safeRaised);
  const reached = safeRaised >= safeGoal;
  const percentLabel = new Intl.NumberFormat("ro-RO", {
    minimumFractionDigits: rawPercent > 0 && rawPercent < 10 ? 1 : 0,
    maximumFractionDigits: 1,
  }).format(rawPercent);

  if (compact) {
    return (
      <div className={className}>
        <div className="flex items-baseline justify-between gap-2 text-xs font-mono mb-1.5">
          <span className={dark ? "text-paper font-bold" : "text-ink font-bold"}>
            {formatLei(safeRaised)} lei
          </span>
          <span className={dark ? "text-paper/65" : "text-ink/60"}>
            din {formatLei(safeGoal)} lei ({percentLabel}%)
          </span>
        </div>
        <div
          className={`h-2 w-full overflow-hidden ${dark ? "bg-paper/15" : "bg-ink/10"}`}
          role="progressbar"
          aria-valuenow={Math.round(safeRaised)}
          aria-valuemin={0}
          aria-valuemax={Math.round(safeGoal)}
          aria-label={`Progres strângere de fonduri: ${formatLei(safeRaised)} lei din ${formatLei(safeGoal)} lei`}
        >
          <div
            className="h-full bg-trail transition-all duration-700 ease-out"
            style={{ width: `${barPercent}%` }}
          />
        </div>
      </div>
    );
  }

  return (
    <div
      className={`border border-ink/15 border-l-4 border-l-trail ${
        dark ? "bg-ink text-paper border-paper/15" : "bg-white text-ink"
      } p-6 md:p-8 ${className}`}
    >
      <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
        <span className="inline-flex items-center gap-1.5 font-mono text-xs font-bold uppercase tracking-[0.2em] text-trail">
          <Heart className="w-3.5 h-3.5" />
          Progres campanie
        </span>
        <span
          className={`font-mono text-xs font-bold uppercase tracking-wider px-2.5 py-1 ${
            reached
              ? "bg-emerald-600/15 text-emerald-700"
              : dark
                ? "bg-trail/25 text-trail-light"
                : "bg-trail/10 text-trail"
          }`}
        >
          {reached ? "Obiectiv atins!" : `${percentLabel}% din obiectiv`}
        </span>
      </div>

      <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-2 mb-4">
        <div>
          <span className="font-mono text-3xl sm:text-4xl md:text-5xl font-bold tabular-nums">
            {formatLei(safeRaised)}
          </span>
          <span className={`font-display text-lg md:text-xl font-bold uppercase ml-2 ${dark ? "text-paper/75" : "text-ink/70"}`}>
            LEI strânși
          </span>
        </div>
        <p className={`font-mono text-sm md:text-base tabular-nums ${dark ? "text-paper/70" : "text-ink/65"}`}>
          Obiectiv:{" "}
          <strong className={dark ? "text-paper" : "text-ink"}>{formatLei(safeGoal)} LEI</strong>
        </p>
      </div>

      <div
        className={`relative h-4 md:h-5 w-full overflow-hidden ${dark ? "bg-paper/15" : "bg-ink/10"}`}
        role="progressbar"
        aria-valuenow={Math.round(safeRaised)}
        aria-valuemin={0}
        aria-valuemax={Math.round(safeGoal)}
        aria-label={`Progres campanie Bursele Specialiștilor: ${formatLei(safeRaised)} lei din ${formatLei(safeGoal)} lei`}
      >
        <div
          className="h-full bg-gradient-to-r from-trail to-trail-light transition-all duration-700 ease-out"
          style={{ width: `${barPercent}%` }}
        />
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 mt-3 text-xs font-mono">
        <span className={dark ? "text-paper/65" : "text-ink/60"}>
          {reached
            ? `Am depășit obiectivul cu ${formatLei(safeRaised - safeGoal)} lei!`
            : `Mai sunt necesari ${formatLei(remaining)} lei până la obiectiv.`}
        </span>
        <span className={dark ? "text-paper/55" : "text-ink/50"}>
          0 lei — {formatLei(safeGoal)} lei
        </span>
      </div>
    </div>
  );
}
