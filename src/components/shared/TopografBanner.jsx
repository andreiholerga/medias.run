import { ArrowUpRight } from "lucide-react";
import { trackAction } from "../../utils/trackEvent.js";

const TOPOGRAF_URL = "https://topograf-medias.ro";

export default function TopografBanner() {
  return (
    <a
      href={TOPOGRAF_URL}
      target="_blank"
      rel="noopener noreferrer"
      onClick={() => trackAction("landsat_banner")}
      aria-label="LANDSAT Vector Application — Topograf Mediaș (topograf-medias.ro)"
      className="group relative block overflow-hidden bg-[#0a1f2e] text-white border-b border-[#3fa9d4]/25"
    >
      {/* Fluid radial cyan/blue glow matching topograf-medias.ro */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "radial-gradient(ellipse 38% 140% at 14% 50%, rgba(63,169,212,0.22), transparent 70%), radial-gradient(ellipse 32% 130% at 86% 50%, rgba(46,111,150,0.24), transparent 70%)",
        }}
      />

      {/* Subtle topographic contour lines + radar rings matching topograf-medias.ro */}
      <svg
        aria-hidden="true"
        viewBox="0 0 1440 120"
        preserveAspectRatio="xMidYMid slice"
        className="pointer-events-none absolute inset-0 h-full w-full opacity-30"
      >
        <g fill="none" stroke="#3fa9d4" strokeWidth="1" opacity="0.5">
          <path d="M-40 95 C140 40, 290 125, 480 62 C670 0, 840 105, 1040 48 C1220 -2, 1340 72, 1480 35" />
          <path d="M-40 65 C170 12, 330 96, 530 34 C730 -20, 900 84, 1110 26 C1280 -18, 1380 48, 1480 14" />
          <path d="M-40 118 C190 76, 360 132, 570 86 C770 42, 950 122, 1170 76 C1320 44, 1400 94, 1480 68" />
          <path d="M-40 34 C190 -10, 380 64, 600 12 C810 -32, 990 52, 1210 8 C1340 -16, 1420 22, 1480 0" />
        </g>
        <g fill="none" stroke="#3fa9d4" strokeWidth="1.2" opacity="0.45">
          <circle cx="140" cy="48" r="24" />
          <circle cx="140" cy="48" r="46" opacity="0.65" />
          <circle cx="140" cy="48" r="72" opacity="0.35" />
        </g>
      </svg>

      {/* Content — exact height & container width as Navbar (h-16 md:h-[72px]) */}
      <div className="relative z-10 max-w-6xl mx-auto px-5 md:px-8 min-h-16 md:h-[72px] py-2.5 md:py-0 flex items-center justify-between gap-4">
        {/* Brand logo */}
        <div className="flex items-center gap-3 min-w-0">
          <img
            src="/images/logo-landsat.webp"
            width={160}
            height={40}
            loading="eager"
            decoding="async"
            alt="LANDSAT — Vector Application Topografie inginerească"
            className="h-7 sm:h-8 md:h-9 w-auto object-contain brightness-0 invert shrink-0"
          />
          <span className="hidden xl:inline-block h-6 w-px bg-white/15 shrink-0" aria-hidden="true" />
          <span className="hidden xl:inline-block font-mono text-[10px] uppercase tracking-[0.18em] text-[#3fa9d4]/90 shrink-0">
            ANCPI · Mediaș
          </span>
        </div>

        {/* Center tagline from topograf-medias.ro */}
        <p className="hidden lg:block text-sm text-white/85 truncate tracking-[-0.01em]">
          Construim cu încredere, măsurând cu{" "}
          <span className="text-[#3fa9d4] font-semibold">precizie</span>.
        </p>

        {/* Pill CTA matching .btn.btn-ghost from topograf-medias.ro */}
        <span className="inline-flex items-center gap-1.5 shrink-0 rounded-full border border-white/35 bg-white/[0.04] px-3.5 md:px-4 py-1.5 text-xs font-semibold tracking-wide text-white transition-colors group-hover:bg-white/15 group-hover:border-[#3fa9d4]">
          <span className="hidden sm:inline">topograf-medias.ro</span>
          <span className="sm:hidden">Topograf Mediaș</span>
          <ArrowUpRight className="w-3.5 h-3.5 text-[#3fa9d4] transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
        </span>
      </div>
    </a>
  );
}
