import { Link } from "react-router-dom";

const MST_PATH = "/summertrails";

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
        className="block mx-auto w-auto max-w-full h-auto max-h-[150px] md:max-h-[240px] transition-opacity duration-300 group-hover:opacity-90"
      />
    </Link>
  );
}
