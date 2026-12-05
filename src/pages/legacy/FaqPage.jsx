import { useState } from "react";
import { Link } from "react-router-dom";
import { Check, Copy } from "lucide-react";
import usePageMeta from "../../utils/usePageMeta.js";

const IBAN = "RO41BACX0000004241256000";

function IbanBox() {
  const [copied, setCopied] = useState(false);

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(IBAN);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {}
  }

  return (
    <div className="mt-4 bg-paper/70 border border-ink/10 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
      <div className="space-y-0.5 text-sm">
        <p className="font-semibold text-ink">Asociația Binderbubi Run &amp; Hike</p>
        <p className="text-ink/70">UniCredit Bank Mediaș</p>
        <p className="font-mono text-xs sm:text-sm font-bold text-ink select-all">
          IBAN: {IBAN}
        </p>
      </div>
      <button
        type="button"
        onClick={handleCopy}
        className="inline-flex items-center justify-center gap-1.5 self-start sm:self-center bg-ink text-paper px-3.5 py-2 text-xs font-display font-bold uppercase tracking-wide hover:bg-trail transition-colors shrink-0"
      >
        {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
        {copied ? "Copiat!" : "Copiază IBAN"}
      </button>
    </div>
  );
}

const FAQS = [
  {
    q: "Pot să vin dacă nu am experiență?",
    a: "Da! Grupul nostru este deschis oricui. Alergăm în ritm confortabil și nimeni nu rămâne singur pe traseu.",
  },
  {
    q: "Când au loc alergările?",
    a: (
      <>
        De obicei ne întâlnim marți și joi. Ora și ziua exactă sunt anunțate pe{" "}
        <a
          href="https://www.facebook.com/people/Binderbubi-Backyard-Running/61571813673482/"
          target="_blank"
          rel="noreferrer"
          className="text-trail font-semibold hover:underline"
        >
          pagina noastră de Facebook.
        </a>
      </>
    ),
  },
  {
    q: "Cum pot descărca și folosi un fișier GPX?",
    a: "Pe pagina Trasee sau în paginile concursurilor poți explora traseul direct pe harta interactivă și poți apăsa «Descarcă GPX» pentru a-l încărca în Garmin Connect, Strava, Coros, Suunto sau aplicații de navigație de pe telefon.",
  },
  {
    q: "Cum pot susține Asociația Binderbubi Run & Hike?",
    a: (
      <div className="space-y-3">
        <p>
          Poți redirecționa gratuit 3,5% din impozitul pe venit prin Formularul 230 de pe{" "}
          <Link to="/asociatie" className="text-trail font-semibold hover:underline">
            pagina Asociației
          </Link>
          , poți participa la alergările caritabile sau te poți implica ca voluntar la evenimente.
        </p>
        <p>
          <strong className="text-ink">Ești firmă?</strong> Ne poți solicita un{" "}
          <a
            href="mailto:medias.run@gmail.com?subject=Contract%20de%20sponsorizare%20Binderbubi%20Run%20%26%20Hike"
            className="text-trail font-semibold hover:underline"
          >
            contract de sponsorizare la medias.run@gmail.com
          </a>{" "}
          și poți dona direct în contul asociației:
        </p>
        <IbanBox />
      </div>
    ),
  },
];

export default function FaqPage() {
  usePageMeta({
    title: "Întrebări frecvente (FAQ) | Binderbubi Run & Hike",
  });

  return (
    <div className="max-w-3xl mx-auto px-6 py-16 md:py-20">
      <span className="inline-block font-mono text-xs tracking-[0.2em] uppercase text-trail mb-2">
        Informații utile
      </span>
      <h1 className="font-display text-4xl md:text-6xl font-black uppercase leading-none mb-10">
        Întrebări <span className="text-trail">Frecvente</span>
      </h1>
      <div className="space-y-4">
        {FAQS.map((item) => (
          <div key={item.q} className="bg-white border border-ink/10 border-l-4 border-l-trail p-6 shadow-sm">
            <h2 className="font-display font-bold text-xl mb-2 text-ink">{item.q}</h2>
            <div className="text-ink/75 leading-relaxed">{item.a}</div>
          </div>
        ))}
      </div>
    </div>
  );
}
