import { Link } from "react-router-dom";

const MST_PATH = "/summertrails";

export default function MstBanner() {
  return (
    <Link
      to={MST_PATH}
      aria-label="Mediaș Summer Trails 2027 - vezi detalii"
      className="flex items-center justify-center bg-[#ff751f] h-[150px] md:h-[240px] overflow-hidden group"
    >
      <img
        src="/images/evenimente/summertrails1.webp"
        srcSet="/images/evenimente/summertrails1-800.webp 800w, /images/evenimente/summertrails1.webp 1600w"
        sizes="(max-width: 768px) 300px, 480px"
        width={1600}
        height={808}
        fetchPriority="high"
        decoding="sync"
        alt="Mediaș Summer Trails MST 2027. 19 Iunie 2027. Curse: 24k, 12k, 6.5k, Family run"
        className="block h-full w-auto max-w-full object-contain transition-opacity duration-300 group-hover:opacity-90"
      />
    </Link>
  );
}
