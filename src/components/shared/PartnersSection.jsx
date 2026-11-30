export default function PartnersSection({ label, items = [] }) {
  if (!items.length) return null;
  return (
    <div className="py-8">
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
            className="opacity-75 hover:opacity-100 transition-all hover:-translate-y-0.5"
          >
            {p.img ? (
              <img src={p.img} alt={p.name} loading="lazy" className="h-10 md:h-12 w-auto object-contain" />
            ) : (
              <span className="font-display font-bold uppercase text-sm text-ink/75">{p.name}</span>
            )}
          </a>
        ))}
      </div>
    </div>
  );
}
