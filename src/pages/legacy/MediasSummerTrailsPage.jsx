import { ArrowRight, Calendar, MapPin, Users } from "lucide-react";
import CountdownTimer from "../../components/shared/CountdownTimer.jsx";
import CronoHubParticipants from "../../components/shared/CronoHubParticipants.jsx";
import PartnersSection from "../../components/shared/PartnersSection.jsx";
import TopoDivider from "../../components/ui/TopoDivider.jsx";
import ChallengeTeaser from "../../components/shared/ChallengeTeaser.jsx";
import ExpandableText from "../../components/ui/ExpandableText.jsx";
import MstDescription from "../../components/shared/MstDescription.jsx";
import RouteCard from "../../features/routes/RouteCard.jsx";
import RouteAccordionList from "../../features/routes/RouteAccordionList.jsx";
import { summerTrailsRoutes } from "../../features/routes/data/routes.js";
import { summerTrailsOrganizers, summerTrailsPartners } from "../../features/events/data/partners.js";
import useMediaQuery from "../../utils/useMediaQuery.js";
import usePageMeta from "../../utils/usePageMeta.js";
import { trackAction } from "../../utils/trackEvent.js";

const REGISTER_URL = "https://cronohub.ro/events/medias-summer-trails-2027/registration";
const EVENT_DATE = new Date("June 19, 2027 09:30:00");



const MST_FAQS = [
  {
    q: "Când și unde are loc Mediaș Summer Trails 2027 (MST)?",
    a: "Mediaș Summer Trails 2027 (MST 2027) are loc sâmbătă, 19 iunie 2027, în Mediaș, județul Sibiu, pe dealurile și potecile din jurul orașului.",
  },
  {
    q: "Ce probe include concursul de alergare trail MST 2027?",
    a: "Concursul include patru probe pentru toate nivelurile: Cursa Regină (24 km, +684 m D+), Cursa Celor Ambițioși (12 km, +348 m D+), Cursa Scurtă (6,5 km, +155 m D+) și Family Run (1,4 km).",
  },
  {
    q: "Cum mă înscriu la Mediaș Summer Trails 2027?",
    a: "Înscrierile online pentru MST 2027 se fac prin platforma CronoHub, accesând butonul «Înscrie-te acum» de pe această pagină.",
  },
  {
    q: "Pot descărca traseele GPX înainte de cursă?",
    a: "Da! Mai sus pe pagină găsești hărțile interactive cu profil de elevație și buton de descărcare .gpx pentru toate cele 4 probe, compatibile cu Garmin, Strava, Coros, Suunto și telefon.",
  },
  {
    q: "Ce cauză caritabilă susține Mediaș Summer Trails?",
    a: "10% din fiecare taxă de înscriere la MST 2027 merge către proiectul «Bursele Specialiștilor», sprijinind terapeuții de la Centrul Terapeutic Pruncul Isus Mediaș și Asociația Sfântul Casian.",
  },
];

export default function MediasSummerTrailsPage() {
  const isMobile = useMediaQuery("(max-width: 767px)");

  usePageMeta({
    title: "Mediaș Summer Trails 2027 (MST) - Concurs de Alergare Trail în Mediaș, Sibiu",
    description:
      "Înscrie-te la Mediaș Summer Trails (MST 2027), concurs de alergare trail pe 19 iunie 2027 în Mediaș, jud. Sibiu: probe 24K, 12K, 6.5K și Family Run cu trasee GPX.",
    iconSet: "mst",
  });

  return (
    <div className="bg-[#fadfce]">
      <section className="bg-[#ff751f]">
        <img
          src="/images/evenimente/summertrails1.webp"
          srcSet="/images/evenimente/summertrails1-800.webp 800w, /images/evenimente/summertrails1.webp 1600w"
          sizes="(max-width: 768px) 100vw, 66vw"
          width={1600}
          height={808}
          alt="Mediaș Summer Trails MST 2027 — Concurs alergare trail 19 Iunie 2027: 24K, 12K, 6.5K, Family Run"
          fetchPriority="high"
          decoding="sync"
          className="w-full md:max-w-[66%] h-auto aspect-[1600/808] mx-auto"
        />
      </section>

      <section className="max-w-3xl mx-auto px-6 pt-10 pb-6 text-center">
        <span className="inline-block bg-ink text-[#ff751f] font-mono text-xs font-bold tracking-[0.22em] uppercase px-3 py-1 mb-4">
          MST 2027 · Concurs Alergare Trail
        </span>
        <h1 className="font-display text-4xl sm:text-5xl md:text-6xl font-black uppercase leading-[0.95] text-ink mb-4">
          Mediaș Summer Trails <span className="text-[#c94e00]">2027</span>
        </h1>
        <p className="inline-flex flex-wrap items-center justify-center gap-x-4 gap-y-2 font-mono text-xs sm:text-sm text-ink/75 mb-8">
          <span className="inline-flex items-center gap-1.5">
            <Calendar className="w-4 h-4 text-[#c94e00]" />
            19 Iunie 2027 · Ora 09:30
          </span>
          <span className="inline-flex items-center gap-1.5">
            <MapPin className="w-4 h-4 text-[#c94e00]" />
            Mediaș, jud. Sibiu · 24K · 12K · 6.5K · Family Run
          </span>
        </p>

        <div className="mb-8">
          <p className="uppercase tracking-widest text-xs font-mono text-ink/60 mb-3">Au mai rămas</p>
          <CountdownTimer targetDate={EVENT_DATE} accent="text-[#c94e00]" />
        </div>

        <div className="flex flex-wrap items-center justify-center gap-3.5">
          <a
            href={REGISTER_URL}
            target="_blank"
            rel="noreferrer"
            onClick={() => trackAction("mst_register", "/summertrails")}
            className="inline-flex items-center gap-2 bg-[#ff751f] text-ink font-display font-bold uppercase tracking-wide text-lg md:text-xl px-10 py-4 hover:bg-ink hover:text-paper transition-colors"
          >
            Înscrie-te acum la MST 2027
            <ArrowRight className="w-5 h-5" />
          </a>
          <a
            href="#participanti"
            onClick={(e) => {
              e.preventDefault();
              document.getElementById("participanti")?.scrollIntoView({ behavior: "smooth", block: "start" });
            }}
            className="inline-flex items-center gap-2 border-2 border-ink bg-white/70 text-ink font-display font-bold uppercase tracking-wide text-sm md:text-base px-6 py-4 hover:bg-ink hover:text-paper transition-colors"
          >
            <Users className="w-4 h-4" />
            Lista participanților
          </a>
        </div>
      </section>

      <ChallengeTeaser />

      <section className="max-w-3xl mx-auto px-6 py-10">
        <h2 className="font-display text-2xl md:text-3xl font-black uppercase mb-4">
          Despre concursul de trail Mediaș Summer Trails 2027<span className="text-trail">.</span>
        </h2>
        <ExpandableText collapsedHeight={340}>
          <MstDescription />
        </ExpandableText>
      </section>

      <section className="max-w-5xl mx-auto px-6 pb-16">
        <h2 className="font-display text-2xl md:text-3xl font-black uppercase mb-2">
          Trasee GPX - MST 2027<span className="text-trail">.</span>
        </h2>
        <p className="text-sm text-ink/70 mb-6 max-w-2xl">
          Explorează hărțile interactive și profilurile de elevație pentru cele patru probe ale
          concursului de alergare trail 2027 din Mediaș și descarcă fișierele GPX.
        </p>
        {isMobile ? (
          <RouteAccordionList routes={summerTrailsRoutes} />
        ) : (
          <div className="grid sm:grid-cols-2 gap-6">
            {summerTrailsRoutes.map((route) => (
              <RouteCard key={route.id} route={route} accentHex="#ff751f" />
            ))}
          </div>
        )}
      </section>

      {/* PARTICIPANȚI ÎNSCRIȘI (CRONOHUB LIVE) */}
      <CronoHubParticipants
        slug="medias-summer-trails-2027"
        eventTitle="Mediaș Summer Trails 2027"
        theme="light"
      />

      {/* FAQ MST 2027 */}
      <section className="max-w-3xl mx-auto px-6 pb-16 [content-visibility:auto] [contain-intrinsic-size:auto_420px]">
        <h2 className="font-display text-2xl md:text-3xl font-black uppercase mb-6">
          Întrebări frecvente MST 2027<span className="text-trail">.</span>
        </h2>
        <div className="space-y-3">
          {MST_FAQS.map((item, idx) => (
            <details
              key={item.q}
              open={idx === 0}
              className="group bg-white border border-ink/10 border-l-4 border-l-[#ff751f]"
            >
              <summary className="flex items-center justify-between gap-4 cursor-pointer list-none px-5 py-4 font-display font-bold text-lg uppercase text-ink [&::-webkit-details-marker]:hidden">
                <span>{item.q}</span>
                <span className="text-[#c94e00] text-2xl leading-none transition-transform group-open:rotate-45">
                  +
                </span>
              </summary>
              <p className="px-5 pb-5 text-sm md:text-base text-ink/75 leading-relaxed">{item.a}</p>
            </details>
          ))}
        </div>
      </section>

      <TopoDivider />
      <section className="max-w-5xl mx-auto px-6 pb-16">
        <PartnersSection label="Organizatori" items={summerTrailsOrganizers} />
        <PartnersSection label="Parteneri" items={summerTrailsPartners} />
      </section>
    </div>
  );
}
