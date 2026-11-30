import { useState } from "react";
import { Download, Mountain } from "lucide-react";
import GpxMap from "../maps/GpxMap.jsx";

const SURFACE_LABEL = { trail: "Trail", road: "Șosea", mixt: "Mixt" };

export default function RouteCard({ route, accentHex = "#C7361F" }) {
  const [expanded, setExpanded] = useState(false);

  return (
    <article className="group flex flex-col bg-white border border-ink/10 hover:border-trail/60 hover:shadow-md transition-all overflow-hidden">
      <div className="relative">
        {route.gpx ? (
          <GpxMap
            gpxUrl={route.gpx}
            title={route.name}
            accent={accentHex}
            heightClass="h-56"
            showElevation
          />
        ) : (
          <div className="h-56 bg-paper-dim flex items-center justify-center text-xs font-mono text-mist">
            Fără fișier GPX
          </div>
        )}
        {route.surface && (
          <span className="pointer-events-none absolute top-2.5 left-12 z-[400] bg-ink/85 text-paper text-[10px] font-mono px-2 py-0.5 uppercase tracking-wide">
            {SURFACE_LABEL[route.surface] || route.surface}
          </span>
        )}
      </div>

      <div className="p-5 flex flex-col flex-1">
        <span className="font-mono text-xs text-trail tracking-wide mb-1">{route.tag}</span>
        <h3 className="font-display font-bold text-2xl mb-1">{route.name}</h3>
        {route.elevation !== undefined && route.elevation !== null && (
          <p className="inline-flex items-center gap-1.5 text-xs text-mist font-mono mb-3">
            <Mountain className="w-3.5 h-3.5 text-trail/80" />+{route.elevation} m diferență de nivel
          </p>
        )}

        {route.description && (
          <div className="relative mb-4">
            <p
              className={`text-sm text-ink/75 whitespace-pre-line leading-relaxed transition-all ${
                expanded ? "" : "max-h-[4.8em] overflow-hidden"
              }`}
            >
              {route.description}
            </p>
            <button
              type="button"
              onClick={() => setExpanded((v) => !v)}
              className="mt-1.5 text-trail font-semibold text-xs uppercase tracking-wide hover:underline"
            >
              {expanded ? "Arată mai puțin" : "Citește mai mult"}
            </button>
          </div>
        )}

        {route.gpx && (
          <a
            href={route.gpx}
            download
            className="mt-auto inline-flex items-center gap-2 self-start bg-ink text-paper text-xs font-display font-bold uppercase tracking-wide px-5 py-3 hover:bg-trail transition-colors"
          >
            <Download className="w-3.5 h-3.5" />
            Descarcă GPX
          </a>
        )}
      </div>
    </article>
  );
}
