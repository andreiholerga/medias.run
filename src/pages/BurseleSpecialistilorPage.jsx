import { useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  Check,
  Copy,
  ExternalLink,
  Heart,
  Landmark,
  Share2,
  Users,
} from "lucide-react";
import Formular230 from "../components/shared/Formular230.jsx";
import SectionHeader from "../components/ui/SectionHeader.jsx";
import TopoDivider from "../components/ui/TopoDivider.jsx";
import BurseProgressBar from "../features/burse/BurseProgressBar.jsx";
import BurseTransfersCalendar from "../features/burse/BurseTransfersCalendar.jsx";
import { formatLei, useBurseProgress } from "../features/burse/useBurseProgress.js";
import usePageMeta from "../utils/usePageMeta.js";
import { BURSE_IBAN, STATIC_META } from "../shared/routeMeta.js";

const IBAN = BURSE_IBAN;

const BENEFICIARIES = [
  {
    index: "01",
    name: "Centrul Terapeutic Pruncul Isus – Mediaș",
    url: "https://www.facebook.com/CaritasRomania/",
    urlLabel: "Caritas România / Facebook",
    paragraphs: [
      "Un loc în care copiii care au nevoie de sprijin specializat beneficiază de servicii terapeutice și de șansa de a-și dezvolta abilitățile, de a progresa și de a câștiga mai multă independență.",
      "În spatele fiecărui copil există o familie, o poveste și multă muncă. Iar în spatele progresului se află specialiști care investesc timp, răbdare, cunoștințe și dedicare.",
    ],
  },
  {
    index: "02",
    name: "Asociația Sfântul Casian – Mediaș",
    url: "https://asca.ro/ro/",
    urlLabel: "asca.ro",
    paragraphs: [
      "O organizație implicată în sprijinirea copiilor care au nevoie de intervenții și servicii specializate în Mediaș.",
      "Prin activitatea sa, Asociația Sfântul Casian contribuie la oferirea unor șanse reale copiilor și familiilor care se confruntă cu provocări importante și care au nevoie de sprijin constant.",
    ],
  },
];

export default function BurseleSpecialistilorPage() {
  const [copiedIban, setCopiedIban] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);
  const burse = useBurseProgress();

  usePageMeta(STATIC_META["/bursele-specialistilor"]);

  async function copyIban() {
    try {
      await navigator.clipboard.writeText(IBAN);
      setCopiedIban(true);
      setTimeout(() => setCopiedIban(false), 2200);
    } catch {}
  }

  async function copyShareLink() {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2200);
    } catch {}
  }

  return (
    <div>
      {/* HERO */}
      <section className="bg-ink text-paper py-16 md:py-22">
        <div className="max-w-5xl mx-auto px-6 md:px-8">
          <span className="inline-flex items-center gap-1.5 bg-trail text-paper text-xs font-display font-bold tracking-[0.26em] uppercase px-3 py-1.5 mb-5">
            <Heart className="w-3.5 h-3.5" />
            Proiect Caritabil • Mediaș
          </span>
          <h1 className="font-display text-5xl sm:text-6xl md:text-7xl leading-[0.9] font-black uppercase mb-5">
            Bursele <span className="text-trail-light">Specialiștilor</span>
          </h1>
          <p className="font-display text-xl md:text-2xl uppercase tracking-wide text-paper/90 mb-4">
            Împreună putem face mai mult!
          </p>
          <p className="text-paper/75 max-w-2xl text-base md:text-lg leading-relaxed mb-8">
            O comunitate care aleargă, se implică și schimbă destine. Prin acest proiect, Asociația{" "}
            <strong className="text-paper">Binderbubi Run &amp; Hike</strong> sprijină două
            organizații din Mediaș care desfășoară o activitate esențială pentru copiii cu
            dizabilități, tulburări din spectrul autist și alte dificultăți de dezvoltare.
          </p>

          <div className="flex flex-wrap items-center gap-3.5">
            <a
              href="#implica-te"
              className="inline-flex items-center gap-2 bg-trail text-paper font-display font-bold uppercase tracking-wide px-7 py-4 hover:bg-paper hover:text-ink transition-colors"
            >
              Cum te poți implica
              <ArrowRight className="w-4 h-4" />
            </a>
            <Formular230 className="inline-flex items-center gap-2 bg-paper/10 border border-paper/30 text-paper font-display font-bold uppercase tracking-wide px-7 py-4 hover:bg-paper hover:text-ink transition-colors" />
          </div>
        </div>
      </section>
      <TopoDivider className="-mt-1" />

      {/* BARĂ DE PROGRES + CALENDAR TRANSFERURI */}
      <section className="max-w-5xl mx-auto px-6 md:px-8 pt-12 md:pt-16 pb-2 space-y-6">
        <BurseProgressBar raised={burse.raised} goal={burse.goal} />
        <BurseTransfersCalendar
          year={burse.transfer_year}
          transferGoal={burse.transfer_goal}
          monthlyTransfers={burse.monthly_transfers}
        />
      </section>

      {/* PE CINE SUSȚINEM */}
      <section className="max-w-5xl mx-auto px-6 md:px-8 py-12 md:py-16">
        <SectionHeader
          eyebrow="Beneficiari locali"
          title="Pe cine"
          accent="susținem"
          subtitle="Două organizații din Mediaș în care specialiștii investesc zilnic timp, răbdare, cunoștințe și dedicare."
        />

        <div className="grid md:grid-cols-2 gap-6">
          {BENEFICIARIES.map((org) => (
            <div
              key={org.name}
              className="bg-white border border-ink/10 border-t-4 border-t-trail p-6 md:p-7 flex flex-col"
            >
              <span className="font-mono text-xs font-bold uppercase tracking-[0.2em] text-trail mb-2">
                Beneficiar {org.index}
              </span>
              <h3 className="font-display text-2xl font-black uppercase text-ink mb-3 leading-tight">
                {org.name}
              </h3>
              <div className="space-y-3 text-sm md:text-base text-ink/75 leading-relaxed mb-6">
                {org.paragraphs.map((p) => (
                  <p key={p}>{p}</p>
                ))}
              </div>
              <a
                href={org.url}
                target="_blank"
                rel="noreferrer"
                className="mt-auto inline-flex items-center gap-1.5 font-display font-bold uppercase text-xs tracking-wide text-trail hover:text-ink transition-colors"
              >
                {org.urlLabel}
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>
          ))}
        </div>
      </section>

      {/* DE CE + OBIECTIV */}
      <section className="bg-white/70 border-y border-ink/10">
        <div className="max-w-5xl mx-auto px-6 md:px-8 py-14 md:py-20 grid lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-7 space-y-4 text-ink/75 text-base md:text-lg leading-relaxed">
            <span className="inline-block font-mono text-xs tracking-[0.2em] uppercase text-trail">
              De ce acest proiect?
            </span>
            <h2 className="font-display text-3xl md:text-4xl font-black uppercase text-ink leading-tight">
              Accesul la terapie nu ar trebui să fie rezervat doar celor care își permit
            </h2>
            <p>
              Există copii care au nevoie de intervenție specializată, dar și familii care întâmpină
              dificultăți în a suporta costurile acestor servicii. Există liste de așteptare și
              există specialiști a căror muncă trebuie susținută pentru ca acești copii să poată
              beneficia de ajutorul de care au nevoie.
            </p>
            <p>
              Prin <strong className="text-ink">„Bursele Specialiștilor”</strong> ne dorim să
              contribuim la susținerea specialiștilor și a serviciilor terapeutice, astfel încât mai
              mulți copii să poată beneficia de intervențiile necesare.
            </p>
            <p className="font-semibold text-ink">
              Nu promitem că putem rezolva toate problemele. Dar putem contribui la rezolvarea
              unora dintre ele.
            </p>
          </div>

          <div className="lg:col-span-5 bg-ink text-paper p-7 md:p-8 border-l-4 border-l-trail">
            <p className="font-mono text-xs uppercase tracking-[0.22em] text-trail-light mb-2">
              Obiectivul campaniei
            </p>
            <p className="font-mono text-4xl md:text-5xl font-bold text-paper tabular-nums mb-4">
              {formatLei(burse.goal)} LEI
            </p>
            <p className="text-sm md:text-base text-paper/80 leading-relaxed mb-4">
              Suma pe care ne propunem să o strângem prin proiectele și evenimentele organizate sau
              susținute de Asociația Binderbubi Run &amp; Hike în cadrul campaniei din 2027.
            </p>
            <p className="text-xs text-paper/60 leading-relaxed">
              Fiecare participant, fiecare donator și fiecare partener ne ajută să transformăm acest
              obiectiv într-un sprijin concret pentru cele două centre și copiii din grija lor.
            </p>
          </div>
        </div>
      </section>

      {/* EVENIMENTE PRIN CARE FACEM BINE */}
      <section className="max-w-5xl mx-auto px-6 md:px-8 py-14 md:py-20">
        <SectionHeader
          eyebrow="Sport & Solidaritate"
          title="Evenimente prin care"
          accent="facem bine"
          subtitle="Credem că fiecare eveniment poate deveni mai mult decât o întâlnire între oameni — poate deveni o oportunitate de a ajuta."
        />

        <div className="grid md:grid-cols-2 gap-6">
          <div className="bg-white border border-ink/10 p-7 flex flex-col">
            <span className="font-mono text-xs uppercase tracking-widest text-mist mb-2">
              6 Decembrie 2026 • Finalizat
            </span>
            <h3 className="font-display text-2xl md:text-3xl font-black uppercase text-ink mb-3">
              Mediaș Coffee Run
            </h3>
            <p className="text-sm md:text-base text-ink/75 leading-relaxed mb-6">
              Am încheiat anul în alergare, cu o întâlnire dedicată mișcării, prieteniei și
              solidarității, aducând comunitatea împreună pentru cauza celor două centre din Mediaș.
            </p>
            <div className="mt-auto flex flex-wrap gap-4">
              <Link
                to="/coffeerun"
                className="inline-flex items-center gap-1.5 font-display font-bold uppercase text-xs tracking-wide text-trail hover:text-ink"
              >
                Detalii Mediaș Coffee Run
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
              <Link
                to="/galerie/medias-coffee-run"
                className="inline-flex items-center gap-1.5 font-display font-bold uppercase text-xs tracking-wide text-ink/70 hover:text-trail"
              >
                Poze Mediaș Coffee Run
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>

          <div className="bg-ink text-paper p-7 flex flex-col border-t-4 border-t-[#ff751f]">
            <span className="font-mono text-xs uppercase tracking-widest text-[#ff751f] mb-2">
              19 Iunie 2027 • Înscrieri deschise
            </span>
            <h3 className="font-display text-2xl md:text-3xl font-black uppercase mb-3">
              Mediaș Summer Trails (MST)
            </h3>
            <p className="text-sm md:text-base text-paper/80 leading-relaxed mb-6">
              Din fiecare taxă de înscriere la Mediaș Summer Trails,{" "}
              <strong className="text-paper">10%</strong> vor fi direcționați către proiectul{" "}
              <strong className="text-paper">„Bursele Specialiștilor”</strong> pentru Centrul
              Terapeutic Pruncul Isus și Asociația Sfântul Casian.
            </p>
            <Link
              to="/summertrails"
              className="mt-auto inline-flex items-center gap-2 self-start bg-[#ff751f] text-ink font-display font-bold uppercase text-xs tracking-wide px-5 py-3 hover:bg-paper transition-colors"
            >
              Vezi Mediaș Summer Trails 2027
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* CUM TE POȚI IMPLICA */}
      <section id="implica-te" className="border-t border-ink/10 bg-white/70">
        <div className="max-w-5xl mx-auto px-6 md:px-8 py-14 md:py-20">
          <SectionHeader
            eyebrow="Implică-te, aleargă, fă bine!"
            title="Cum te poți"
            accent="implica"
            subtitle="Nu trebuie să fii alergător pentru a face parte din această poveste. Oricine poate contribui, iar fiecare gest contează."
          />

          <div className="grid md:grid-cols-2 gap-6">
            {/* 1. Donații directe */}
            <div className="bg-white border border-ink/15 border-l-4 border-l-trail p-6 flex flex-col">
              <div className="flex items-center gap-2 text-trail font-mono text-xs font-bold uppercase mb-2">
                <Landmark className="w-4 h-4" />
                01 · Donații directe
              </div>
              <h3 className="font-display text-2xl font-black uppercase text-ink mb-2">
                Transfer bancar
              </h3>
              <p className="text-sm text-ink/70 leading-relaxed mb-4">
                Poți susține proiectul printr-o donație directă în contul Asociației Binderbubi Run
                &amp; Hike. Orice sumă ne apropie de obiectiv.
              </p>
              <div className="bg-paper/80 border border-ink/10 p-4 text-xs font-mono space-y-1.5 mb-4">
                <p>
                  <span className="text-ink/55">Beneficiar:</span>{" "}
                  <strong className="text-ink">Asociația Binderbubi Run &amp; Hike</strong>
                </p>
                <p className="break-all">
                  <span className="text-ink/55">IBAN:</span>{" "}
                  <strong className="text-trail">{IBAN}</strong>
                </p>
                <p>
                  <span className="text-ink/55">Bancă:</span>{" "}
                  <strong className="text-ink">UniCredit Bank</strong>
                </p>
                <p>
                  <span className="text-ink/55">Detalii plată:</span>{" "}
                  <strong className="text-ink">Bursele Specialiștilor</strong>
                </p>
              </div>
              <button
                type="button"
                onClick={copyIban}
                className="mt-auto inline-flex items-center justify-center gap-2 bg-ink hover:bg-trail text-paper font-display font-bold uppercase text-xs tracking-wide px-5 py-3 transition-colors"
              >
                {copiedIban ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                {copiedIban ? "IBAN copiat!" : "Copiază IBAN"}
              </button>
            </div>

            {/* 2. Participă la evenimente */}
            <div className="bg-white border border-ink/15 p-6 flex flex-col">
              <div className="flex items-center gap-2 text-trail font-mono text-xs font-bold uppercase mb-2">
                <Users className="w-4 h-4" />
                02 · Evenimente sportive
              </div>
              <h3 className="font-display text-2xl font-black uppercase text-ink mb-2">
                Participă la evenimentele noastre
              </h3>
              <p className="text-sm text-ink/70 leading-relaxed mb-6">
                Fie că alergi, mergi pe munte sau vrei să faci parte din comunitate, prin înscrierea
                la evenimentele organizate de noi contribui direct la susținerea cauzelor caritabile
                pe care le promovăm.
              </p>
              <Link
                to="/summertrails"
                className="mt-auto inline-flex items-center justify-center gap-2 bg-trail hover:bg-ink text-paper font-display font-bold uppercase text-xs tracking-wide px-5 py-3 transition-colors"
              >
                Înscrie-te la MST 2027 (10% spre proiect)
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>

            {/* 3. Direcționează 3,5% */}
            <div className="bg-white border border-ink/15 p-6 flex flex-col">
              <div className="flex items-center gap-2 text-trail font-mono text-xs font-bold uppercase mb-2">
                <Heart className="w-4 h-4" />
                03 · Gratuit, în 2 minute
              </div>
              <h3 className="font-display text-2xl font-black uppercase text-ink mb-2">
                Direcționează 3,5% din impozit
              </h3>
              <p className="text-sm text-ink/70 leading-relaxed mb-6">
                Nu este o donație suplimentară din buzunarul tău — este o parte din impozitul deja
                datorat statului, pe care o poți redirecționa prin Formularul 230 către Asociația
                Binderbubi Run &amp; Hike.
              </p>
              <Formular230 className="mt-auto inline-flex items-center justify-center gap-2 bg-trail hover:bg-ink text-paper font-display font-bold uppercase text-xs tracking-wide px-5 py-3 transition-colors">
                Completează Formularul 230
              </Formular230>
            </div>

            {/* 4. Distribuie mesajul */}
            <div className="bg-white border border-ink/15 p-6 flex flex-col">
              <div className="flex items-center gap-2 text-trail font-mono text-xs font-bold uppercase mb-2">
                <Share2 className="w-4 h-4" />
                04 · Vocea comunității
              </div>
              <h3 className="font-display text-2xl font-black uppercase text-ink mb-2">
                Implică-te și distribuie mesajul
              </h3>
              <p className="text-sm text-ink/70 leading-relaxed mb-6">
                Poți face parte din proiect chiar dacă nu poți contribui financiar. Vorbește despre
                această cauză cu prieteni, colegi sau companii — uneori un mesaj distribuit ajunge
                exact la omul care poate face diferența.
              </p>
              <button
                type="button"
                onClick={copyShareLink}
                className="mt-auto inline-flex items-center justify-center gap-2 border border-ink text-ink hover:bg-ink hover:text-paper font-display font-bold uppercase text-xs tracking-wide px-5 py-3 transition-colors"
              >
                {copiedLink ? <Check className="w-4 h-4" /> : <Share2 className="w-4 h-4" />}
                {copiedLink ? "Link copiat!" : "Copiază link-ul paginii"}
              </button>
            </div>
          </div>

          <div className="mt-14 text-center max-w-2xl mx-auto">
            <p className="text-ink/75 leading-relaxed mb-3">
              Nu trebuie să alergi pentru a face parte din echipa noastră. Trebuie doar să-ți dorești
              să faci bine!
            </p>
            <p className="font-display text-2xl md:text-3xl font-black uppercase text-ink">
              Implică-te. Aleargă. <span className="text-trail">Fă bine!</span>
            </p>
            <p className="font-mono text-xs uppercase tracking-widest text-mist mt-2">
              Binderbubi Run &amp; Hike — împreună facem mai mult decât sport
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
