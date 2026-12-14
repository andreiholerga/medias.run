import { useState } from "react";
import { Link } from "react-router-dom";
import { ArrowUpRight } from "lucide-react";

function CardInner({ event }) {
  const isFinished = (event.date || "").toUpperCase().includes("FINALIZAT");
  return (
    <>
      <div className="flex items-center justify-between gap-2 mb-2">
        <span className="font-mono text-[11px] tracking-widest uppercase text-trail">
          {event.eyebrow}
        </span>
        {event.external && <ArrowUpRight className="w-3.5 h-3.5 text-ink/40 group-hover:text-trail" />}
      </div>
      <h3 className="font-display font-bold text-lg leading-tight mb-3 truncate text-ink group-hover:text-trail transition-colors">
        {event.title}
      </h3>
      <div className="relative overflow-hidden aspect-[1/1.38] bg-ink/5">
        <img
          src={event.img}
          alt={event.title}
          width={480}
          height={662}
          loading="lazy"
          decoding="async"
          className="absolute inset-0 w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
        />
      </div>
      <p
        className={`mt-3 text-center font-mono text-xs tracking-wide uppercase ${
          isFinished ? "text-mist" : "text-trail font-semibold"
        }`}
      >
        {event.date}
      </p>
    </>
  );
}

export default function EventsGrid({ events = [] }) {
  const [expanded, setExpanded] = useState(false);

  return (
    <div>
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-5">
        {events.map((event, idx) => {
          const key = event.slug || event.href || event.title;
          const hiddenClass = !expanded && idx >= 4 ? "hidden" : "flex flex-col";
          const cardClass = `group border border-ink/10 bg-white p-3.5 hover:border-trail hover:shadow-lg hover:-translate-y-1 transition-all ${hiddenClass}`;
          return event.external ? (
            <a key={key} href={event.href} target="_blank" rel="noreferrer" className={cardClass}>
              <CardInner event={event} />
            </a>
          ) : (
            <Link key={key} to={event.href} className={cardClass}>
              <CardInner event={event} />
            </Link>
          );
        })}
      </div>
      {events.length > 4 && (
        <div className="flex justify-center mt-8">
          <button
            type="button"
            onClick={() => setExpanded((v) => !v)}
            className="inline-flex items-center gap-2 px-8 py-3 bg-trail text-paper font-display font-bold uppercase tracking-wide text-sm hover:bg-ink transition-colors"
          >
            {expanded ? "Vezi mai puține" : "Vezi toate evenimentele"}
          </button>
        </div>
      )}
    </div>
  );
}
