import { useState } from "react";
import { ChevronDown, Download, Mountain } from "lucide-react";
import GpxMap from "../maps/GpxMap.jsx";

const SURFACE_LABEL = { trail: "Trail", road: "Șosea", mixt: "Mixt" };

export default function RouteAccordionList({ routes, accent = "#ff751f" }) {
  const [openId, setOpenId] = useState(null);

  return (
    <ul className="space-y-3">
      {routes.map((route) => {
        const open = openId === route.id;
        const distance = route.km ? `${route.km} km` : route.tag;
        return (
          <li
            key={route.id}
            className="bg-white border border-ink/10 transition-colors"
            style={open ? { borderLeft: `4px solid ${accent}` } : undefined}
          >
            <div className="px-4 py-4">
              <button
                type="button"
                onClick={() => setOpenId(open ? null : route.id)}
                aria-expanded={open}
                className="w-full flex items-center justify-between gap-3 text-left"
              >
                <div>
                  <span className="block font-mono text-[11px] uppercase tracking-wide text-ink/60 mb-0.5">
                    {route.tag}
                    {route.surface ? ` · ${SURFACE_LABEL[route.surface] || route.surface}` : ""}
                  </span>
                  <h3 className="font-display font-bold text-xl uppercase leading-tight text-ink">
                    {route.name}
                  </h3>
                </div>
                <span className="flex items-center gap-3 shrink-0">
                  <span className="font-mono text-sm font-bold" style={{ color: accent }}>
                    {distance}
                  </span>
                  <ChevronDown
                    className={`w-4 h-4 text-ink/50 transition-transform duration-300 ${open ? "rotate-180" : ""}`}
                  />
                </span>
              </button>

              {/* Keep elevation & GPX download link permanently in the mobile DOM for crawlers and quick access */}
              <div className="mt-3 pt-3 border-t border-ink/10 flex flex-wrap items-center justify-between gap-2">
                {route.elevation !== undefined && route.elevation !== null && (
                  <p className="inline-flex items-center gap-1.5 text-xs text-mist font-mono">
                    <Mountain className="w-3.5 h-3.5 text-trail/80" />+{route.elevation} m diferență de nivel
                  </p>
                )}
                {route.gpx && (
                  <a
                    href={route.gpx}
                    download
                    className="inline-flex items-center gap-1.5 bg-ink text-paper text-[11px] font-display font-bold uppercase tracking-wide px-3.5 py-2 hover:bg-trail transition-colors"
                  >
                    <Download className="w-3.5 h-3.5" />
                    Descarcă GPX
                  </a>
                )}
              </div>

              {route.description && (
                <p className="mt-2.5 text-xs text-ink/70 leading-relaxed">{route.description}</p>
              )}
            </div>

            {open && route.gpx && (
              <div className="px-3 pb-3 animate-fadein">
                <GpxMap
                  gpxUrl={route.gpx}
                  title={route.name}
                  accent={accent}
                  heightClass="h-56"
                  showElevation
                />
              </div>
            )}
          </li>
        );
      })}
    </ul>
  );
}
