import { AlertCircle, CheckCircle2, HardDrive, Loader2 } from "lucide-react";
import { formatSaveTime } from "./useDraftAutosave.js";

export default function AutosaveStatusBadge({ state }) {
  if (!state || state.status === "idle") return null;

  if (state.status === "pending") {
    return (
      <span className="inline-flex items-center gap-1.5 text-xs font-mono text-mist">
        <span className="w-2 h-2 rounded-full bg-gold animate-pulse" />
        Modificări nesalvate…
      </span>
    );
  }

  if (state.status === "saving") {
    return (
      <span className="inline-flex items-center gap-1.5 text-xs font-mono text-ink/70">
        <Loader2 className="w-3.5 h-3.5 animate-spin text-trail" />
        Se salvează ciorna…
      </span>
    );
  }

  if (state.status === "saved") {
    return (
      <span className="inline-flex items-center gap-1.5 text-xs font-mono text-moss">
        <CheckCircle2 className="w-3.5 h-3.5" />
        Ciornă salvată automat la {formatSaveTime(state.savedAt)}
      </span>
    );
  }

  if (state.status === "local") {
    return (
      <span className="inline-flex items-center gap-1.5 text-xs font-mono text-ink/70">
        <HardDrive className="w-3.5 h-3.5 text-gold" />
        {state.message || `Salvat local la ${formatSaveTime(state.savedAt)}`}
      </span>
    );
  }

  if (state.status === "error") {
    return (
      <span className="inline-flex items-center gap-1.5 text-xs font-mono text-trail">
        <AlertCircle className="w-3.5 h-3.5" />
        {state.message}
      </span>
    );
  }

  return null;
}
