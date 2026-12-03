import { Mail, CheckCircle2 } from "lucide-react";
import EventsGrid from "../features/events/EventsGrid.jsx";
import { brhEvents } from "../features/events/data/events.js";
import { useDynamicRaces } from "../features/events/useDynamicRaces.js";
import Formular230 from "../components/shared/Formular230.jsx";
import SectionHeader from "../components/ui/SectionHeader.jsx";
import TopoDivider from "../components/ui/TopoDivider.jsx";
import usePageMeta from "../utils/usePageMeta.js";

const DIRECTIONS = [
  {
    title: "Alergări de grup",
    text: "Săptămânale, în fiecare marți și joi, pentru că sportul este mai frumos atunci când îl facem împreună.",
  },
  {
    title: "Programe de prevenție și conștientizare",
    text: "Pentru a crește siguranța celor care aleargă, merg pe bicicletă sau practică sportul în aer liber.",
  },
  {
    title: "Organizarea de competiții de alergare",
    text: "Dezvoltarea de concursuri locale și parteneriate durabile pentru promovarea sportului de masă.",
  },
  {
    title: "Implicarea în acțiuni caritabile",
    text: "Proiecte cu impact real care aduc un plus comunității medieșene și copiilor care au nevoie de sprijin.",
  },
];

export default function AsociatiePage() {
  const dynamicRaces = useDynamicRaces();
  const allBrhEvents = [...dynamicRaces, ...brhEvents];

  usePageMeta({
    title: "Asociația Binderbubi Run & Hike | Mediaș",
    description:
      "Asociația Binderbubi Run & Hike Mediaș — alergări de grup, competiții de trail, prevenție și acțiuni caritabile. Susține-ne prin Formularul 230.",
  });

  return (
    <div>
      {/* HERO */}
      <section className="relative min-h-[70vh] flex items-end overflow-hidden bg-ink">
        <img
          src="/images/hero1.webp"
          srcSet="/images/hero1-800.webp 800w, /images/hero1-1000.webp 1000w, /images/hero1.webp 1600w"
          sizes="100vw"
          width={1600}
          height={1200}
          alt="Asociația Binderbubi Run & Hike"
          fetchPriority="high"
          decoding="sync"
          className="absolute inset-0 w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-ink via-ink/60 to-ink/15" />
        <div className="relative z-10 max-w-6xl mx-auto w-full px-6 md:px-8 pb-16 pt-24">
          <span className="inline-block bg-trail text-paper text-xs font-display font-bold tracking-[0.28em] uppercase px-3 py-1.5 mb-5">
            ONG • Mediaș, România
          </span>
          <h1 className="font-display text-[13vw] sm:text-7xl md:text-8xl leading-[0.88] font-black uppercase text-paper mb-5">
            Asociația
            <br />
            <span className="text-trail-light">Binderbubi Run &amp; Hike</span>
          </h1>
          <p className="text-paper/85 max-w-lg text-base md:text-lg mb-8 leading-relaxed">
            Un nou început. Aceeași pasiune. Un proiect construit de comunitate, pentru comunitate.
          </p>
          <Formular230 className="inline-flex items-center gap-2 bg-trail text-paper font-display font-bold uppercase tracking-wide px-8 py-4 hover:bg-paper hover:text-ink transition-colors" />
        </div>
      </section>
      <TopoDivider className="-mt-1" />

      {/* EVENIMENTE */}
      <section id="evenimenteBRH" className="max-w-6xl mx-auto px-6 md:px-8 py-16 md:py-20">
        <SectionHeader
          eyebrow="Proiecte & Competiții"
          title="Evenimente Binderbubi Run & Hike"
        />
        <EventsGrid events={allBrhEvents} />
      </section>

      {/* POVESTEA & DIRECȚII */}
      <section id="despre-noi" className="border-t border-ink/10 bg-white/60">
        <div className="max-w-4xl mx-auto px-6 py-16 md:py-20">
          <SectionHeader eyebrow="Misiune" title="Un nou" accent="început" className="mb-8" />
          <div className="space-y-5 text-ink/75 text-base md:text-lg leading-relaxed mb-10">
            <p>
              Am înființat Asociația <strong className="text-ink">Binderbubi Run &amp; Hike</strong>{" "}
              ca o continuare firească a activității începute în 18 ianuarie 2025.
            </p>
            <p>
              A pornit de la câțiva pași, câteva alergări și dorința de a aduce oamenii împreună
              prin sport. În timp, proiectul a crescut, iar astăzi îi oferim o structură care ne
              permite să construim mai mult pentru Mediaș.
            </p>
          </div>

          <div className="border-y border-ink/10 py-10">
            <h3 className="font-display text-sm font-bold tracking-[0.22em] uppercase text-trail mb-6">
              Direcții de dezvoltare
            </h3>
            <div className="grid sm:grid-cols-2 gap-5">
              {DIRECTIONS.map((d) => (
                <div key={d.title} className="bg-paper/75 border border-ink/10 p-5 flex gap-3">
                  <CheckCircle2 className="w-5 h-5 text-trail shrink-0 mt-0.5" />
                  <div>
                    <h4 className="font-display font-bold text-lg uppercase text-ink mb-1">{d.title}</h4>
                    <p className="text-sm text-ink/70 leading-relaxed">{d.text}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="space-y-4 text-ink/75 text-base md:text-lg mt-10 leading-relaxed">
            <p>Toate acestea nu ar fi fost posibile fără voi.</p>
            <p>
              Vă mulțumim celor care ne-ați fost alături, celor care ne-ați susținut, ne-ați
              aplaudat, ne-ați încurajat sau pur și simplu ne-ați urmărit din umbră. Fiecare mesaj,
              fiecare alergare împreună și fiecare gest de susținere a însemnat ceva.
            </p>
            <p className="font-semibold text-ink">
              Indiferent cât de lung este drumul, împreună putem merge mai departe.
            </p>
          </div>
        </div>
      </section>

      {/* CONTACT */}
      <section id="contact" className="border-t border-ink/10">
        <div className="max-w-2xl mx-auto px-6 py-16 md:py-20 text-center">
          <h2 className="font-display text-3xl md:text-4xl font-black uppercase mb-4">
            Hai să <span className="text-trail">vorbim</span>
          </h2>
          <p className="text-ink/70 text-lg mb-8">
            Pentru parteneriate, sponsorizări sau implicare ca voluntar:
          </p>
          <div className="flex flex-col items-center gap-5">
            <span className="font-mono font-bold text-lg border-b-2 border-trail pb-1">
              medias.run@gmail.com
            </span>
            <div className="flex flex-wrap justify-center gap-3">
              <a
                href="mailto:medias.run@gmail.com"
                className="inline-flex items-center gap-2 bg-trail text-paper font-display font-bold uppercase tracking-wide px-8 py-4 hover:bg-ink transition-colors"
              >
                <Mail className="w-4 h-4" />
                Trimite email
              </a>
              <Formular230 className="inline-flex items-center gap-2 border border-ink text-ink font-display font-bold uppercase tracking-wide px-8 py-4 hover:bg-ink hover:text-paper transition-colors" />
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
