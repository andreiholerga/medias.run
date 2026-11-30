import { useState } from "react";
import { ChevronDown } from "lucide-react";
import RouteCard from "./RouteCard.jsx";

export default function RouteAccordionList({ routes, accent = "#ff751f" }) {
  const [openId, setOpenId] = useState(null);

  return (
    <ul className="space-y-2.5">
      {routes.map((route) => {
        const open = openId === route.id;
        const distance = route.km ? `${route.km} km` : route.tag;
        return (
          <li
            key={route.id}
            className="bg-white border border-ink/10 transition-colors"
            style={open ? { borderLeft: `4px solid ${accent}` } : undefined}
          >
            <button
              type="button"
              onClick={() => setOpenId(open ? null : route.id)}
              aria-expanded={open}
              className="w-full flex items-center justify-between gap-3 px-4 py-4 text-left"
            >
              <span className="font-display font-bold text-xl uppercase leading-tight">{route.name}</span>
              <span className="flex items-center gap-3 shrink-0">
                <span className="font-mono text-sm font-bold" style={{ color: accent }}>
                  {distance}
                </span>
                <ChevronDown
                  className={`w-4 h-4 text-ink/50 transition-transform duration-300 ${open ? "rotate-180" : ""}`}
                />
              </span>
            </button>
            {open && (
              <div className="p-3 pt-0 animate-fadein">
                <RouteCard route={route} accentHex={accent} />
              </div>
            )}
          </li>
        );
      })}
    </ul>
  );
}
