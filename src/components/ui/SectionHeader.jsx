import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";

export default function SectionHeader({
  eyebrow,
  title,
  accent,
  subtitle,
  actionTo,
  actionLabel,
  className = "mb-10",
}) {
  return (
    <div className={`flex flex-col sm:flex-row sm:items-end justify-between gap-4 ${className}`}>
      <div>
        {eyebrow && (
          <span className="inline-block font-mono text-xs font-medium tracking-[0.2em] uppercase text-trail mb-2">
            {eyebrow}
          </span>
        )}
        <h2 className="font-display text-3xl md:text-4xl font-black uppercase leading-none text-ink">
          {title}
          {accent ? (
            <>
              {" "}
              <span className="text-trail">{accent}</span>
            </>
          ) : (
            <span className="text-trail">.</span>
          )}
        </h2>
        {subtitle && <p className="text-ink/65 mt-3 max-w-2xl leading-relaxed">{subtitle}</p>}
      </div>
      {actionTo && actionLabel && (
        <Link
          to={actionTo}
          className="inline-flex items-center gap-1.5 font-display font-bold uppercase tracking-wide text-sm text-trail hover:text-ink transition-colors shrink-0"
        >
          {actionLabel}
          <ArrowRight className="w-4 h-4" />
        </Link>
      )}
    </div>
  );
}
