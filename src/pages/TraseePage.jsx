import { useState } from "react";
import { routes } from "../features/routes/data/routes.js";
import RouteCard from "../features/routes/RouteCard.jsx";
import usePageMeta from "../utils/usePageMeta.js";

const FILTERS = [
  { id: "all", label: "Toate" },
  { id: "trail", label: "Trail" },
  { id: "road", label: "Șosea" },
  { id: "mixt", label: "Mixt" },
];

export default function TraseePage() {
  const [surface, setSurface] = useState("all");

  usePageMeta({
    title: "Trasee de alergare Mediaș | Binderbubi Run & Hike",
    description:
      "Șapte trasee de alergare testate în jurul Mediașului, cu hărți interactive, profil de elevație și fișiere GPX pentru ceas sau telefon.",
  });

  const filtered = surface === "all" ? routes : routes.filter((r) => r.surface === surface);

  return (
    <div className="max-w-6xl mx-auto px-6 md:px-8 py-14 md:py-20">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
        <div>
          <span className="inline-block font-mono text-xs tracking-[0.2em] uppercase text-trail mb-2">
            GPX • Mediaș &amp; Împrejurimi
          </span>
          <h1 className="font-display text-4xl md:text-6xl font-black uppercase leading-none mb-3">
            Trasee <span className="text-trail">Recomandate</span>
          </h1>
          <p className="text-ink/70 max-w-2xl leading-relaxed">
            Șapte trasee testate în jurul Mediașului, de la bucle scurte de oraș la ture de 21 km pe
            Via Transilvanica. Explorează fiecare rută și descarcă fișierul GPX pentru ceas sau telefon.
          </p>
        </div>

        <div className="flex flex-wrap gap-2" role="group" aria-label="Filtrează după suprafață">
          {FILTERS.map((f) => (
            <button
              type="button"
              key={f.id}
              onClick={() => setSurface(f.id)}
              className={`px-4 py-2 font-display font-bold uppercase tracking-wide text-xs border transition-colors ${
                surface === f.id
                  ? "bg-trail text-paper border-trail"
                  : "bg-white text-ink/75 border-ink/15 hover:border-trail"
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>

      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {filtered.map((route) => (
          <RouteCard key={route.id} route={route} />
        ))}
      </div>
    </div>
  );
}
