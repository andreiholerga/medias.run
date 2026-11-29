import { Link } from "react-router-dom";

// Calea paginii Mediaș Summer Trails (schimb-o dacă ruta ta e alta)
const MST_PATH = "/summertrails";

// Înălțimea maximă a bannerului. Poza se micșorează păstrându-și proporțiile,
// iar în laterale se vede fundalul portocaliu. Scrie clasele complete (Tailwind nu citește valori compuse).
const MAX_H_MOBILE = "max-h-[160px]"; // telefon
const MAX_H_DESKTOP = "md:max-h-[280px]"; // calculator (de la 768px în sus)

export default function MstBanner() {
  return (
    <Link
      to={MST_PATH}
      aria-label="Mediaș Summer Trails 2027 - vezi detalii"
      className="block bg-[#ff751f] group"
    >
      <img
        src="/images/evenimente/summertrails1.webp"
        alt="Mediaș Summer Trails MST 2027. 19 Iunie 2027. Curse: 24k, 12k, 6.5k, Family run"
        className={`block mx-auto w-auto max-w-full h-auto ${MAX_H_MOBILE} ${MAX_H_DESKTOP} transition-opacity duration-300 group-hover:opacity-90`}
      />
    </Link>
  );
}
