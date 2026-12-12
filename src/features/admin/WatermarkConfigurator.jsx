import { useEffect, useMemo, useRef } from "react";
import { ArrowLeft, ArrowRight, Check } from "lucide-react";
import {
  drawLogosOnContext,
  loadLogoImages,
  WATERMARK_POSITIONS,
} from "../gallery/watermark.js";

const SCALE_PRESETS = [
  { value: 0.06, label: "Mic (6%)" },
  { value: 0.09, label: "Mediu (9%)" },
  { value: 0.12, label: "Mare (12%)" },
  { value: 0.15, label: "Foarte mare (15%)" },
];

export default function WatermarkConfigurator({
  logos = [],
  selectedIds = [],
  position = "bottom-right",
  scale = 0.09,
  opacity = 0.92,
  previewImageUrl = "/images/hero1-800.webp",
  title = "Sigle automate (Watermark)",
  subtitle = "Selectează ce sigle presetate se aplică automat peste pozele noi încărcate în acest album și alege poziția lor.",
  selectLabel = "1. Alege siglele pentru acest album",
  emptyMessage = "Nu există sigle presetate încă. Adaugă sigle în sub-tab-ul „Sigle presetate” de mai sus.",
  footerHint = "Pozele noi încărcate primesc automat siglele selectate, la max 2560px (JPEG 88%) + WebP.",
  onChange,
}) {
  const canvasRef = useRef(null);

  const selectedLogos = useMemo(() => {
    const map = new Map(logos.map((l) => [l.id, l]));
    return selectedIds.map((id) => map.get(id)).filter(Boolean);
  }, [logos, selectedIds]);

  function toggleLogo(id) {
    const exists = selectedIds.includes(id);
    const next = exists ? selectedIds.filter((x) => x !== id) : [...selectedIds, id];
    onChange({ watermark_logo_ids: next });
  }

  function moveLogo(id, dir) {
    const idx = selectedIds.indexOf(id);
    if (idx < 0) return;
    const target = idx + dir;
    if (target < 0 || target >= selectedIds.length) return;
    const next = [...selectedIds];
    [next[idx], next[target]] = [next[target], next[idx]];
    onChange({ watermark_logo_ids: next });
  }

  // Live preview rendering on Canvas using exact same layout engine as real upload
  useEffect(() => {
    let cancelled = false;
    const canvas = canvasRef.current;
    if (!canvas) return;

    async function render() {
      const bgImg = new Image();
      bgImg.crossOrigin = "anonymous";
      bgImg.src = previewImageUrl || "/images/hero1-800.webp";
      await new Promise((resolve) => {
        bgImg.onload = resolve;
        bgImg.onerror = resolve;
      });
      if (cancelled) return;

      const logoImgs = await loadLogoImages(selectedLogos);
      if (cancelled) return;

      const w = 640;
      const h = 400;
      canvas.width = w;
      canvas.height = h;
      const ctx = canvas.getContext("2d");
      if (!ctx) return;

      if (bgImg.naturalWidth > 0) {
        // Cover-fit background image
        const ratio = Math.max(w / bgImg.naturalWidth, h / bgImg.naturalHeight);
        const dw = bgImg.naturalWidth * ratio;
        const dh = bgImg.naturalHeight * ratio;
        ctx.drawImage(bgImg, (w - dw) / 2, (h - dh) / 2, dw, dh);
      } else {
        const grad = ctx.createLinearGradient(0, 0, w, h);
        grad.addColorStop(0, "#1c2420");
        grad.addColorStop(1, "#3e5245");
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, w, h);
      }

      if (logoImgs.length > 0) {
        drawLogosOnContext(ctx, w, h, logoImgs, { position, scale, opacity });
      }
    }

    render();
    return () => {
      cancelled = true;
    };
  }, [previewImageUrl, selectedLogos, position, scale, opacity]);

  return (
    <div className="border border-ink/15 bg-paper/40 p-4 md:p-5 space-y-5">
      <div>
        <h4 className="font-display text-base font-black uppercase text-ink">
          {title}
        </h4>
        <p className="text-xs text-ink/65 mt-0.5">
          {subtitle}
        </p>
      </div>

      {logos.length === 0 ? (
        <p className="text-xs font-mono text-mist bg-white border border-ink/10 p-3">
          {emptyMessage}
        </p>
      ) : (
        <div className="space-y-3">
          <p className="font-mono text-[11px] uppercase tracking-wider text-ink/60">
            {selectLabel} ({selectedIds.length} selectate)
          </p>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2.5">
            {logos.map((logo) => {
              const orderIdx = selectedIds.indexOf(logo.id);
              const active = orderIdx >= 0;
              return (
                <div
                  key={logo.id}
                  className={`border p-2.5 transition-colors flex flex-col gap-2 ${
                    active ? "border-trail bg-white shadow-sm" : "border-ink/15 bg-white/70 hover:border-ink/35"
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => toggleLogo(logo.id)}
                    className="flex flex-col items-center gap-1.5 text-center w-full"
                  >
                    <div className="relative w-full h-14 bg-[#e5e2db] flex items-center justify-center p-2">
                      <img
                        src={logo.image_url}
                        alt={logo.name}
                        className="max-h-full max-w-full object-contain"
                      />
                      {active && (
                        <span className="absolute top-1 right-1 inline-flex items-center gap-0.5 bg-trail text-paper font-mono text-[10px] font-bold px-1.5 py-0.5">
                          <Check className="w-2.5 h-2.5" />
                          {orderIdx + 1}
                        </span>
                      )}
                    </div>
                    <span className="text-[11px] font-semibold text-ink truncate w-full">
                      {logo.name}
                    </span>
                  </button>

                  {active && selectedIds.length > 1 && (
                    <div className="flex items-center justify-center gap-1 pt-1 border-t border-ink/10">
                      <button
                        type="button"
                        onClick={() => moveLogo(logo.id, -1)}
                        disabled={orderIdx === 0}
                        aria-label="Mută la stânga"
                        className="p-1 text-ink/60 hover:text-trail disabled:opacity-25"
                      >
                        <ArrowLeft className="w-3.5 h-3.5" />
                      </button>
                      <span className="font-mono text-[10px] text-mist">#{orderIdx + 1}</span>
                      <button
                        type="button"
                        onClick={() => moveLogo(logo.id, 1)}
                        disabled={orderIdx === selectedIds.length - 1}
                        aria-label="Mută la dreapta"
                        className="p-1 text-ink/60 hover:text-trail disabled:opacity-25"
                      >
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      <div className="grid md:grid-cols-2 gap-5 items-start">
        <div className="space-y-4">
          <div>
            <p className="font-mono text-[11px] uppercase tracking-wider text-ink/60 mb-2">
              2. Poziție pe fotografie
            </p>
            <div className="grid grid-cols-3 gap-2">
              {WATERMARK_POSITIONS.map((pos) => (
                <button
                  key={pos.id}
                  type="button"
                  onClick={() => onChange({ watermark_position: pos.id })}
                  className={`px-2.5 py-2.5 text-xs font-display font-bold uppercase tracking-wide border transition-colors ${
                    position === pos.id
                      ? "bg-trail text-paper border-trail"
                      : "bg-white text-ink/75 border-ink/15 hover:border-trail"
                  }`}
                >
                  {pos.label}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label
                htmlFor="wm-scale"
                className="block font-mono text-[11px] uppercase tracking-wider text-ink/60 mb-1"
              >
                Dimensiune sigle
              </label>
              <select
                id="wm-scale"
                value={String(scale)}
                onChange={(e) => onChange({ watermark_scale: Number(e.target.value) })}
                className="w-full bg-white border border-ink/20 px-3 py-2 text-xs text-ink"
              >
                {SCALE_PRESETS.map((s) => (
                  <option key={s.value} value={String(s.value)}>
                    {s.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="wm-opacity"
                className="block font-mono text-[11px] uppercase tracking-wider text-ink/60 mb-1"
              >
                Opacitate ({Math.round(opacity * 100)}%)
              </label>
              <input
                id="wm-opacity"
                type="range"
                min="0.4"
                max="1"
                step="0.05"
                value={opacity}
                onChange={(e) => onChange({ watermark_opacity: Number(e.target.value) })}
                className="w-full accent-trail mt-2"
              />
            </div>
          </div>
        </div>

        {/* Live Visual Preview */}
        <div>
          <p className="font-mono text-[11px] uppercase tracking-wider text-ink/60 mb-2">
            Previzualizare live
          </p>
          <div className="border border-ink/20 bg-ink overflow-hidden">
            <canvas ref={canvasRef} className="w-full h-auto block" />
          </div>
          <p className="text-[11px] text-ink/55 mt-1.5">
            {footerHint}
          </p>
        </div>
      </div>
    </div>
  );
}
