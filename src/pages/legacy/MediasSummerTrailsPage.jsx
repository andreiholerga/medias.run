import { ArrowRight } from "lucide-react";
import CountdownTimer from "../../components/shared/CountdownTimer.jsx";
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

const REGISTER_URL = "https://cronohub.ro/events/medias-summer-trails-2027/registration";
const EVENT_DATE = new Date("June 19, 2027 09:30:00");

export default function MediasSummerTrailsPage() {
  const isMobile = useMediaQuery("(max-width: 767px)");

  usePageMeta({
    title: "Mediaș Summer Trails | MST 2027",
    description:
      "MST 2027 - Mediaș - 19 iunie 2027 - 24k - 12k - 6.5k - Family run - Trasee, Natură, Provocare, Comunitate.",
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
          alt="Mediaș Summer Trails MST 2027. 19 Iunie 2027. Curse: 24k, 12k, 6.5k, Family run"
          fetchPriority="high"
          decoding="sync"
          className="w-full md:max-w-[66%] h-auto aspect-[1600/808] mx-auto"
        />
      </section>

      <section className="max-w-2xl mx-auto px-6 py-10 text-center">
        <p className="uppercase tracking-widest text-sm text-ink/50 mb-3">Au mai rămas</p>
        <CountdownTimer targetDate={EVENT_DATE} accent="text-[#ff751f]" />
      </section>

      <section className="max-w-2xl mx-auto px-6 pb-10 text-center">
        <h1 className="font-display text-3xl md:text-5xl font-black uppercase mb-6">
          19 Iunie 2027
        </h1>
        <a
          href={REGISTER_URL}
          target={REGISTER_URL !== "#" ? "_blank" : undefined}
          rel={REGISTER_URL !== "#" ? "noreferrer" : undefined}
          className="inline-flex items-center gap-2 bg-[#ff751f] text-ink font-display font-bold uppercase tracking-wide text-lg md:text-xl px-10 py-4 hover:bg-ink hover:text-paper transition-colors"
        >
          Înscrie-te acum
          <ArrowRight className="w-5 h-5" />
        </a>
      </section>

      <ChallengeTeaser />

      <section className="max-w-3xl mx-auto px-6 py-10">
        <h2 className="font-display text-2xl md:text-3xl font-black uppercase mb-4">
          Despre<span className="text-trail">.</span>
        </h2>
        <ExpandableText collapsedHeight={260}>
          <MstDescription />
        </ExpandableText>
      </section>

      <section className="max-w-5xl mx-auto px-6 pb-16">
        <h2 className="font-display text-2xl md:text-3xl font-black uppercase mb-6">
          Trasee<span className="text-trail">.</span>
        </h2>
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

      <TopoDivider />
      <section className="max-w-5xl mx-auto px-6 pb-16">
        <PartnersSection label="Organizatori" items={summerTrailsOrganizers} />
        <PartnersSection label="Parteneri" items={summerTrailsPartners} />
      </section>
    </div>
  );
}
