import { useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  Building2,
  Check,
  CheckCircle2,
  Copy,
  Download,
  ExternalLink,
  FileText,
  Heart,
  Landmark,
  Mail,
  Phone,
  Play,
  ShieldCheck,
  Sparkles,
  Users,
} from "lucide-react";
import Formular230 from "../components/shared/Formular230.jsx";
import PartnersSection from "../components/shared/PartnersSection.jsx";
import SectionHeader from "../components/ui/SectionHeader.jsx";
import TopoDivider from "../components/ui/TopoDivider.jsx";
import BurseProgressBar from "../features/burse/BurseProgressBar.jsx";
import { useBurseProgress } from "../features/burse/useBurseProgress.js";
import { parteneriatPartners } from "../features/events/data/partners.js";
import usePageMeta from "../utils/usePageMeta.js";
import { trackAction } from "../utils/trackEvent.js";
import {
  ORG_BANK,
  ORG_CIF,
  ORG_EMAIL,
  ORG_IBAN,
  ORG_PHONE,
  ORG_PRESIDENT,
  STATIC_META,
} from "../shared/routeMeta.js";

const YOUTUBE_ID = "QmdEkXqgf3c";
const YOUTUBE_URL = `https://youtu.be/${YOUTUBE_ID}`;
const PDF_URL = "/documente/Prezentare_Companii_Binderbubi.pdf";

const HERO_KPIS = [
  { value: "64.630 LEI", label: "Donați Autism 24h (161,6%)" },
  { value: "200+", label: "Participanți Coffee Run" },
  { value: "150K+", label: "Views Facebook (4 săpt.)" },
  { value: "500", label: "Țintă alergători MST 2027" },
];

const PACKAGES = [
  {
    id: "principal",
    badge: "UNIC · EXCLUSIV PE INDUSTRIE",
    name: "Partener Principal",
    price: "15.000+ LEI",
    featured: true,
    accentBar: "border-t-[#ff751f]",
    badgeClass: "bg-[#ff751f] text-ink",
    footer: "1 singur loc disponibil · Exclusivitate pe industrie",
    perks: [
      "Partener Principal UNIC (1 singur loc) și exclusiv pe industrie",
      "Dă denumirea cursei principale de 24 km (ex. Cursa Regină 24K powered by [Compania Ta])",
      "Branding principal (Title) pe arcada și tricourile MST 2027, Autism 24h și Bursele Specialiștilor",
      "Stand dedicat la Șura Binder (19 iunie 2027) + produse în kiturile alergătorilor",
      "10 înscrieri gratuite la MST 2027 + alergare dedicată pentru echipă",
      "Vizibilitate prioritară: 150K+ views Facebook (4 săpt.), medias.run și raport complet",
    ],
  },
  {
    id: "oficial",
    badge: "GOLD · VIZIBILITATE RIDICATĂ",
    name: "Partener Oficial",
    price: "7.500 LEI",
    featured: false,
    accentBar: "border-t-gold",
    badgeClass: "bg-gold/20 text-ink",
    footer: "Echilibru optim între CSR și vizibilitate de brand",
    perks: [
      "Logo proeminent pe materialele MST 2027, steaguri Start/Finish și produse promoționale",
      "Prezență permanentă pe medias.run și Facebook (150K+ views / 4 săpt.)",
      "5 înscrieri gratuite la MST 2027 + participare cu produse la kiturile alergătorilor",
      "Postări dedicate pe Facebook și includere în video recap",
      "Recunoaștere oficială în campania Bursele Specialiștilor",
    ],
  },
  {
    id: "comunitate",
    badge: "SILVER · PREZENȚĂ LOCALĂ",
    name: "Partener Comunitate",
    price: "3.500 LEI",
    featured: false,
    accentBar: "border-t-moss",
    badgeClass: "bg-moss/15 text-moss",
    footer: "Acces rapid la o comunitate activă și loială",
    perks: [
      "Logo pe site-ul oficial medias.run, bannerul evenimentului și Facebook",
      "Participare cu produse promoționale / vouchere în kitul alergătorilor MST 2027",
      "2 înscrieri gratuite la MST 2027",
      "Certificat oficial de parteneriat și raport al proiectelor susținute",
    ],
  },
  {
    id: "custom",
    badge: "CUSTOM · FLEXIBIL",
    name: "În Natură / Custom",
    price: "Personalizat",
    featured: false,
    accentBar: "border-t-ink/40",
    badgeClass: "bg-ink/10 text-ink/80",
    footer: "Potrivit inclusiv pentru microîntreprinderi",
    perks: [
      "Produse și servicii: hidratare, nutriție, logistică, premii, produse promoționale sau kituri",
      "Susținere dedicată în campania Autism 24h sau Bursele Specialiștilor",
      "Campanie internă Formular 230 (3,5%) în rândul angajaților",
      "Pachet co-creat 100% pe obiectivele companiei",
    ],
  },
];

export default function ParteneriatPage() {
  const [videoOpen, setVideoOpen] = useState(false);
  const [copiedKey, setCopiedKey] = useState("");
  const burse = useBurseProgress();

  usePageMeta(STATIC_META["/parteneriat"]);

  async function copyText(key, value) {
    try {
      await navigator.clipboard.writeText(value);
      setCopiedKey(key);
      setTimeout(() => setCopiedKey(""), 2200);
    } catch {}
  }

  return (
    <div className="overflow-x-clip">
      {/* HERO */}
      <section className="relative overflow-hidden bg-ink text-paper">
        <img
          src="/images/hero1.webp"
          srcSet="/images/hero1-800.webp 800w, /images/hero1-1000.webp 1000w, /images/hero1.webp 1600w"
          sizes="100vw"
          width={1600}
          height={1200}
          alt="Asociația Binderbubi Run & Hike - Mediaș"
          fetchPriority="high"
          decoding="sync"
          className="absolute inset-0 w-full h-full object-cover opacity-35"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-ink via-ink/85 to-ink/45" />

        <div className="relative z-10 max-w-6xl mx-auto px-6 md:px-8 pt-16 pb-14 md:pt-22 md:pb-18">
          <div className="flex items-center gap-3 mb-5">
            <img
              src="/images/logo-brh.webp"
              width={48}
              height={48}
              alt="Asociația Binderbubi Run & Hike"
              className="w-12 h-12 object-contain shrink-0"
            />
            <div>
              <p className="font-display font-bold uppercase tracking-wide text-sm text-paper">
                Asociația Binderbubi Run &amp; Hike
              </p>
              <p className="font-mono text-xs uppercase tracking-[0.2em] text-[#ff751f]">
                Mediaș · Jud. Sibiu · CIF {ORG_CIF}
              </p>
            </div>
          </div>

          <h1 className="font-display text-4xl sm:text-6xl md:text-7xl leading-[0.95] font-black uppercase text-paper mb-5 max-w-4xl">
            Parteneriat pentru sport, comunitate și{" "}
            <span className="text-[#ff751f]">sprijin local în Mediaș</span>
          </h1>
          <p className="text-paper/80 max-w-2xl text-base md:text-lg leading-relaxed mb-8">
            Construim cea mai activă comunitate de alergare din Mediaș și transformăm kilometrii
            alergați în sprijin concret pentru copiii cu nevoi speciale, vizibilitate autentică
            offline și digitală și evenimente sportive locale - cu{" "}
            <strong className="text-paper">cost net ZERO prin credit fiscal</strong>.
          </p>

          <div className="flex flex-wrap items-center gap-3.5">
            <a
              href={PDF_URL}
              download="Prezentare_Companii_Binderbubi.pdf"
              onClick={() => trackAction("parteneriat_pdf", "/parteneriat")}
              className="inline-flex items-center gap-2.5 bg-trail text-paper font-display font-bold uppercase tracking-wide px-7 py-4 hover:bg-paper hover:text-ink transition-colors"
            >
              <Download className="w-4 h-4" />
              Descarcă prezentarea PDF
            </a>
            <a
              href="#video"
              className="inline-flex items-center gap-2.5 bg-paper/10 backdrop-blur-sm border border-paper/30 text-paper font-display font-bold uppercase tracking-wide px-7 py-4 hover:bg-paper hover:text-ink transition-colors"
            >
              <Play className="w-4 h-4" />
              Vezi video (1:11)
            </a>
            <a
              href="#contact-parteneriat"
              className="inline-flex items-center gap-2 text-paper/85 hover:text-[#ff751f] font-display font-bold uppercase tracking-wide text-sm px-3 py-3 transition-colors"
            >
              Contact direct
              <ArrowRight className="w-4 h-4" />
            </a>
          </div>
        </div>

        {/* KPI STRIP */}
        <div className="relative z-10 border-t border-paper/15 bg-ink/80">
          <div className="max-w-6xl mx-auto px-6 md:px-8 py-6 grid grid-cols-2 lg:grid-cols-4 gap-6">
            {HERO_KPIS.map((k) => (
              <div key={k.label}>
                <p className="font-display text-3xl md:text-4xl font-black text-[#ff751f] leading-none">
                  {k.value}
                </p>
                <p className="font-mono text-xs uppercase tracking-wider text-paper/70 mt-1.5">
                  {k.label}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>
      <TopoDivider className="-mt-1" />

      {/* VIDEO PREZENTARE */}
      <section id="video" className="max-w-5xl mx-auto px-6 md:px-8 py-14 md:py-18">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-7">
          <SectionHeader
            eyebrow="Video Prezentare · 1 min 11 sec"
            title="Povestea noastră"
            accent="în imagini"
            subtitle="Alergările de grup din Mediaș, rezultatele de la Autism 24h, Bursele Specialiștilor și prima ediție Mediaș Summer Trails 2027."
            className="mb-0"
          />
          <a
            href={YOUTUBE_URL}
            target="_blank"
            rel="noreferrer"
            onClick={() => trackAction("parteneriat_video", "/parteneriat")}
            className="inline-flex items-center gap-1.5 font-mono text-xs uppercase tracking-wider text-trail hover:text-ink shrink-0"
          >
            Deschide pe YouTube
            <ExternalLink className="w-3.5 h-3.5" />
          </a>
        </div>

        <div className="relative aspect-video w-full overflow-hidden bg-ink border border-ink/15 shadow-2xl">
          {videoOpen ? (
            <iframe
              src={`https://www.youtube-nocookie.com/embed/${YOUTUBE_ID}?autoplay=1&rel=0`}
              title="Prezentare Asociația Binderbubi Run & Hike Mediaș"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
              allowFullScreen
              className="absolute inset-0 w-full h-full border-0"
            />
          ) : (
            <button
              type="button"
              onClick={() => {
                setVideoOpen(true);
                trackAction("parteneriat_video", "/parteneriat");
              }}
              aria-label="Redă videoclipul de prezentare Asociația Binderbubi Run & Hike"
              className="group relative w-full h-full text-left cursor-pointer"
            >
              <img
                src="/images/parteneriat-video-poster.webp"
                srcSet="/images/parteneriat-video-poster-800.webp 800w, /images/parteneriat-video-poster.webp 1600w"
                sizes="(max-width: 1024px) 100vw, 1024px"
                width={1600}
                height={900}
                decoding="async"
                alt="Video prezentare Asociația Binderbubi Run & Hike Mediaș"
                className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.02]"
              />
              <div className="absolute inset-0 bg-ink/25 group-hover:bg-ink/15 transition-colors flex items-center justify-center">
                <span className="w-20 h-20 md:w-24 md:h-24 rounded-full bg-[#ff751f] text-ink flex items-center justify-center shadow-2xl transition-transform duration-300 group-hover:scale-110">
                  <Play className="w-9 h-9 md:w-10 md:h-10 fill-current ml-1" />
                </span>
              </div>
              <span className="absolute bottom-4 right-4 bg-ink/85 text-paper font-mono text-xs uppercase tracking-wider px-3 py-1.5 border border-paper/20">
                1:11 · Full HD
              </span>
            </button>
          )}
        </div>
      </section>

      {/* CELE 4 PROIECTE */}
      <section className="border-y border-ink/10 bg-white/60">
        <div className="max-w-6xl mx-auto px-6 md:px-8 py-14 md:py-18">
          <SectionHeader
            eyebrow="Ce susții alături de noi"
            title="Cele 4 proiecte"
            accent="ale asociației"
            subtitle="Activitate constantă în Mediaș pe tot parcursul anului - de la alergările săptămânale gratuite până la proiecte caritabile locale și competiții de trail."
          />

          <div className="grid md:grid-cols-2 gap-6">
            {/* Proiectul 01 */}
            <div className="bg-white border border-ink/15 border-t-4 border-t-moss p-7 flex flex-col">
              <div className="flex items-center justify-between gap-3 mb-4">
                <span className="font-mono text-xs font-bold uppercase tracking-[0.2em] text-moss">
                  Proiectul 01 · Comunitate
                </span>
                <Users className="w-5 h-5 text-moss" />
              </div>
              <h3 className="font-display text-3xl font-black uppercase text-ink mb-2">
                Alergările de grup
              </h3>
              <p className="font-mono text-xs uppercase tracking-wider text-trail font-semibold mb-3">
                52 săptămâni/an · 2 alergări pe săptămână · distanțe 4-21 km
              </p>
              <p className="text-sm text-ink/75 leading-relaxed mb-5">
                Întâlniri gratuite în fiecare marți și joi (plus weekend) pentru toate nivelurile,
                pe <strong>7 trasee GPX verificate</strong> în jurul Mediașului, incluzând segmente
                pe Via Transilvanica, Cetatea Mediașului și Lacul Ighiș. Evenimentele comunitare au
                adunat <strong>200+ participanți</strong> la Mediaș Coffee Run chiar și pe zăpadă.
              </p>
              <Link
                to="/alergari"
                className="mt-auto inline-flex items-center gap-2 font-display font-bold uppercase text-sm text-ink hover:text-trail transition-colors"
              >
                Vezi alergările și traseele GPX
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>

            {/* Proiectul 02 */}
            <div className="bg-white border border-ink/15 border-t-4 border-t-trail p-7 flex flex-col">
              <div className="flex items-center justify-between gap-3 mb-4">
                <span className="font-mono text-xs font-bold uppercase tracking-[0.2em] text-trail">
                  Proiectul 02 · Ultramaraton Caritabil
                </span>
                <Sparkles className="w-5 h-5 text-trail" />
              </div>
              <h3 className="font-display text-3xl font-black uppercase text-ink mb-2">
                Autism 24h Mamaia
              </h3>
              <p className="font-mono text-xs uppercase tracking-wider text-trail font-semibold mb-3">
                1.665 km alergați · 64.630 LEI donați · 161,6% din obiectiv
              </p>
              <p className="text-sm text-ink/75 leading-relaxed mb-5">
                24 de alergători din Mediaș în 2 echipe (<strong>Binderbubi Running Mediaș</strong>{" "}
                - 969 km și <strong>Bean Roasters Running Mediaș</strong> - 696 km) au alergat 24h
                continuu pe nisip, depășind cu <strong>+61,6%</strong> obiectivul de 40.000 LEI.
                Kiturile de terapie și echipamentele au fost livrate direct către{" "}
                <strong>Centrul Terapeutic „Pruncul Isus” Mediaș (Caritas)</strong> și{" "}
                <strong>Asociația „Sfântul Casian” Mediaș</strong>.
              </p>
              <Link
                to="/autism24h"
                className="mt-auto inline-flex items-center gap-2 font-display font-bold uppercase text-sm text-trail hover:text-ink transition-colors"
              >
                Vezi echipele și rezultatele Autism 24h
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>

            {/* Proiectul 03 */}
            <div className="bg-white border border-ink/15 border-t-4 border-t-gold p-7 flex flex-col">
              <div className="flex items-center justify-between gap-3 mb-4">
                <span className="font-mono text-xs font-bold uppercase tracking-[0.2em] text-gold">
                  Proiectul 03 · Proiect Caritabil Mediaș
                </span>
                <Heart className="w-5 h-5 text-trail" />
              </div>
              <h3 className="font-display text-3xl font-black uppercase text-ink mb-2">
                Bursele Specialiștilor
              </h3>
              <p className="font-mono text-xs uppercase tracking-wider text-trail font-semibold mb-3">
                Pruncul Isus (Caritas) &amp; Asociația Sfântul Casian
              </p>
              <p className="text-sm text-ink/75 leading-relaxed mb-4">
                Finanțăm burse lunare și sprijin direct pentru terapeuții din Mediaș care lucrează
                cu copii cu autism, dizabilități și dificultăți de dezvoltare.{" "}
                <strong>10% din fiecare taxă de înscriere la MST 2027</strong> intră automat în
                fondul proiectului.
              </p>
              <BurseProgressBar
                raised={burse.raised}
                goal={burse.goal}
                compact
                className="mb-5 pt-3 border-t border-ink/10"
              />
              <Link
                to="/bursele-specialistilor"
                className="mt-auto inline-flex items-center gap-2 font-display font-bold uppercase text-sm text-trail hover:text-ink transition-colors"
              >
                Detalii Bursele Specialiștilor
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>

            {/* Proiectul 04 */}
            <div className="bg-ink text-paper border border-ink border-t-4 border-t-[#ff751f] p-7 flex flex-col">
              <div className="flex items-center justify-between gap-3 mb-4">
                <span className="font-mono text-xs font-bold uppercase tracking-[0.2em] text-[#ff751f]">
                  Proiectul 04 · Prima Ediție Trail
                </span>
                <img
                  src="/images/mst-logo-2.webp"
                  width={56}
                  height={40}
                  loading="lazy"
                  decoding="async"
                  alt="Mediaș Summer Trails"
                  className="h-9 w-auto object-contain"
                />
              </div>
              <h3 className="font-display text-3xl font-black uppercase text-paper mb-2">
                Mediaș Summer Trails 2027
              </h3>
              <p className="font-mono text-xs uppercase tracking-wider text-[#ff751f] font-semibold mb-3">
                19 Iunie 2027 · Șura Binder · Țintă: 500 alergători (+ familii)
              </p>
              <p className="text-sm text-paper/80 leading-relaxed mb-5">
                Prima ediție a concursului de trail running din Mediaș, pentru profesioniști,
                amatori și familii: <strong>Cursa Regină 24K (+684 m D+)</strong>,{" "}
                <strong>12K (+348 m)</strong>, <strong>6,5K (+155 m)</strong> și{" "}
                <strong>Family Run 1,4K (Adult 18+ &amp; copil)</strong>. Oportunitate majoră de
                prezență de brand offline și digital.
              </p>
              <Link
                to="/summertrails"
                className="mt-auto inline-flex items-center gap-2 font-display font-bold uppercase text-sm text-[#ff751f] hover:text-paper transition-colors"
              >
                Vezi traseele și detaliile MST 2027
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* PACHETE DE PARTENERIAT */}
      <section id="pachete" className="max-w-6xl mx-auto px-6 md:px-8 py-14 md:py-18">
        <SectionHeader
          eyebrow="Parteneriate Modulare"
          title="Pachete de"
          accent="parteneriat"
          subtitle="Alege nivelul de implicare potrivit companiei tale - toate pachetele pot fi adaptate și susținute prin credit fiscal cu cost net zero."
        />

        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {PACKAGES.map((pkg) => (
            <div
              key={pkg.id}
              className={`border border-t-4 ${pkg.accentBar} p-6 flex flex-col ${
                pkg.featured
                  ? "bg-ink text-paper border-ink shadow-xl"
                  : "bg-white text-ink border-ink/15"
              }`}
            >
              <span
                className={`inline-block self-start font-mono text-[10px] font-bold uppercase tracking-wider px-2.5 py-1 mb-4 ${pkg.badgeClass}`}
              >
                {pkg.badge}
              </span>
              <h3 className="font-display text-2xl font-black uppercase leading-tight">
                {pkg.name}
              </h3>
              <p
                className={`font-mono text-2xl font-bold mt-1 mb-5 pb-4 border-b ${
                  pkg.featured
                    ? "text-[#ff751f] border-paper/15"
                    : "text-trail border-ink/10"
                }`}
              >
                {pkg.price}
              </p>

              <ul className="space-y-2.5 text-sm leading-snug mb-6">
                {pkg.perks.map((perk) => (
                  <li key={perk} className="flex items-start gap-2">
                    <CheckCircle2
                      className={`w-4 h-4 shrink-0 mt-0.5 ${
                        pkg.featured ? "text-[#ff751f]" : "text-trail"
                      }`}
                    />
                    <span className={pkg.featured ? "text-paper/85" : "text-ink/80"}>{perk}</span>
                  </li>
                ))}
              </ul>

              <p
                className={`mt-auto pt-4 border-t text-xs font-mono ${
                  pkg.featured
                    ? "border-paper/15 text-gold"
                    : "border-ink/10 text-mist"
                }`}
              >
                {pkg.footer}
              </p>
            </div>
          ))}
        </div>

        {/* AVANTAJ FISCAL 2026 */}
        <div className="mt-10 bg-ink text-paper border-l-4 border-l-gold p-7 md:p-9">
          <div className="grid lg:grid-cols-12 gap-8 items-start">
            <div className="lg:col-span-4 space-y-3">
              <span className="inline-flex items-center gap-1.5 font-mono text-xs uppercase tracking-[0.2em] text-gold">
                <ShieldCheck className="w-4 h-4" />
                Cadru Fiscal 2026
              </span>
              <h3 className="font-display text-3xl md:text-4xl font-black uppercase leading-none text-paper">
                Avantaj fiscal: <span className="text-gold">cost net ZERO</span>
              </h3>
              <p className="text-sm text-paper/75 leading-relaxed">
                Conform Legii nr. 32/1994 și Codului Fiscal art. 25 alin. (4) lit. i), sponsorizarea
                se scade direct din impozitul pe profit datorat statului.
              </p>
              <div className="inline-block bg-gold/10 border border-gold/40 px-3.5 py-2 font-mono text-xs text-gold leading-relaxed">
                CIF: <strong>{ORG_CIF}</strong> · Înscrisă în Registrul entităților/unităților de
                cult ANAF
              </div>
            </div>

            <div className="lg:col-span-8 grid sm:grid-cols-3 gap-4">
              <div className="bg-paper/5 border border-paper/15 p-5">
                <p className="font-display text-2xl font-black uppercase text-[#ff751f] mb-2">
                  20% Impozit / 0,75% CA
                </p>
                <p className="text-xs md:text-sm text-paper/80 leading-relaxed">
                  Companiile plătitoare de impozit pe profit beneficiază de credit fiscal integral
                  în limita valorii minime dintre 20% din impozitul pe profit și 0,75% din cifra de
                  afaceri.
                </p>
              </div>
              <div className="bg-paper/5 border border-paper/15 p-5">
                <p className="font-display text-2xl font-black uppercase text-[#ff751f] mb-2">
                  Direct sau Formular 177
                </p>
                <p className="text-xs md:text-sm text-paper/80 leading-relaxed">
                  1. Direct pe baza contractului de sponsorizare până la 31 decembrie. 2. Retroactiv
                  prin Declarația 177 în SPV pentru plafonul neconsumat - până la 25 iunie anul
                  următor.
                </p>
              </div>
              <div className="bg-moss/25 border border-moss-light/35 p-5 flex flex-col">
                <p className="font-display text-2xl font-black uppercase text-moss-light mb-2">
                  Formular 230 (3,5%)
                </p>
                <p className="text-xs md:text-sm text-paper/80 leading-relaxed mb-4">
                  Creditul fiscal se aplică exclusiv plătitorilor de impozit pe profit.
                  Microîntreprinderile și angajații pot susține prin produse, echipe sau Formularul
                  230 (3,5%).
                </p>
                <Formular230 className="mt-auto inline-flex items-center justify-center gap-1.5 bg-moss text-paper font-display font-bold uppercase text-xs tracking-wide px-4 py-2.5 hover:bg-paper hover:text-ink transition-colors">
                  Completează 230
                </Formular230>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* PARTENERI EXISTENȚI (18 PARTENERI) */}
      <section className="border-y border-ink/10 bg-white/70">
        <div className="max-w-5xl mx-auto px-6 py-8">
          <PartnersSection
            label="Parteneri care construiesc împreună cu noi în Mediaș"
            items={parteneriatPartners}
          />
        </div>
      </section>

      {/* CONTACT DIRECT & DATE JURIDICE/BANCARE */}
      <section id="contact-parteneriat" className="max-w-5xl mx-auto px-6 md:px-8 py-14 md:py-18">
        <SectionHeader
          eyebrow="Pașii următori"
          title="Hai să construim"
          accent="împreună"
          subtitle="Alege proiectul sau pachetul potrivit, semnăm rapid contractul de sponsorizare în format PDF și pornim parteneriatul."
        />

        <div className="grid md:grid-cols-2 gap-6">
          {/* Contact direct */}
          <div className="bg-ink text-paper p-7 md:p-8 flex flex-col">
            <div className="flex items-center gap-2 text-[#ff751f] font-mono text-xs font-bold uppercase mb-3">
              <Building2 className="w-4 h-4" />
              Persoană de contact
            </div>
            <h3 className="font-display text-3xl font-black uppercase text-paper mb-1">
              {ORG_PRESIDENT}
            </h3>
            <p className="font-mono text-xs uppercase tracking-wider text-gold mb-6">
              Președinte · Asociația Binderbubi Run &amp; Hike
            </p>

            <div className="space-y-3 text-sm mb-8">
              <a
                href={`mailto:${ORG_EMAIL}`}
                onClick={() => trackAction("parteneriat_contact", "/parteneriat")}
                className="flex items-center gap-3 text-paper/90 hover:text-[#ff751f] transition-colors font-mono"
              >
                <Mail className="w-4 h-4 text-[#ff751f] shrink-0" />
                <span>{ORG_EMAIL}</span>
              </a>
              <a
                href="tel:+40725990001"
                onClick={() => trackAction("parteneriat_contact", "/parteneriat")}
                className="flex items-center gap-3 text-paper/90 hover:text-[#ff751f] transition-colors font-mono"
              >
                <Phone className="w-4 h-4 text-[#ff751f] shrink-0" />
                <span>{ORG_PHONE}</span>
              </a>
            </div>

            <div className="mt-auto flex flex-wrap gap-3">
              <a
                href={`mailto:${ORG_EMAIL}?subject=Parteneriat%20Asocia%C8%9Bia%20Binderbubi%20Run%20%26%20Hike`}
                onClick={() => trackAction("parteneriat_contact", "/parteneriat")}
                className="inline-flex items-center gap-2 bg-[#ff751f] text-ink font-display font-bold uppercase tracking-wide text-sm px-6 py-3.5 hover:bg-paper transition-colors"
              >
                <Mail className="w-4 h-4" />
                Trimite email
              </a>
              <a
                href={PDF_URL}
                download="Prezentare_Companii_Binderbubi.pdf"
                onClick={() => trackAction("parteneriat_pdf", "/parteneriat")}
                className="inline-flex items-center gap-2 border border-paper/30 text-paper font-display font-bold uppercase tracking-wide text-sm px-5 py-3.5 hover:bg-paper hover:text-ink transition-colors"
              >
                <FileText className="w-4 h-4" />
                Descarcă PDF
              </a>
            </div>
          </div>

          {/* Date juridice & bancare */}
          <div className="bg-white border border-ink/15 border-l-4 border-l-trail p-7 md:p-8 flex flex-col">
            <div className="flex items-center gap-2 text-trail font-mono text-xs font-bold uppercase mb-3">
              <Landmark className="w-4 h-4" />
              Date juridice &amp; bancare
            </div>
            <h3 className="font-display text-2xl font-black uppercase text-ink mb-4">
              Asociația Binderbubi Run &amp; Hike
            </h3>

            <div className="bg-paper/80 border border-ink/10 p-4 text-xs font-mono space-y-2 mb-6">
              <p>
                <span className="text-ink/55">CIF:</span>{" "}
                <strong className="text-ink">{ORG_CIF}</strong>
              </p>
              <p className="break-all">
                <span className="text-ink/55">IBAN:</span>{" "}
                <strong className="text-trail">{ORG_IBAN}</strong>
              </p>
              <p>
                <span className="text-ink/55">Bancă:</span>{" "}
                <strong className="text-ink">{ORG_BANK}</strong>
              </p>
              <p>
                <span className="text-ink/55">Statut fiscal:</span>{" "}
                <strong className="text-ink">
                  Înscrisă în Registrul entităților/unităților de cult ANAF
                </strong>
              </p>
            </div>

            <div className="mt-auto flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => copyText("iban", ORG_IBAN)}
                className="inline-flex items-center gap-2 bg-ink hover:bg-trail text-paper font-display font-bold uppercase text-xs tracking-wide px-5 py-3 transition-colors"
              >
                {copiedKey === "iban" ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                {copiedKey === "iban" ? "IBAN copiat!" : "Copiază IBAN"}
              </button>
              <button
                type="button"
                onClick={() => copyText("cif", ORG_CIF)}
                className="inline-flex items-center gap-2 border border-ink text-ink hover:bg-ink hover:text-paper font-display font-bold uppercase text-xs tracking-wide px-5 py-3 transition-colors"
              >
                {copiedKey === "cif" ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                {copiedKey === "cif" ? "CIF copiat!" : "Copiază CIF"}
              </button>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
