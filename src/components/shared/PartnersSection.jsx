export default function PartnersSection({ label, items = [] }) {
  if (!items.length) return null;
  return (
    <div className="py-8 [content-visibility:auto] [contain-intrinsic-size:auto_220px]">
      <p className="text-center font-display text-xs font-bold tracking-[0.3em] uppercase text-mist mb-8">
        {label}
      </p>
      <div className="flex flex-wrap items-center justify-center gap-x-10 gap-y-8">
        {items.map((p) => (
          <a
            key={p.name}
            href={p.href}
            target={p.href && p.href !== "#" ? "_blank" : undefined}
            rel={p.href && p.href !== "#" ? "noreferrer" : undefined}
            className="min-h-[40px] md:min-h-[48px] flex items-center opacity-75 hover:opacity-100 transition-all hover:-translate-y-0.5"
          >
            {p.img ? (
              <img
                src={p.img}
                alt={p.name}
                loading="lazy"
                decoding="async"
                width={140}
                height={48}
                className="h-10 md:h-12 w-auto object-contain"
              />
            ) : (
              <span className="font-display font-bold uppercase text-sm text-ink/75">{p.name}</span>
            )}
          </a>
        ))}
      </div>
    </div>
  );
}
