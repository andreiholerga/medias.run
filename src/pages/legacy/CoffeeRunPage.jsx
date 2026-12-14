import { Link } from "react-router-dom";
import { ArrowRight, Camera, Download, MapPin } from "lucide-react";
import MiniRouteCard from "../../features/routes/MiniRouteCard.jsx";
import PartnersSection from "../../components/shared/PartnersSection.jsx";
import TopoDivider from "../../components/ui/TopoDivider.jsx";
import { coffeeRunRoutes6Dec } from "../../features/routes/data/eventRoutes.js";
import { coffeeRunOrganizers6Dec, coffeeRunPartners6Dec, coffeeRunBeneficiari6Dec } from "../../features/events/data/partners.js";
import usePageMeta from "../../utils/usePageMeta.js";
import { STATIC_META } from "../../shared/routeMeta.js";

export default function CoffeeRunPage() {
  usePageMeta(STATIC_META["/coffeerun"]);

  return (
    <div className="bg-[#ededed]">
      <img
        src="/images/evenimente/coffeerun6dec.webp"
        srcSet="/images/evenimente/coffeerun6dec-800.webp 800w, /images/evenimente/coffeerun6dec.webp 1600w"
        sizes="100vw"
        width={1600}
        height={737}
        alt="Mediaș Coffee Run"
        fetchPriority="high"
        decoding="sync"
        className="w-full h-auto aspect-[1600/737] object-cover bg-[#ededed]"
      />

      <section className="max-w-2xl mx-auto px-6 pt-8 pb-4 text-center">
        <span className="inline-block bg-ink text-paper font-mono text-xs font-bold tracking-[0.2em] uppercase px-3 py-1 mb-4">
          Ediție finalizată · 6 Decembrie 2026
        </span>
        <div className="flex flex-wrap items-center justify-center gap-3">
          <Link
            to="/galerie/medias-coffee-run"
            className="inline-flex items-center justify-center gap-2.5 bg-trail hover:bg-ink text-paper font-display font-bold uppercase tracking-wide text-base md:text-lg px-8 py-4 shadow-md transition-colors"
          >
            <Camera className="w-5 h-5" />
            Vezi pozele de la eveniment
            <ArrowRight className="w-5 h-5" />
          </Link>
          <Link
            to="/summertrails"
            className="inline-flex items-center justify-center gap-2 border-2 border-ink bg-white text-ink hover:bg-ink hover:text-paper font-display font-bold uppercase tracking-wide text-sm px-6 py-4 transition-colors"
          >
            Următorul concurs: MST 2027
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </section>

      <section className="max-w-2xl mx-auto px-6 py-8 text-center">
        <h1 className="font-display text-3xl md:text-5xl font-black uppercase mb-4">
          Mediaș Coffee Run, <span className="text-trail">6 Decembrie 2026</span>
        </h1>
        <div className="inline-grid sm:grid-cols-3 gap-3 my-4 text-center">
          <div className="bg-white border border-ink/10 px-5 py-3">
            <p className="font-mono text-xs text-mist uppercase">Sub 10 ani</p>
            <p className="font-display text-xl font-bold text-trail">Gratuit</p>
          </div>
          <div className="bg-white border border-ink/10 px-5 py-3">
            <p className="font-mono text-xs text-mist uppercase">10–16 ani</p>
            <p className="font-display text-xl font-bold">20 lei</p>
          </div>
          <div className="bg-white border border-ink/10 px-5 py-3">
            <p className="font-mono text-xs text-mist uppercase">16+ ani</p>
            <p className="font-display text-xl font-bold">30 lei</p>
          </div>
        </div>

        <p className="text-sm text-ink/65 mb-6">
          * Înscrierile se fac fizic la: Bean Centru, Bean Kaufland și Bean Avram Iancu
        </p>

        <a
          href="https://maps.app.goo.gl/5a2LcmwQRNUs2wGx9"
          target="_blank"
          rel="noreferrer"
          className="inline-flex flex-col items-center hover:opacity-80 transition-opacity mb-6"
        >
          <span className="inline-flex items-center gap-1.5 font-display text-xl font-bold">
            <MapPin className="w-4 h-4 text-trail" />
            <span className="text-trail">Start:</span> Aterm
          </span>
          <span className="text-ink/65 text-sm">Strada Titus Andronic 160, Mediaș</span>
        </a>

        <div className="flex flex-wrap justify-center mb-4">
          <a
            href="/regulament/regulament_medias_coffee_run.pdf"
            download
            className="inline-flex items-center gap-2 bg-ink text-paper text-xs font-display font-bold uppercase tracking-wide px-6 py-3.5 hover:bg-trail transition-colors"
          >
            <Download className="w-4 h-4" />
            Descarcă Regulament (PDF)
          </a>
        </div>
      </section>

      <section className="max-w-3xl mx-auto px-6 py-10 space-y-4 text-ink/75 leading-relaxed">
        <h2 className="font-display text-2xl md:text-3xl font-black uppercase text-ink mb-4">
          Despre Mediaș Coffee Run<span className="text-trail">.</span>
        </h2>
        <p>
          Pe 6 decembrie 2026, la Aterm Mediaș, Aterm și Primăria Municipiului Mediaș au susținut un
          eveniment dedicat sportului și solidarității: <strong className="text-ink">Mediaș Coffee Run</strong>.
        </p>
        <p>
          Evenimentul a fost organizat de Asociația Binderbubi Run &amp; Hike și Bean Roasters Mediaș,
          iar componenta caritabilă a fost dedicată Centrului de Recuperare Pruncul Isus Mediaș și
          Asociației Sfântul Casian Mediaș, în cadrul proiectului{" "}
          <Link to="/bursele-specialistilor" className="text-trail font-semibold hover:underline">
            Bursele Specialiștilor
          </Link>
          .
        </p>
        <p>
          Obiectivul proiectului este strângerea a <strong className="text-ink">30.000 de lei</strong>{" "}
          pentru burse lunare destinate specialiștilor care lucrează în terapia și recuperarea
          copiilor cu dizabilități, pentru atragerea și păstrarea terapeuților, creșterea calității
          serviciilor și sprijinirea unui număr cât mai mare de copii.
        </p>
        <p className="font-semibold text-ink">
          Toate încep cu un prim pas. 5 km • 10 km • 500 m copii | Aterm, Mediaș | 6 Decembrie 2026
        </p>
      </section>

      <section className="max-w-5xl mx-auto px-6 pb-16">
        <h2 className="font-display text-2xl md:text-3xl font-black uppercase mb-6">
          Trasee GPX Mediaș Coffee Run<span className="text-trail">.</span>
        </h2>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {coffeeRunRoutes6Dec.map((r) => (
            <MiniRouteCard key={r.name} route={r} accent="text-[#AC0000]" />
          ))}
        </div>
      </section>

      <section className="max-w-3xl mx-auto px-6 py-10 [content-visibility:auto] [contain-intrinsic-size:auto_700px]">
        <h2 className="font-display text-2xl md:text-3xl font-black uppercase mb-6">
          Regulament Mediaș Coffee Run<span className="text-trail">.</span>
        </h2>
        <div className="bg-white border border-ink/10 p-6 md:p-8 space-y-5 text-sm md:text-base text-ink/80 leading-relaxed">
          <p>
            <strong>6 Decembrie 2026 · Mediaș, Aterm · Deschidere zonă start: 12:30 · Start alergare: 13:00</strong>
            <br />
            Evenimentul nu este o competiție și nu există clasamente sau timpi oficiali. Fiecare
            participant parcurge traseul ales în ritmul propriu.
          </p>
          <div>
            <h3 className="font-display font-bold text-lg uppercase text-ink mb-2">Trasee</h3>
            <ul className="list-disc pl-5 space-y-1">
              <li><strong>4–5 km – Ușor:</strong> accesibil tuturor, inclusiv începătorilor.</li>
              <li><strong>10 km – Ușor/Mediu:</strong> ~100 m diferență de nivel, teren variat.</li>
              <li><strong>500 m – Cursa Copiilor:</strong> pentru copii sub 10 ani.</li>
            </ul>
          </div>
          <div>
            <h3 className="font-display font-bold text-lg uppercase text-ink mb-2">Înscrieri &amp; Taxă</h3>
            <p>
              Înscrierile se fac fizic până pe 5 decembrie la The Bean Centru, The Bean Avram Iancu
              și The Bean Kaufland. Înscrierile la fața locului presupun o taxă suplimentară de 10 lei.
              Copiii între 10 și 14 ani trebuie să fie însoțiți pe traseu de un adult responsabil.
            </p>
          </div>
          <div>
            <h3 className="font-display font-bold text-lg uppercase text-ink mb-2">Echipament recomandat</h3>
            <p>
              Pantofi de alergare cu profil montan, telefon mobil cu bateria încărcată, recipient
              propriu pentru apă (la punctele de hidratare nu există pahare de unică folosință),
              gel/baton nutritiv, foiță de vânt și asigurare medicală valabilă.
            </p>
          </div>
          <div>
            <h3 className="font-display font-bold text-lg uppercase text-ink mb-2">Siguranță &amp; Regulă animale</h3>
            <p>
              Participarea cu animale de companie <strong>nu este permisă</strong> întrucât în zonă
              există ferme și alți câini. Participarea se face pe propria răspundere; minorii necesită
              acordul părinților. Vă rugăm să respectați marcajele, indicațiile voluntarilor și să
              păstrați traseul curat.
            </p>
          </div>
          <p className="text-sm text-ink/60 pt-2 border-t border-ink/10">
            Contact organizare: <strong>0740 649 378</strong>
          </p>
        </div>
      </section>

      <TopoDivider />
      <section className="max-w-5xl mx-auto px-6 pb-16">
        <PartnersSection label="Organizatori" items={coffeeRunOrganizers6Dec} />
        <PartnersSection label="Parteneri" items={coffeeRunPartners6Dec} />
        <PartnersSection label="Beneficiari" items={coffeeRunBeneficiari6Dec} />
      </section>
    </div>
  );
}
