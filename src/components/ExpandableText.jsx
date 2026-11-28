import { useEffect, useRef, useState } from "react";

// Afișează un preview al textului, cu fade și buton "Citește mai mult".
// Butonul apare doar dacă textul e mai înalt decât `collapsedHeight`.
export default function ExpandableText({
  children,
  collapsedHeight = 120, // px
  fadeFrom = "#fadfce", // culoarea fundalului paginii, pentru fade
  accent = "#ff751f",
  moreLabel = "Citește mai mult",
  lessLabel = "Arată mai puțin",
}) {
  const innerRef = useRef(null);
  const [height, setHeight] = useState(0);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const el = innerRef.current;
    if (!el) return;
    const update = () => setHeight(el.offsetHeight);
    update();
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const overflowing = height > collapsedHeight + 24;
  const collapsed = overflowing && !open;

  return (
    <div>
      <div
        className="relative overflow-hidden"
        style={{
          maxHeight: overflowing ? (open ? height : collapsedHeight) : undefined,
          transition: "max-height 0.4s ease",
        }}
      >
        <div ref={innerRef}>{children}</div>
        {collapsed && (
          <div
            className="absolute inset-x-0 bottom-0 h-16 pointer-events-none"
            style={{ background: `linear-gradient(to top, ${fadeFrom}, transparent)` }}
          />
        )}
      </div>
      {overflowing && (
        <button
          onClick={() => setOpen((v) => !v)}
          aria-expanded={open}
          className="mt-3 font-display font-bold uppercase tracking-wide text-sm hover:underline"
          style={{ color: accent }}
        >
          {open ? lessLabel : moreLabel} {open ? "↑" : "↓"}
        </button>
      )}
    </div>
  );
}
