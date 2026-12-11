import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, Calendar, Heart, Mail, Map, Users } from "lucide-react";
import EventsGrid from "../features/events/EventsGrid.jsx";
import { events, brhEvents } from "../features/events/data/events.js";
import { useDynamicRaces } from "../features/events/useDynamicRaces.js";
import ArticleCard from "../features/articles/ArticleCard.jsx";
import api from "../services/api.js";
import HighFiveButton from "../components/shared/HighFiveButton.jsx";
import ChallengeTeaser from "../components/shared/ChallengeTeaser.jsx";
import Formular230 from "../components/shared/Formular230.jsx";
import SectionHeader from "../components/ui/SectionHeader.jsx";
import TopoDivider from "../components/ui/TopoDivider.jsx";
import usePageMeta from "../utils/usePageMeta.js";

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
    desc: "Punem preț pe camaraderie, mișcare sănătoasă și cauze sociale locale.",
  },
];

const HIGHLIGHTS = [
  { icon: Calendar, label: "Alergări de grup", value: "Marți & Joi" },
  { icon: Map, label: "Trasee GPX testate", value: "7+ rute" },
  { icon: Heart, label: "Cauze caritabile", value: "Comunitate" },
  { icon: Users, label: "Nivel experiență", value: "Toate nivelurile" },
];

export default function HomePage() {
  usePageMeta({
    title: "Binderbubi Backyard Running | Alergare Mediaș, Trasee GPX & Concursuri Trail 2027",
    description:
      "Trupa de alergare Binderbubi Backyard Running și Asociația Binderbubi Run & Hike din Mediaș: alergări săptămânale, trasee GPX interactive și competiții de alergare 2027 precum Mediaș Summer Trails (MST).",
  });

  const dynamicRaces = useDynamicRaces();
  const allBrhEvents = [...dynamicRaces, ...brhEvents];
  const [latestArticles, setLatestArticles] = useState([]);

  useEffect(() => {
    let cancelled = false;
    api
      .get("/api/articles")
      .then((res) => {
        if (!cancelled) setLatestArticles((res?.items || []).slice(0, 3));
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <div>
      {/* HERO */}
      <section className="relative min-h-[76vh] md:min-h-[82vh] flex items-end overflow-hidden bg-ink">
        <img
          src="/images/hero1.webp"
          srcSet="/images/hero1-800.webp 800w, /images/hero1-1000.webp 1000w, /images/hero1.webp 1600w"
          sizes="100vw"
          width={1600}
          height={1200}
          alt="Comunitatea Binderbubi Run & Hike la alergare în Mediaș"
          fetchPriority="high"
          decoding="sync"
          className="absolute inset-0 w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-ink via-ink/60 to-ink/15" />

        <div className="relative z-10 max-w-6xl mx-auto w-full px-6 md:px-8 pb-14 md:pb-20 pt-24">
          <span className="inline-block bg-trail text-paper text-xs font-display font-bold tracking-[0.28em] uppercase px-3 py-1.5 mb-5">
            Mediaș • România
          </span>
          <h1 className="font-display text-[13vw] sm:text-7xl md:text-8xl leading-[0.88] font-black uppercase text-paper mb-5 max-w-4xl">
            Binderbubi
            <br />
            <span className="text-trail-light">Backyard Running</span>
          </h1>
          <p className="text-paper/85 max-w-xl text-base md:text-lg leading-relaxed mb-8">
            O comunitate unită de pasiune, energie și dorința de a face bine prin sport. Alergări
            săptămânale, trasee GPX și evenimente caritabile în inima Mediașului.
          </p>
          <div className="flex flex-wrap items-center gap-3.5">
            <Link
              to="/trasee"
              className="inline-flex items-center gap-2.5 bg-trail text-paper font-display font-bold uppercase tracking-wide px-7 py-4 hover:bg-paper hover:text-ink transition-colors"
            >
              Explorează traseele
              <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              to="/asociatie"
              className="inline-flex items-center gap-2.5 bg-paper/10 backdrop-blur-sm border border-paper/30 text-paper font-display font-bold uppercase tracking-wide px-7 py-4 hover:bg-paper hover:text-ink transition-colors"
            >
              Despre Asociație
            </Link>
          </div>
        </div>
      </section>

      {/* NGO QUICK STATS BAR */}
      <section className="bg-ink text-paper border-t border-paper/10">
        <div className="max-w-6xl mx-auto px-6 md:px-8 py-7 grid grid-cols-2 lg:grid-cols-4 gap-6">
          {HIGHLIGHTS.map(({ icon: Icon, label, value }) => (
            <div key={label} className="flex items-center gap-3.5">
              <div className="w-10 h-10 bg-trail/20 border border-trail/40 flex items-center justify-center shrink-0">
                <Icon className="w-5 h-5 text-trail-light" />
              </div>
              <div>
                <p className="font-display font-bold uppercase text-lg leading-tight text-paper">{value}</p>
                <p className="text-xs text-paper/60">{label}</p>
              </div>
            </div>
          ))}
        </div>
      </section>
      <TopoDivider className="-mt-1" />

      {/* ANUNȚ ASOCIAȚIE */}
      <section id="anunturi" className="max-w-6xl mx-auto px-6 md:px-8 pt-10 pb-6">
        <Link
          to="/asociatie"
          className="group flex flex-col md:flex-row md:items-center justify-between gap-6 border border-ink/10 border-l-4 border-l-trail bg-white p-6 md:p-8 hover:shadow-lg transition-all"
        >
          <div>
            <span className="font-mono text-xs tracking-widest uppercase text-trail">
              Anunț • Asociația Binderbubi Run &amp; Hike
            </span>
            <h2 className="font-display text-2xl md:text-3xl font-black uppercase mt-1.5 mb-2 text-ink group-hover:text-trail transition-colors">
              Un nou început. Aceeași pasiune. Un proiect care merge mai departe.
            </h2>
            <p className="text-ink/70 max-w-2xl">
              Descoperă direcțiile de dezvoltare ale asociației și află cum poți redirecționa 3,5%
              din impozitul pe venit pentru proiectele comunitare din Mediaș.
            </p>
          </div>
          <span className="inline-flex items-center gap-2 font-display font-bold uppercase tracking-wide text-sm text-trail shrink-0">
            Citește povestea
            <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
          </span>
        </Link>
      </section>

      {/* EVENIMENTE ORGANIZATE */}
      <section id="evenimenteBRH" className="max-w-6xl mx-auto px-6 md:px-8 py-14 md:py-18">
        <SectionHeader
          eyebrow="Calendar & Competiții"
          title="Evenimente Binderbubi Run & Hike"
          subtitle="Competiții de alergare trail, curse caritabile și evenimente sportive în Mediaș - inclusiv Mediaș Summer Trails 2027 (MST)."
          actionTo="/summertrails"
          actionLabel="Mediaș Summer Trails 2027 (MST)"
        />
        <EventsGrid events={allBrhEvents} />
      </section>

      {/* ULTIMELE ARTICOLE (apare automat când există articole publicate) */}
      {latestArticles.length > 0 && (
        <section id="noutati" className="max-w-6xl mx-auto px-6 md:px-8 pb-10">
          <SectionHeader
            eyebrow="Blog & Noutăți"
            title="Ultimele articole"
            actionTo="/articole"
            actionLabel="Toate articolele"
          />
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {latestArticles.map((article) => (
              <ArticleCard key={article.id || article.slug} article={article} />
            ))}
          </div>
        </section>
      )}

      {/* PROVOCARE */}
      <ChallengeTeaser />

      {/* DESPRE NOI */}
      <section id="despre-noi" className="border-y border-ink/10 bg-white/60 [content-visibility:auto] [contain-intrinsic-size:auto_560px]">
        <div className="max-w-6xl mx-auto px-6 md:px-8 py-16 md:py-22 grid lg:grid-cols-12 gap-10 lg:gap-12 items-start">
          <div className="lg:col-span-5">
            <span className="inline-block font-mono text-xs tracking-[0.2em] uppercase text-trail mb-2">
              Cine suntem
            </span>
            <h2 className="font-display text-3xl md:text-5xl font-black uppercase leading-none mb-5">
              Aleargă cu noi <span className="text-trail">în inima naturii</span>
            </h2>
            <p className="text-ink/75 text-base md:text-lg leading-relaxed mb-4">
              <strong className="text-ink">Binderbubi Backyard Running</strong> a crescut dintr-un
              grup de prieteni pasionați într-o comunitate vibrantă și o asociație dedicată
              mișcării autentice în zona Mediașului.
            </p>
            <p className="text-ink/75 text-base md:text-lg leading-relaxed mb-6">
              Credem că dealurile și traseele din jurul orașului sunt pentru toată lumea — organizăm
              sesiuni deschise pentru <strong className="text-ink">toate nivelurile de experiență</strong>.
            </p>
            <Formular230 className="inline-flex items-center gap-2 bg-trail text-paper font-display font-bold uppercase tracking-wide text-sm px-7 py-3.5 hover:bg-ink transition-colors" />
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

      {/* EVENIMENTE ÎN ZONĂ */}
      <section id="evenimente" className="max-w-6xl mx-auto px-6 md:px-8 py-16 md:py-20">
        <SectionHeader
          eyebrow="Parteneriate & Comunitate"
          title="Evenimente în zonă"
        />
        <EventsGrid events={events} />
      </section>

      {/* ACTIVITATE & IMPLICARE */}
      <section id="activitate" className="max-w-6xl mx-auto px-6 md:px-8 pb-16 md:pb-20">
        <SectionHeader
          eyebrow="Implicare"
          title="Activitatea noastră"
          actionTo="/articole"
          actionLabel="Vezi noutățile"
        />
        <div className="grid md:grid-cols-2 gap-5">
          <Link
            to="/autism24h"
            className="group border border-ink/10 bg-white p-8 hover:border-trail hover:shadow-xl hover:-translate-y-0.5 transition-all flex flex-col"
          >
            <span className="text-trail font-mono text-xs tracking-widest uppercase">
              Eveniment anual caritabil
            </span>
            <h3 className="font-display text-2xl md:text-3xl font-black uppercase mt-2 mb-3">
              Autism 24h Mamaia
            </h3>
            <p className="text-ink/70 mb-6 leading-relaxed">
              Alergăm 24 de ore non-stop pentru a susține copiii cu autism. Un test de anduranță
              și solidaritate în care fiecare kilometru contează.
            </p>
            <span className="mt-auto inline-flex items-center gap-1.5 font-display font-bold uppercase text-sm text-trail">
              Vezi proiectele susținute
              <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
            </span>
          </Link>

          <a
            href="https://www.facebook.com/people/Binderbubi-Backyard-Running/61571813673482/"
            target="_blank"
            rel="noreferrer"
            className="group bg-ink text-paper p-8 hover:shadow-xl hover:-translate-y-0.5 transition-all flex flex-col"
          >
            <span className="text-trail-light font-mono text-xs tracking-widest uppercase">
              Săptămânal • Marți &amp; Joi
            </span>
            <h3 className="font-display text-2xl md:text-3xl font-black uppercase mt-2 mb-3">
              Alergări în grup
            </h3>
            <p className="text-paper/75 mb-6 leading-relaxed">
              Explorăm împreună Mediașul și împrejurimile, alternând asfaltul cu potecile de trail.
              Ritm prietenos, nimeni nu rămâne în urmă.
            </p>
            <span className="mt-auto inline-flex items-center gap-1.5 font-display font-bold uppercase text-sm text-trail-light">
              Vezi programul pe Facebook
              <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
            </span>
          </a>
        </div>
      </section>

      {/* CONTACT */}
      <section id="contact" className="border-t border-ink/10 bg-white/50">
        <div className="max-w-2xl mx-auto px-6 py-16 md:py-20 text-center">
          <span className="inline-block font-mono text-xs tracking-[0.2em] uppercase text-trail mb-2">
            Contact
          </span>
          <h2 className="font-display text-3xl md:text-5xl font-black uppercase mb-4">
            Hai să <span className="text-trail">vorbim</span>
          </h2>
          <p className="text-ink/70 text-base md:text-lg mb-8 leading-relaxed">
            Ai întrebări despre trasee, vrei să fii voluntar, partener sau să te alături alergărilor
            noastre săptămânale? Scrie-ne oricând:
          </p>
          <div className="flex flex-col items-center gap-5">
            <span className="font-mono font-bold text-lg border-b-2 border-trail pb-1 text-ink">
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
              <Formular230 className="inline-flex items-center gap-2 border border-ink bg-transparent text-ink font-display font-bold uppercase tracking-wide px-8 py-4 hover:bg-ink hover:text-paper transition-colors" />
            </div>
          </div>
        </div>
      </section>

      {/* HIGH FIVE */}
      <section className="border-t border-ink/10 text-center pb-6">
        <HighFiveButton />
      </section>
    </div>
  );
}
