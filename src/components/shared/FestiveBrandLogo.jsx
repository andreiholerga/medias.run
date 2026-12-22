// Set to false after the winter holidays to instantly revert to the regular BRH logo
export const CHRISTMAS_MODE = true;

const BULB_COLORS = [
  "#EF4444", // roșu Crăciun
  "#FFD166", // auriu cald
  "#22C55E", // verde brad
  "#38BDF8", // albastru gheață
  "#F59E0B", // chihlimbar cald
];

// 10 lights positioned evenly around a circle of radius 27 inside viewBox 0 0 64 64
const LIGHTS = Array.from({ length: 10 }, (_, idx) => {
  const angle = (idx / 10) * Math.PI * 2 - Math.PI / 2;
  const cx = Number((32 + Math.cos(angle) * 26.8).toFixed(2));
  const cy = Number((32 + Math.sin(angle) * 26.8).toFixed(2));
  return {
    id: idx,
    cx,
    cy,
    color: BULB_COLORS[idx % BULB_COLORS.length],
    delay: `${((idx % 2) * 0.85 + (idx % 3) * 0.15).toFixed(2)}s`,
  };
});

export default function FestiveBrandLogo({
  sizeClass = "h-10 md:h-11 w-10 md:w-11",
  width = 44,
  height = 44,
  loading,
  alt = "Asociația Binderbubi Run & Hike",
}) {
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
        viewBox="0 0 64 64"
        aria-hidden="true"
        className="pointer-events-none absolute -inset-1.5 w-[calc(100%+12px)] h-[calc(100%+12px)] z-20 overflow-visible"
      >
        {/* Subtle festive evergreen fairy-light wire */}
        <circle
          cx="32"
          cy="32"
          r="26.8"
          fill="none"
          stroke="#2f5d34"
          strokeWidth="1.25"
          strokeDasharray="3 2.5"
          opacity="0.7"
        />

        {/* Twinkling lights around the circular badge */}
        {LIGHTS.map((b) => (
          <g key={b.id}>
            <circle
              cx={b.cx}
              cy={b.cy}
              r="4.2"
              fill={b.color}
              className="xmas-halo"
              style={{ animationDelay: b.delay }}
            />
            <circle
              cx={b.cx}
              cy={b.cy}
              r="2.15"
              fill={b.color}
              stroke="#161A17"
              strokeWidth="0.45"
              className="xmas-bulb"
              style={{ animationDelay: b.delay }}
            />
            <circle
              cx={b.cx - 0.55}
              cy={b.cy - 0.55}
              r="0.6"
              fill="#FFFFFF"
              opacity="0.9"
            />
          </g>
        ))}
      </svg>
    </span>
  );
}
