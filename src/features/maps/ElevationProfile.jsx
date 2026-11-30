import { useState } from "react";

export default function ElevationProfile({ profile = [], accent = "#C7361F", minEle, maxEle }) {
  const [hoverIdx, setHoverIdx] = useState(null);

  if (!profile || profile.length < 2) return null;

  const W = 360;
  const H = 68;
  const padX = 4;
  const padTop = 8;
  const padBottom = 8;
  const maxDist = Math.max(0.01, profile[profile.length - 1].distKm);
  const lo = minEle ?? Math.min(...profile.map((p) => p.ele));
  const hi = maxEle ?? Math.max(...profile.map((p) => p.ele));
  const span = Math.max(10, hi - lo);

  const toX = (d) => padX + (d / maxDist) * (W - padX * 2);
  const toY = (e) => H - padBottom - ((e - lo) / span) * (H - padTop - padBottom);

  const linePath = profile
    .map((p, i) => `${i === 0 ? "M" : "L"}${toX(p.distKm).toFixed(1)} ${toY(p.ele).toFixed(1)}`)
    .join(" ");

  const areaPath = `${linePath} L${toX(maxDist).toFixed(1)} ${(H - padBottom).toFixed(1)} L${padX} ${(H - padBottom).toFixed(1)} Z`;
  const active = hoverIdx !== null ? profile[hoverIdx] : null;

  function onPointerMove(e) {
    const rect = e.currentTarget.getBoundingClientRect();
    const ratio = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
    const idx = Math.round(ratio * (profile.length - 1));
    setHoverIdx(idx);
  }

  return (
    <div className="bg-paper/60 border-t border-ink/10 px-3 py-2">
      <div className="flex items-center justify-between text-[11px] font-mono text-ink/60 mb-1">
        <span>Profil elevație</span>
        {active ? (
          <span className="text-ink font-semibold">
            {active.distKm.toFixed(1)} km · {Math.round(active.ele)} m
          </span>
        ) : (
          <span>
            {Math.round(lo)} m – {Math.round(hi)} m
          </span>
        )}
      </div>
      <svg
        viewBox={`0 0 ${W} ${H}`}
        className="w-full h-14 select-none touch-none"
        role="img"
        aria-label="Profil de elevație al traseului"
        onPointerMove={onPointerMove}
        onPointerLeave={() => setHoverIdx(null)}
      >
        <path d={areaPath} fill={accent} fillOpacity="0.16" />
        <path d={linePath} fill="none" stroke={accent} strokeWidth="2" strokeLinejoin="round" />
        {active && (
          <>
            <line
              x1={toX(active.distKm)}
              x2={toX(active.distKm)}
              y1={padTop}
              y2={H - padBottom}
              stroke="#161A17"
              strokeOpacity="0.3"
              strokeDasharray="2 2"
            />
            <circle cx={toX(active.distKm)} cy={toY(active.ele)} r="3.5" fill={accent} />
          </>
        )}
      </svg>
    </div>
  );
}
