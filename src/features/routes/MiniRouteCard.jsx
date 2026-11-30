import { Download } from "lucide-react";
import GpxMap from "../maps/GpxMap.jsx";
import { useLightbox } from "../../components/shared/Lightbox.jsx";

export default function MiniRouteCard({ route, accent = "text-trail", accentHex = "#AC0000" }) {
  const { openImage } = useLightbox();

  return (
    <article className="bg-white border border-ink/10 hover:border-trail/60 hover:shadow-md transition-all flex flex-col overflow-hidden">
      {route.gpx ? (
        <GpxMap
          gpxUrl={route.gpx}
          title={route.name}
          accent={accentHex}
          heightClass="h-48"
          showElevation={false}
        />
      ) : route.img ? (
        <button
          type="button"
          onClick={() => openImage(route.img, route.name)}
          className="block overflow-hidden h-48 bg-ink/5"
        >
          <img
            src={route.img}
            alt={route.name}
            loading="lazy"
            className="w-full h-full object-cover hover:scale-105 transition-transform duration-500 cursor-zoom-in"
          />
        </button>
      ) : null}

      <div className="p-4 flex flex-col flex-1">
        <span className={`font-mono text-xs tracking-wide ${accent}`}>{route.tag}</span>
        <h3 className="font-display font-bold text-lg mb-3">{route.name}</h3>
        {route.gpx ? (
          <a
            href={route.gpx}
            download
            className="mt-auto inline-flex items-center gap-2 self-start bg-ink text-paper text-xs font-display font-bold uppercase tracking-wide px-4 py-2.5 hover:bg-trail transition-colors"
          >
            <Download className="w-3.5 h-3.5" />
            Descarcă GPX
          </a>
        ) : (
          route.note && <p className="mt-auto text-xs text-mist leading-relaxed">{route.note}</p>
        )}
      </div>
    </article>
  );
}
