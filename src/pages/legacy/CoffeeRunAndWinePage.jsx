import { Link } from "react-router-dom";
import { ArrowRight, Download, MapPin } from "lucide-react";
import MiniRouteCard from "../../features/routes/MiniRouteCard.jsx";
import PartnersSection from "../../components/shared/PartnersSection.jsx";
import TopoDivider from "../../components/ui/TopoDivider.jsx";
import { coffeeRunWineRoutes } from "../../features/routes/data/eventRoutes.js";
import { coffeeRunWineOrganizers } from "../../features/events/data/partners.js";
import usePageMeta from "../../utils/usePageMeta.js";
import { STATIC_META } from "../../shared/routeMeta.js";

export default function CoffeeRunAndWinePage() {
  usePageMeta(STATIC_META["/coffeerunandwine"]);

  return (
    <div className="bg-[#b7dce3]">
      <img
        src="/images/evenimente/coffeerunandwine2.webp"
        width={1566}
        height={601}
        alt="Coffee Run & Wine"
        fetchPriority="high"
        decoding="sync"
        className="w-full h-auto aspect-[1566/601] object-cover"
      />

      <section className="max-w-2xl mx-auto px-6 pt-10 pb-10 text-center">
        <span className="inline-block bg-ink text-paper font-mono text-xs font-bold tracking-[0.2em] uppercase px-3 py-1 mb-4">
          Ediție finalizată · 29 August 2026
        </span>
        <h1 className="font-display text-3xl md:text-5xl font-black uppercase mb-3">
          Coffee Run &amp; Wine, <span className="text-trail">Via Medwine Mediaș</span>
        </h1>
        <p className="font-display text-lg font-bold mb-6">
          Taxe ediție: &lt;10 ani Gratuit · 10-17 ani 20 RON · Adulți 70 RON
        </p>

        <div className="flex flex-wrap justify-center gap-3 mb-8">
          <Link
            to="/summertrails"
            className="inline-flex items-center gap-2 bg-trail text-paper text-xs font-display font-bold uppercase tracking-wide px-6 py-3 hover:bg-ink transition-colors"
          >
            Vezi următorul concurs: MST 2027
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
          <a
            href="/declaratii/declaratie_COFFEE_RUN_AND_WINE.doc"
            download
            className="inline-flex items-center gap-2 bg-ink text-paper text-xs font-display font-bold uppercase tracking-wide px-5 py-3 hover:bg-trail transition-colors"
          >
            <Download className="w-3.5 h-3.5" />
            Declarație (arhivă)
          </a>
          <a
            href="/declaratii/declaratie_minori_COFFEE_RUN_AND_WINE.doc"
            download
            className="inline-flex items-center gap-2 bg-ink text-paper text-xs font-display font-bold uppercase tracking-wide px-5 py-3 hover:bg-trail transition-colors"
          >
            <Download className="w-3.5 h-3.5" />
            Declarație Minori (arhivă)
          </a>
          <a
            href="/declaratii/declaratie_minori_cluburi_COFFEE_RUN_AND_WINE.doc"
            download
            className="inline-flex items-center gap-2 bg-ink text-paper text-xs font-display font-bold uppercase tracking-wide px-5 py-3 hover:bg-trail transition-colors"
          >
            <Download className="w-3.5 h-3.5" />
            Declarație Cluburi (arhivă)
          </a>
        </div>

        <p className="inline-flex items-center gap-1.5 font-display text-xl font-bold">
          <MapPin className="w-4 h-4 text-trail" />
          <span className="text-trail">Start:</span> Via Medwine, Mediaș
        </p>
      </section>

      <section className="max-w-3xl mx-auto px-6 py-10 space-y-4 text-ink/75 leading-relaxed">
        <h2 className="font-display text-2xl font-black uppercase text-ink mb-4">
          Despre Coffee Run &amp; Wine<span className="text-trail">.</span>
        </h2>
        <p>Coffee Run &amp; Wine, alergare printre viile Medwine din Mediaș.</p>
        <p>
          Pe 29 august 2026, de la ora 9:30, alergătorii din Mediaș s-au reunit în cadrul Povestea
          Vinului la Mediaș pentru o alergare specială direct printre viile Medwine.
        </p>
        <p>A fost o dimineață cu alergare, voie bună, socializare și o cauză frumoasă.</p>
      </section>

      <section className="max-w-5xl mx-auto px-6 pb-16">
        <h2 className="font-display text-2xl font-black uppercase mb-6">
          Trasee GPX Via Medwine<span className="text-trail">.</span>
        </h2>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {coffeeRunWineRoutes.map((r) => (
            <MiniRouteCard key={r.name} route={r} accent="text-[#AC0000]" />
          ))}
        </div>
      </section>

      <TopoDivider />
      <section className="max-w-5xl mx-auto px-6 pb-16">
        <PartnersSection label="Organizatori" items={coffeeRunWineOrganizers} />
      </section>
    </div>
  );
}
