import usePageMeta from "../../utils/usePageMeta.js";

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
    a: "Poți redirecționa gratuit 3,5% din impozitul pe venit prin Formularul 230 de pe pagina Asociației, poți participa la alergările caritabile sau te poți implica ca voluntar la evenimente.",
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
            <p className="text-ink/75 leading-relaxed">{item.a}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
