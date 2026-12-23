import { useId } from "react";

// Set to false after the winter holidays to instantly revert to the regular BRH logo
export const CHRISTMAS_MODE = true;

// Clean circular cord completely outside the logo rim (r = 33.2),
// with 12 classic C7 teardrop bulbs pointing outward around the perimeter.
// viewBox is 0 0 80 80; logo circle sits centered at (40, 40) with radius ~29.3
const BULBS = [
  { x: 40.0, y: 6.8, rot: -180, color: "#EF4444", grad: "xmasGlowRed", delay: "0.00s", dur: "1.65s" },
  { x: 56.6, y: 11.25, rot: -150, color: "#FFD166", grad: "xmasGlowGold", delay: "0.84s", dur: "1.95s" },
  { x: 68.75, y: 23.4, rot: -120, color: "#22C55E", grad: "xmasGlowGreen", delay: "0.32s", dur: "1.55s" },
  { x: 73.2, y: 40.0, rot: -90, color: "#38BDF8", grad: "xmasGlowBlue", delay: "1.18s", dur: "2.10s" },
  { x: 68.75, y: 56.6, rot: -60, color: "#EF4444", grad: "xmasGlowRed", delay: "0.52s", dur: "1.75s" },
  { x: 56.6, y: 68.75, rot: -30, color: "#FFD166", grad: "xmasGlowGold", delay: "1.36s", dur: "1.85s" },
  { x: 40.0, y: 73.2, rot: 0, color: "#22C55E", grad: "xmasGlowGreen", delay: "0.18s", dur: "2.00s" },
  { x: 23.4, y: 68.75, rot: 30, color: "#38BDF8", grad: "xmasGlowBlue", delay: "0.96s", dur: "1.60s" },
  { x: 11.25, y: 56.6, rot: 60, color: "#EF4444", grad: "xmasGlowRed", delay: "0.42s", dur: "1.90s" },
  { x: 6.8, y: 40.0, rot: 90, color: "#FFD166", grad: "xmasGlowGold", delay: "1.24s", dur: "1.70s" },
  { x: 11.25, y: 23.4, rot: 120, color: "#22C55E", grad: "xmasGlowGreen", delay: "0.66s", dur: "2.05s" },
  { x: 23.4, y: 11.25, rot: 150, color: "#38BDF8", grad: "xmasGlowBlue", delay: "1.08s", dur: "1.80s" },
];

export default function FestiveBrandLogo({
  sizeClass = "h-10 md:h-11 w-10 md:w-11",
  width = 44,
  height = 44,
  loading,
  alt = "Asociația Binderbubi Run & Hike",
}) {
  const uid = useId().replace(/:/g, "");
  const src = CHRISTMAS_MODE ? "/images/logo-brh-christmas.webp" : "/images/logo-brh.webp";

  if (!CHRISTMAS_MODE) {
    return (
      <img
        src={src}
        width={width}
        height={height}
        loading={loading}
        decoding="async"
        alt={alt}
        className={`${sizeClass} object-contain`}
      />
    );
  }

  return (
    <span className={`relative inline-flex items-center justify-center shrink-0 ${sizeClass}`}>
      <img
        src={src}
        width={width}
        height={height}
        loading={loading}
        decoding="async"
        alt={alt}
        className="w-full h-full object-contain relative z-10"
      />
      <svg
        viewBox="0 0 80 80"
        aria-hidden="true"
        className="pointer-events-none absolute -inset-2 w-[calc(100%+16px)] h-[calc(100%+16px)] z-20 overflow-visible"
      >
        <defs>
          <radialGradient id={`${uid}-xmasGlowRed`}>
            <stop offset="0%" stopColor="#EF4444" stopOpacity="0.85" />
            <stop offset="55%" stopColor="#EF4444" stopOpacity="0.3" />
            <stop offset="100%" stopColor="#EF4444" stopOpacity="0" />
          </radialGradient>
          <radialGradient id={`${uid}-xmasGlowGold`}>
            <stop offset="0%" stopColor="#FFD166" stopOpacity="0.9" />
            <stop offset="55%" stopColor="#FFD166" stopOpacity="0.32" />
            <stop offset="100%" stopColor="#FFD166" stopOpacity="0" />
          </radialGradient>
          <radialGradient id={`${uid}-xmasGlowGreen`}>
            <stop offset="0%" stopColor="#22C55E" stopOpacity="0.85" />
            <stop offset="55%" stopColor="#22C55E" stopOpacity="0.3" />
            <stop offset="100%" stopColor="#22C55E" stopOpacity="0" />
          </radialGradient>
          <radialGradient id={`${uid}-xmasGlowBlue`}>
            <stop offset="0%" stopColor="#38BDF8" stopOpacity="0.85" />
            <stop offset="55%" stopColor="#38BDF8" stopOpacity="0.3" />
            <stop offset="100%" stopColor="#38BDF8" stopOpacity="0" />
          </radialGradient>
          <radialGradient id={`${uid}-xmasGlowAmber`}>
            <stop offset="0%" stopColor="#F59E0B" stopOpacity="0.88" />
            <stop offset="55%" stopColor="#F59E0B" stopOpacity="0.32" />
            <stop offset="100%" stopColor="#F59E0B" stopOpacity="0" />
          </radialGradient>
        </defs>

        {/* Clean circular pine-green cord around the outside of the logo */}
        <circle
          cx="40"
          cy="40"
          r="33.2"
          fill="none"
          stroke="#2a5c2c"
          strokeWidth="1.45"
          opacity="0.9"
        />

        {/* Classic teardrop/C7 Christmas bulbs with sockets & soft radial glow */}
        {BULBS.map((b, idx) => (
          <g key={idx} transform={`translate(${b.x} ${b.y}) rotate(${b.rot})`}>
            {/* Soft radial glow halo */}
            <circle
              cx="0"
              cy="3.6"
              r="6.5"
              fill={`url(#${uid}-${b.grad})`}
              className="xmas-halo"
              style={{ animationDelay: b.delay, animationDuration: b.dur }}
            />
            {/* Miniature green bulb socket attached to cord */}
            <rect
              x="-1.2"
              y="-0.6"
              width="2.4"
              height="1.9"
              rx="0.5"
              fill="#235425"
              stroke="#122813"
              strokeWidth="0.35"
            />
            {/* Teardrop / classic C7 glass bulb body */}
            <g
              className="xmas-bulb"
              style={{ animationDelay: b.delay, animationDuration: b.dur }}
            >
              <path
                d="M -1.45 1.1 C -2.2 2.5, -1.9 4.9, 0 6.2 C 1.9 4.9, 2.2 2.5, 1.45 1.1 Z"
                fill={b.color}
                stroke="#161A17"
                strokeWidth="0.45"
                strokeLinejoin="round"
              />
              {/* Tiny glass specular highlight */}
              <path
                d="M -0.65 2.1 C -0.9 2.95, -0.8 4.0, -0.3 4.6"
                fill="none"
                stroke="#FFFFFF"
                strokeWidth="0.58"
                strokeLinecap="round"
                opacity="0.9"
              />
            </g>
          </g>
        ))}
      </svg>
    </span>
  );
}
