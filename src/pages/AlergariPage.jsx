import { useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, Calendar, ExternalLink, Images, Map, Sparkles, Users } from "lucide-react";
import { routes } from "../features/routes/data/routes.js";
import RouteCard from "../features/routes/RouteCard.jsx";
import SectionHeader from "../components/ui/SectionHeader.jsx";
import TopoDivider from "../components/ui/TopoDivider.jsx";
import usePageMeta from "../utils/usePageMeta.js";
import { STATIC_META } from "../shared/routeMeta.js";

const FB_URL = "https://www.facebook.com/people/Binderbubi-Backyard-Running/61571813673482/";

const HIGHLIGHTS = [
  { icon: Calendar, label: "Alergări de grup", value: "Marți & Joi" },
  { icon: Map, label: "Trasee GPX testate", value: "7 rute" },
  { icon: Users, label: "Nivel experiență", value: "Toate nivelurile" },
  { icon: Sparkles, label: "Participare", value: "Gratuită" },
];

const PILLARS = [
  {
    title: "Depășește-ți limitele",
    desc: "Într-un cadru prietenos, provocările devin realizări de care ești mândru.",
  },
  {
    title: "Energie de grup",
    desc: "Atmosfera comunității te motivează și face fiecare kilometru mai ușor.",
  },
  {
    title: "Natură și trasee locale",
    desc: "Explorăm potecile din jurul Mediașului, dealurile și segmente din Via Transilvanica.",
  },
  {
    title: "Zero presiune, 100% comunitate",
    desc: "Ritm prietenos, nimeni nu rămâne în urmă. Punem preț pe camaraderie și mișcare sănătoasă.",
  },
];

const FILTERS = [
  { id: "all", label: "Toate" },
  { id: "trail", label: "Trail" },
  { id: "road", label: "Șosea" },
  { id: "mixt", label: "Mixt" },
];

export default function AlergariPage() {
  const [surface, setSurface] = useState("all");

  usePageMeta(STATIC_META["/alergari"]);

  const filtered = surface === "all" ? routes : routes.filter((r) => r.surface === surface);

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
          alt="Binderbubi Backyard Running — alergări săptămânale în Mediaș"
          fetchPriority="high"
          decoding="sync"
          className="absolute inset-0 w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-ink via-ink/60 to-ink/15" />

        <div className="relative z-10 max-w-6xl mx-auto w-full px-6 md:px-8 pb-14 md:pb-18 pt-24">
          <span className="inline-block bg-trail text-paper text-xs font-display font-bold tracking-[0.28em] uppercase px-3 py-1.5 mb-5">
            Alergări Săptămânale • Marți &amp; Joi • Mediaș
          </span>
          <h1 className="font-display text-[11vw] sm:text-6xl md:text-7xl leading-[0.95] font-black uppercase text-paper mb-5 max-w-4xl">
            Alergări Săptămânale Mediaș
            <br />
            <span className="text-trail-light">Binderbubi Backyard Running</span>
          </h1>
          <p className="text-paper/85 max-w-xl text-base md:text-lg leading-relaxed mb-8">
            Trupa noastră de alergare din Mediaș: ieșim împreună în fiecare marți și joi, alternând
            asfaltul cu potecile de trail din jurul orașului. Ritm prietenos, deschis tuturor!
          </p>
          <div className="flex flex-wrap items-center gap-3.5">
            <a
              href="#trasee"
              className="inline-flex items-center gap-2.5 bg-trail text-paper font-display font-bold uppercase tracking-wide px-7 py-4 hover:bg-paper hover:text-ink transition-colors"
            >
              Explorează traseele GPX
              <ArrowRight className="w-4 h-4" />
            </a>
            <a
              href={FB_URL}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2.5 bg-paper/10 backdrop-blur-sm border border-paper/30 text-paper font-display font-bold uppercase tracking-wide px-7 py-4 hover:bg-paper hover:text-ink transition-colors"
            >
              Program pe Facebook
              <ExternalLink className="w-4 h-4" />
            </a>
          </div>
        </div>
      </section>

      {/* QUICK HIGHLIGHTS */}
      <section className="bg-ink text-paper border-t border-paper/10">
        <div className="max-w-6xl mx-auto px-6 md:px-8 py-7 grid grid-cols-2 lg:grid-cols-4 gap-6">
          {HIGHLIGHTS.map(({ icon: Icon, label, value }) => (
            <div key={label} className="flex items-center gap-3.5">
              <div className="w-10 h-10 bg-trail/20 border border-trail/40 flex items-center justify-center shrink-0">
                <Icon className="w-5 h-5 text-trail-light" />
              </div>
              <div>
                <p className="font-display font-bold uppercase text-lg leading-tight text-paper">
                  {value}
                </p>
                <p className="text-xs text-paper/65">{label}</p>
              </div>
            </div>
          ))}
        </div>
      </section>
      <TopoDivider className="-mt-1" />

      {/* DESPRE TRUPA DE ALERGARE */}
      <section className="border-b border-ink/10 bg-white/60">
        <div className="max-w-6xl mx-auto px-6 md:px-8 py-14 md:py-18 grid lg:grid-cols-12 gap-10 lg:gap-12 items-start">
          <div className="lg:col-span-5">
            <span className="inline-block font-mono text-xs tracking-[0.2em] uppercase text-trail mb-2">
              Trupa de alergare
            </span>
            <h2 className="font-display text-3xl md:text-4xl font-black uppercase leading-none mb-5">
              Cum funcționează <span className="text-trail">alergările de grup în Mediaș?</span>
            </h2>
            <p className="text-ink/75 text-base md:text-lg leading-relaxed mb-4">
              <strong className="text-ink">Binderbubi Backyard Running</strong> a crescut dintr-un
              grup de prieteni pasionați într-o comunitate activă dedicată mișcării autentice în zona
              Mediașului.
            </p>
            <p className="text-ink/75 text-base md:text-lg leading-relaxed mb-6">
              Credem că dealurile și potecile din jurul orașului sunt pentru toată lumea — organizăm
              sesiuni săptămânale deschise pentru{" "}
              <strong className="text-ink">toate nivelurile de experiență</strong>.
            </p>
            <Link
              to="/galerie"
              className="inline-flex items-center gap-2 bg-ink text-paper font-display font-bold uppercase tracking-wide text-sm px-6 py-3.5 hover:bg-trail transition-colors"
            >
              <Images className="w-4 h-4" />
              Poze din alergările săptămânale
            </Link>
          </div>

          <div className="lg:col-span-7 grid sm:grid-cols-2 gap-4">
            {PILLARS.map((item, idx) => (
              <div key={item.title} className="bg-paper/70 border border-ink/10 p-6">
                <span className="font-mono text-xs font-bold text-trail">0{idx + 1}</span>
                <h3 className="font-display text-xl font-black uppercase mt-2 mb-2 text-ink">
                  {item.title}
                </h3>
                <p className="text-sm text-ink/70 leading-relaxed">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* TRASEE GPX INTERACTIVE */}
      <section id="trasee" className="max-w-6xl mx-auto px-6 md:px-8 py-14 md:py-20">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
          <SectionHeader
            eyebrow="GPX • Mediaș & Împrejurimi"
            title="Trasee de Alergare GPX"
            accent="în Mediaș"
            subtitle="Șapte trasee testate în jurul Mediașului, de la bucle scurte de oraș la ture de 21 km pe Via Transilvanica. Descarcă fișierul GPX pentru ceas sau telefon."
            className="mb-0"
          />

          <div className="flex flex-wrap gap-2 shrink-0" role="group" aria-label="Filtrează după suprafață">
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

        {/* Invitație grup alergare + link concurs MST 2027 */}
        <div className="mt-14 bg-ink text-paper p-7 md:p-9 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div>
            <span className="inline-block font-mono text-xs uppercase tracking-[0.2em] text-trail-light mb-1.5">
              Marți &amp; Joi · Mediaș
            </span>
            <h2 className="font-display text-2xl md:text-3xl font-black uppercase">
              Cum te alături următoarei alergări săptămânale?
            </h2>
            <p className="text-paper/75 text-sm md:text-base mt-1 max-w-2xl">
              Anunțăm ora, locul de întâlnire și traseul fiecărei ieșiri pe pagina de Facebook
              Binderbubi Backyard Running. Pentru detalii despre ritm și echipament, vezi{" "}
              <Link to="/faq" className="text-trail-light underline hover:text-paper">
                întrebările frecvente
              </Link>{" "}
              sau descoperă concursul{" "}
              <Link to="/summertrails" className="text-trail-light underline hover:text-paper">
                Mediaș Summer Trails 2027
              </Link>
              .
            </p>
          </div>
          <a
            href={FB_URL}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-2 shrink-0 bg-trail text-paper font-display font-bold uppercase tracking-wide text-sm px-6 py-3.5 hover:bg-paper hover:text-ink transition-colors"
          >
            Vezi programul pe Facebook
            <ExternalLink className="w-4 h-4" />
          </a>
        </div>
      </section>
    </div>
  );
}
