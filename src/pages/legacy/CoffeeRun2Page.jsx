import { Link } from "react-router-dom";
import { ArrowRight, Download, MapPin } from "lucide-react";
import MiniRouteCard from "../../features/routes/MiniRouteCard.jsx";
import PartnersSection from "../../components/shared/PartnersSection.jsx";
import TopoDivider from "../../components/ui/TopoDivider.jsx";
import { coffeeRunRoutes } from "../../features/routes/data/eventRoutes.js";
import { coffeeRunOrganizers, coffeeRunPartners } from "../../features/events/data/partners.js";
import usePageMeta from "../../utils/usePageMeta.js";
import { STATIC_META } from "../../shared/routeMeta.js";

export default function CoffeeRun2Page() {
  usePageMeta(STATIC_META["/coffeerun2"]);

  return (
    <div className="bg-[#fff0e3]">
      <img
        src="/images/evenimente/coffeerun.webp"
        width={1290}
        height={670}
        alt="Mediaș Coffee Run"
        fetchPriority="high"
        decoding="sync"
        className="w-full h-auto aspect-[1290/670] object-cover"
      />

      <section className="max-w-2xl mx-auto px-6 pt-10 pb-10 text-center">
        <span className="inline-block bg-ink text-paper font-mono text-xs font-bold tracking-[0.2em] uppercase px-3 py-1 mb-4">
          Ediție finalizată · 1 Iunie 2026
        </span>
        <h1 className="font-display text-3xl md:text-5xl font-black uppercase mb-3">
          Mediaș Coffee Run, <span className="text-trail">1 Iunie 2026</span>
        </h1>
        <p className="font-display text-xl font-bold mb-4">Taxă de participare ediție: 30 lei (gratuit sub 14 ani)</p>
        <p className="text-sm text-ink/60 mb-6">
          Start și înscrieri: Bean Roasters Centru (Strada Petőfi Sándor 2) și Coffee CooP
          (Strada Axente Sever 29)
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
            href="/declaratii/declaratie_coffee_run.doc"
            download
            className="inline-flex items-center gap-2 bg-ink text-paper text-xs font-display font-bold uppercase tracking-wide px-5 py-3 hover:bg-trail transition-colors"
          >
            <Download className="w-3.5 h-3.5" />
            Declarație (arhivă)
          </a>
          <a
            href="/declaratii/declaratie_coffeerun_minori.doc"
            download
            className="inline-flex items-center gap-2 bg-ink text-paper text-xs font-display font-bold uppercase tracking-wide px-5 py-3 hover:bg-trail transition-colors"
          >
            <Download className="w-3.5 h-3.5" />
            Declarație Minori (arhivă)
          </a>
        </div>

        <a
          href="https://www.google.com/maps/search/?api=1&query=Strada+Petofi+Sandor+2+Medias"
          target="_blank"
          rel="noreferrer"
          className="inline-flex flex-col items-center hover:opacity-80 transition-opacity"
        >
          <span className="inline-flex items-center gap-1.5 font-display text-xl font-bold">
            <MapPin className="w-4 h-4 text-trail" />
            <span className="text-trail">Start:</span> Bean Roasters Mediaș
          </span>
          <span className="text-ink/60 text-sm">Strada Petőfi Sándor nr. 2</span>
        </a>
      </section>

      <section className="max-w-3xl mx-auto px-6 py-10 space-y-4 text-ink/75 leading-relaxed">
        <h2 className="font-display text-2xl font-black uppercase text-ink mb-4">
          Despre Coffee Run 1 Iunie<span className="text-trail">.</span>
        </h2>
        <p>
          Coffee Run s-a desfășurat în data de <strong className="text-ink">1 iunie 2026</strong> și a
          inclus patru trasee, adaptate diferitelor niveluri de dificultate, desfășurate în zona
          centrală a orașului Mediaș.
        </p>
        <p>
          Inițiativa a adus împreună comunitatea medieșeană pentru un stil de viață activ, implicare
          civică și susținerea performanțelor tinerilor în domeniul tehnologiei.
        </p>
        <p>
          Evenimentul a fost organizat de The Bean Roasters, în parteneriat cu Coffee CooP și Primăria
          Municipiului Mediaș.
        </p>
      </section>

      <section className="max-w-3xl mx-auto px-6 pb-10 space-y-4 text-ink/75 leading-relaxed">
        <h2 className="font-display text-2xl font-black uppercase text-ink mb-4">
          Scopul caritabil al ediției<span className="text-trail">.</span>
        </h2>
        <p>
          Ediția a pus accent pe implicarea comunității în dezvoltarea și susținerea performanței,
          fondurile strânse fiind donate pentru a susține participarea echipei „The Resistance” la
          etapa europeană a competiției FIRST Tech Challenge.
        </p>
        <p>
          Echipa s-a bucurat de susținere din partea colegilor de la Liceul Teoretic „Roth - Oberth”,
          dar și de la alte unități de învățământ medieșene.
        </p>
      </section>

      <section className="max-w-5xl mx-auto px-6 pb-16">
        <h2 className="font-display text-2xl font-black uppercase mb-6">
          Trasee GPX Coffee Run 1 Iunie<span className="text-trail">.</span>
        </h2>
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {coffeeRunRoutes.map((r) => (
            <MiniRouteCard key={r.name} route={r} accent="text-[#AC0000]" />
          ))}
        </div>
      </section>

      <section className="max-w-2xl mx-auto px-6 pb-16 text-center">
        <h2 className="font-display text-2xl font-black uppercase mb-6">
          Susține echipa<span className="text-trail">.</span>
        </h2>
        <a
          href="https://buy.stripe.com/aFa9AU7JNgM67LS3TT1ZS00"
          target="_blank"
          rel="noreferrer"
          className="inline-flex items-center gap-2 bg-trail text-paper font-display font-bold uppercase tracking-wide px-10 py-4 hover:bg-ink transition-colors"
        >
          Donează
        </a>
      </section>

      <TopoDivider />
      <section className="max-w-5xl mx-auto px-6 pb-16">
        <PartnersSection label="Organizatori" items={coffeeRunOrganizers} />
        <PartnersSection label="Parteneri" items={coffeeRunPartners} />
      </section>
    </div>
  );
}
