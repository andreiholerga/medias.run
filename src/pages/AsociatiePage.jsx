import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, CheckCircle2, Heart, Mail } from "lucide-react";
import EventsGrid from "../features/events/EventsGrid.jsx";
import { brhEvents, events } from "../features/events/data/events.js";
import { asociatiePartners } from "../features/events/data/partners.js";
import { useDynamicRaces } from "../features/events/useDynamicRaces.js";
import ArticleCard from "../features/articles/ArticleCard.jsx";
import BurseProgressBar from "../features/burse/BurseProgressBar.jsx";
import { useBurseProgress } from "../features/burse/useBurseProgress.js";
import api from "../services/api.js";
import Formular230 from "../components/shared/Formular230.jsx";
import HighFiveButton from "../components/shared/HighFiveButton.jsx";
import PartnersSection from "../components/shared/PartnersSection.jsx";
import SectionHeader from "../components/ui/SectionHeader.jsx";
import TopoDivider from "../components/ui/TopoDivider.jsx";
import usePageMeta from "../utils/usePageMeta.js";
import { STATIC_META } from "../shared/routeMeta.js";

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
  const [latestArticles, setLatestArticles] = useState([]);
  const burse = useBurseProgress();

  usePageMeta(STATIC_META["/"]);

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
      <section className="relative min-h-[62vh] md:min-h-[68vh] flex items-end overflow-hidden bg-ink">
        <img
          src="/images/hero1.webp"
          srcSet="/images/hero1-800.webp 800w, /images/hero1-1000.webp 1000w, /images/hero1.webp 1600w"
          sizes="100vw"
          width={1600}
          height={1200}
          alt="Asociația Binderbubi Run & Hike la alergare în Mediaș"
          fetchPriority="high"
          decoding="sync"
          className="absolute inset-0 w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-ink via-ink/60 to-ink/15" />
        <div className="relative z-10 max-w-6xl mx-auto w-full px-6 md:px-8 pb-12 md:pb-16 pt-20">
          <span className="inline-block bg-trail text-paper text-xs font-display font-bold tracking-[0.28em] uppercase px-3 py-1.5 mb-4">
            ONG • Mediaș, România
          </span>
          <h1 className="font-display text-[12vw] sm:text-7xl md:text-8xl leading-[1.12] font-black uppercase text-paper mb-5 max-w-4xl">
            <span className="block">Asociația</span>
            <span className="block text-trail-light mt-2.5 sm:mt-3.5">Binderbubi Run &amp; Hike</span>
          </h1>
          <p className="text-paper/85 max-w-xl text-base md:text-lg mb-7 leading-relaxed">
            Un nou început. Aceeași pasiune. Un proiect construit de comunitate, pentru comunitate —
            alergări săptămânale, competiții de trail și proiecte caritabile în Mediaș.
          </p>
          <div className="flex flex-wrap items-center gap-3.5">
            <Formular230 className="inline-flex items-center gap-2 bg-trail text-paper font-display font-bold uppercase tracking-wide px-7 py-3.5 hover:bg-paper hover:text-ink transition-colors" />
            <a
              href="#directii"
              className="inline-flex items-center gap-2 bg-paper/10 backdrop-blur-sm border border-paper/30 text-paper font-display font-bold uppercase tracking-wide px-7 py-3.5 hover:bg-paper hover:text-ink transition-colors"
            >
              Direcțiile asociației
              <ArrowRight className="w-4 h-4" />
            </a>
          </div>
        </div>
      </section>
      <TopoDivider className="-mt-1" />

      {/* DIRECȚIILE ASOCIAȚIEI — PRIMUL LUCRU PRINCIPAL */}
      <section id="directii" className="max-w-6xl mx-auto px-6 md:px-8 py-14 md:py-18">
        <SectionHeader
          eyebrow="Ce facem în Mediaș"
          title="Direcțiile"
          accent="asociației"
          subtitle="Activitatea Asociației Binderbubi Run & Hike reunește alergările săptămânale, competiția noastră de trail și proiectele caritabile din comunitate."
        />

        <div className="grid lg:grid-cols-3 gap-6">
          {/* Ramura 1: Alergările săptămânale */}
          <Link
            to="/alergari"
            className="group bg-white border border-ink/15 border-t-4 border-t-ink p-7 flex flex-col hover:border-trail hover:shadow-xl transition-all"
          >
            <div className="flex items-center justify-between gap-3 mb-5">
              <img
                src="/images/logo-bbr-mascot.webp"
                width={56}
                height={56}
                loading="lazy"
                decoding="async"
                alt="Binderbubi Backyard Running"
                className="w-14 h-14 object-contain shrink-0"
              />
              <span className="font-mono text-[11px] font-bold uppercase tracking-[0.2em] text-mist">
                01 · Comunitate
              </span>
            </div>

            <h3 className="font-display text-3xl font-black uppercase text-ink group-hover:text-trail transition-colors leading-tight mb-2">
              Alergările Săptămânale
            </h3>
            <p className="font-mono text-xs uppercase tracking-wider text-trail font-semibold mb-3">
              Binderbubi Backyard Running • Marți &amp; Joi
            </p>
            <p className="text-sm text-ink/75 leading-relaxed mb-6">
              Alergări deschise de grup în fiecare marți și joi, în ritm prietenos pentru toate
              nivelurile, alături de colecția noastră de <strong>7 trasee GPX</strong> testate în
              jurul Mediașului.
            </p>

            <span className="mt-auto inline-flex items-center gap-2 font-display font-bold uppercase tracking-wide text-sm text-ink group-hover:text-trail transition-colors">
              Vezi alergările și traseele
              <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
            </span>
          </Link>

          {/* Ramura 2: MST */}
          <Link
            to="/summertrails"
            className="group bg-ink text-paper border border-ink border-t-4 border-t-[#ff751f] p-7 flex flex-col hover:shadow-xl transition-all"
          >
            <div className="flex items-center justify-between gap-3 mb-5">
              <img
                src="/images/mst-logo-2.webp"
                width={72}
                height={56}
                loading="lazy"
                decoding="async"
                alt="Mediaș Summer Trails (MST)"
                className="h-14 w-auto object-contain shrink-0"
              />
              <span className="font-mono text-[11px] font-bold uppercase tracking-[0.2em] text-[#ff751f]">
                02 · Competiție Trail
              </span>
            </div>

            <h3 className="font-display text-3xl font-black uppercase text-paper group-hover:text-[#ff751f] transition-colors leading-tight mb-2">
              Mediaș Summer Trails (MST)
            </h3>
            <p className="font-mono text-xs uppercase tracking-wider text-paper/75 font-semibold mb-3">
              19 Iunie 2027 • 4 probe (24K / 12K / 6.5K / Family)
            </p>
            <p className="text-sm text-paper/75 leading-relaxed mb-6">
              Competiția noastră emblematică de alergare montană pe dealurile și potecile din jurul
              Mediașului. Înscrierile sunt deschise, iar 10% din fiecare taxă susțin proiectul
              caritabil.
            </p>

            <span className="mt-auto inline-flex items-center gap-2 font-display font-bold uppercase tracking-wide text-sm text-[#ff751f] group-hover:text-paper transition-colors">
              Detalii &amp; înscrieri MST 2027
              <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
            </span>
          </Link>

          {/* Ramura 3: Bursele Specialiștilor */}
          <Link
            to="/bursele-specialistilor"
            className="group bg-white border border-ink/15 border-t-4 border-t-trail p-7 flex flex-col hover:border-trail hover:shadow-xl transition-all"
          >
            <div className="flex items-center justify-between gap-3 mb-5">
              <div className="w-14 h-14 bg-trail text-paper flex items-center justify-center shrink-0">
                <Heart className="w-6 h-6" />
              </div>
              <span className="font-mono text-[11px] font-bold uppercase tracking-[0.2em] text-trail">
                03 · Proiect Caritabil
              </span>
            </div>

            <h3 className="font-display text-3xl font-black uppercase text-ink group-hover:text-trail transition-colors leading-tight mb-2">
              Bursele Specialiștilor
            </h3>
            <p className="font-mono text-xs uppercase tracking-wider text-trail font-semibold mb-3">
              Pruncul Isus &amp; Asociația Sfântul Casian
            </p>
            <p className="text-sm text-ink/75 leading-relaxed mb-5">
              Sprijinim terapeuții din Mediaș pentru ca mai mulți copii cu dizabilități și tulburări
              din spectrul autist să aibă acces real la terapie specializată.
            </p>

            <BurseProgressBar
              raised={burse.raised}
              goal={burse.goal}
              compact
              className="mb-5 pt-3 border-t border-ink/10"
            />

            <span className="mt-auto inline-flex items-center gap-2 font-display font-bold uppercase tracking-wide text-sm text-trail group-hover:text-ink transition-colors">
              Vezi proiectul și implică-te
              <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
            </span>
          </Link>
        </div>
      </section>

      {/* EVENIMENTE ORGANIZATE */}
      <section id="evenimenteBRH" className="max-w-6xl mx-auto px-6 md:px-8 pb-14 md:pb-18 pt-4">
        <SectionHeader
          eyebrow="Calendar & Competiții"
          title="Evenimente Binderbubi Run & Hike"
          subtitle="Competiții de alergare trail, curse caritabile și evenimente sportive organizate de asociația noastră în Mediaș."
          actionTo="/summertrails"
          actionLabel="Mediaș Summer Trails 2027 (MST)"
        />
        <EventsGrid events={allBrhEvents} />
      </section>

      {/* POVESTEA & DIRECȚII */}
      <section id="despre-noi" className="border-y border-ink/10 bg-white/60">
        <div className="max-w-4xl mx-auto px-6 py-16 md:py-20">
          <SectionHeader eyebrow="Misiune" title="Cine suntem" accent="și ce facem?" className="mb-8" />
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

      {/* ULTIMELE ARTICOLE */}
      {latestArticles.length > 0 && (
        <section id="noutati" className="max-w-6xl mx-auto px-6 md:px-8 pt-14 pb-6">
          <SectionHeader
            eyebrow="Blog & Noutăți"
            title="Ultimele articole"
            actionTo="/articole"
            actionLabel="Toate articolele"
          />
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {latestArticles.map((article) => (
              <ArticleCard key={article.id || article.slug} article={article} headingLevel="h3" />
            ))}
          </div>
        </section>
      )}

      {/* EVENIMENTE ÎN ZONĂ */}
      <section id="evenimente" className="max-w-6xl mx-auto px-6 md:px-8 py-14 md:py-18">
        <SectionHeader
          eyebrow="Parteneriate & Comunitate"
          title="Evenimente în zonă"
        />
        <EventsGrid events={events} />
      </section>

      {/* CONTACT */}
      <section id="contact" className="border-t border-ink/10 bg-white/50">
        <div className="max-w-2xl mx-auto px-6 py-16 md:py-20 text-center">
          <span className="inline-block font-mono text-xs tracking-[0.2em] uppercase text-trail mb-2">
            Contact
          </span>
          <h2 className="font-display text-3xl md:text-5xl font-black uppercase mb-4">
            Cum te poți alătura sau <span className="text-trail">ne poți contacta?</span>
          </h2>
          <p className="text-ink/70 text-base md:text-lg mb-8 leading-relaxed">
            Pentru parteneriate, sponsorizări, voluntariat sau dacă vrei să te alături comunității
            noastre, scrie-ne oricând:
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
              <Link
                to="/parteneriat"
                className="inline-flex items-center gap-2 bg-ink text-paper font-display font-bold uppercase tracking-wide px-7 py-4 hover:bg-trail transition-colors"
              >
                Parteneriat companii
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Formular230 className="inline-flex items-center gap-2 border border-ink bg-transparent text-ink font-display font-bold uppercase tracking-wide px-8 py-4 hover:bg-ink hover:text-paper transition-colors" />
            </div>
          </div>
        </div>
      </section>

      {/* HIGH FIVE */}
      <section className="border-t border-ink/10 text-center pb-6">
        <HighFiveButton />
      </section>

      {/* PARTENERII ASOCIAȚIEI */}
      <section id="parteneri" className="border-t border-ink/10 bg-white/50">
        <div className="max-w-5xl mx-auto px-6 py-4">
          <PartnersSection label="Partenerii asociației" items={asociatiePartners} />
        </div>
      </section>
    </div>
  );
}
