import { useEffect, useRef, useState } from "react";
import { Layers, Maximize2, Minimize2, RotateCcw } from "lucide-react";
import { loadGpxFromUrl, parseGpxXml } from "./parseGpx.js";
import ElevationProfile from "./ElevationProfile.jsx";

const TILE_LAYERS = {
  osm: {
    label: "Stradă",
    url: "https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png",
    attribution: '&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noreferrer">OpenStreetMap</a>',
    maxZoom: 18,
  },
  topo: {
    label: "Topo",
    url: "https://{s}.tile.opentopomap.org/{z}/{x}/{y}.png",
    attribution: '&copy; <a href="https://opentopomap.org" target="_blank" rel="noreferrer">OpenTopoMap</a>',
    maxZoom: 17,
  },
};

function makeMarkerIcon(L, label, bg) {
  return L.divIcon({
    className: "",
    html: `<div style="display:flex;align-items:center;justify-content:center;width:24px;height:24px;border-radius:9999px;background:${bg};color:#F1EEE6;font-family:'JetBrains Mono',monospace;font-size:11px;font-weight:700;border:2px solid #F1EEE6;box-shadow:0 2px 6px rgba(0,0,0,0.35);">${label}</div>`,
    iconSize: [24, 24],
    iconAnchor: [12, 12],
  });
}

let leafletPromise = null;
function loadLeaflet() {
  if (!leafletPromise) {
    leafletPromise = Promise.all([
      import("leaflet"),
      import("leaflet/dist/leaflet.css"),
    ]).then(([mod]) => mod.default || mod);
  }
  return leafletPromise;
}

export default function GpxMap({
  gpxUrl,
  gpxText,
  title = "Traseu GPX",
  accent = "#C7361F",
  heightClass = "h-56",
  showElevation = true,
  onParsed,
}) {
  const wrapperRef = useRef(null);
  const mapElRef = useRef(null);
  const mapRef = useRef(null);
  const tileLayerRef = useRef(null);
  const boundsRef = useRef(null);
  const onParsedRef = useRef(onParsed);
  onParsedRef.current = onParsed;

  const [inView, setInView] = useState(Boolean(gpxText));
  const [layerKey, setLayerKey] = useState("osm");
  const [fullscreen, setFullscreen] = useState(false);
  const [parsed, setParsed] = useState(null);
  const [status, setStatus] = useState("idle"); // idle | loading | ready | error
  const [errorMsg, setErrorMsg] = useState("");

  // Lazy-activate map when card approaches viewport
  useEffect(() => {
    if (inView) return;
    const el = wrapperRef.current;
    if (!el || typeof IntersectionObserver === "undefined") {
      setInView(true);
      return;
    }
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setInView(true);
          io.disconnect();
        }
      },
      { rootMargin: "80px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [inView]);

  // Load & parse GPX data
  useEffect(() => {
    if (!inView || (!gpxUrl && !gpxText)) return;
    let cancelled = false;
    setStatus("loading");
    setErrorMsg("");

    const task = gpxText ? Promise.resolve(parseGpxXml(gpxText)) : loadGpxFromUrl(gpxUrl);
    task
      .then((data) => {
        if (cancelled) return;
        setParsed(data);
        setStatus("ready");
        if (onParsedRef.current) onParsedRef.current(data);
      })
      .catch((err) => {
        if (cancelled) return;
        setStatus("error");
        setErrorMsg(err?.message || "Eroare la încărcarea traseului GPX.");
      });

    return () => {
      cancelled = true;
    };
  }, [inView, gpxUrl, gpxText]);

  // Initialize Leaflet map once parsed data is ready (deferred to idle frame so interactions stay crisp)
  useEffect(() => {
    if (status !== "ready" || !parsed || !mapElRef.current) return;
    let cancelled = false;
    let idleHandle = null;

    const init = () => {
      if (cancelled || !mapElRef.current) return;
      loadLeaflet().then((L) => {
        if (cancelled || !mapElRef.current) return;

        if (mapRef.current) {
          mapRef.current.remove();
          mapRef.current = null;
        }

        const map = L.map(mapElRef.current, {
          scrollWheelZoom: false,
          zoomControl: true,
          attributionControl: true,
        });

        const layerCfg = TILE_LAYERS[layerKey] || TILE_LAYERS.osm;
        tileLayerRef.current = L.tileLayer(layerCfg.url, {
          attribution: layerCfg.attribution,
          maxZoom: layerCfg.maxZoom,
        }).addTo(map);

        L.polyline(parsed.latLngs, {
          color: "#F1EEE6",
          weight: 6.5,
          opacity: 0.85,
          lineJoin: "round",
        }).addTo(map);

        const routeLine = L.polyline(parsed.latLngs, {
          color: accent,
          weight: 3.5,
          opacity: 0.95,
          lineJoin: "round",
        }).addTo(map);

        if (parsed.isLoop) {
          L.marker(parsed.start, { icon: makeMarkerIcon(L, "S", "#2E7D32") })
            .bindTooltip("Start / Finish", { direction: "top" })
            .addTo(map);
        } else {
          L.marker(parsed.start, { icon: makeMarkerIcon(L, "S", "#2E7D32") })
            .bindTooltip("Start", { direction: "top" })
            .addTo(map);
          L.marker(parsed.end, { icon: makeMarkerIcon(L, "F", accent) })
            .bindTooltip("Finish", { direction: "top" })
            .addTo(map);
        }

        const bounds = routeLine.getBounds();
        boundsRef.current = bounds;
        map.fitBounds(bounds, { padding: [24, 24] });
        mapRef.current = map;
      });
    };

    if (typeof requestIdleCallback === "function") {
      idleHandle = requestIdleCallback(init, { timeout: 250 });
    } else {
      idleHandle = setTimeout(init, 40);
    }

    return () => {
      cancelled = true;
      if (idleHandle !== null) {
        if (typeof cancelIdleCallback === "function") cancelIdleCallback(idleHandle);
        else clearTimeout(idleHandle);
      }
      if (mapRef.current) {
        mapRef.current.remove();
        mapRef.current = null;
      }
    };
  }, [status, parsed, accent]);

  // Swap tile layer without recreating the map
  useEffect(() => {
    if (!mapRef.current) return;
    loadLeaflet().then((L) => {
      if (!mapRef.current) return;
      if (tileLayerRef.current) {
        tileLayerRef.current.remove();
      }
      const cfg = TILE_LAYERS[layerKey] || TILE_LAYERS.osm;
      tileLayerRef.current = L.tileLayer(cfg.url, {
        attribution: cfg.attribution,
        maxZoom: cfg.maxZoom,
      }).addTo(mapRef.current);
      tileLayerRef.current.bringToBack();
    });
  }, [layerKey]);

  // Adjust Leaflet canvas size when toggling fullscreen + enable/disable scroll zoom
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;
    if (fullscreen) {
      map.scrollWheelZoom.enable();
      document.body.style.overflow = "hidden";
    } else {
      map.scrollWheelZoom.disable();
      document.body.style.overflow = "";
    }
    const timer = setTimeout(() => {
      map.invalidateSize();
      if (boundsRef.current) {
        map.fitBounds(boundsRef.current, { padding: [28, 28] });
      }
    }, 80);

    const onKey = (e) => {
      if (e.key === "Escape" && fullscreen) setFullscreen(false);
    };
    if (fullscreen) document.addEventListener("keydown", onKey);

    return () => {
      clearTimeout(timer);
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [fullscreen]);

  function recenter() {
    if (mapRef.current && boundsRef.current) {
      mapRef.current.fitBounds(boundsRef.current, { padding: [24, 24] });
    }
  }

  return (
    <div
      ref={wrapperRef}
      className={
        fullscreen
          ? "fixed inset-0 z-[2100] bg-paper flex flex-col"
          : "relative flex flex-col bg-ink/5"
      }
    >
      {fullscreen && (
        <div className="flex items-center justify-between px-5 py-3 bg-ink text-paper border-b border-paper/10">
          <div>
            <p className="font-display font-bold uppercase text-lg leading-tight">{title}</p>
            {parsed && (
              <p className="font-mono text-xs text-paper/65">
                {parsed.distanceKm} km · +{parsed.elevationGainM} m D+
              </p>
            )}
          </div>
          <button
            type="button"
            onClick={() => setFullscreen(false)}
            aria-label="Ieși din ecran complet"
            className="inline-flex items-center gap-1.5 bg-paper/10 hover:bg-trail px-3.5 py-2 text-xs font-display font-bold uppercase tracking-wide transition-colors"
          >
            <Minimize2 className="w-4 h-4" />
            Închide
          </button>
        </div>
      )}

      <div className={`relative w-full ${fullscreen ? "flex-1 min-h-0" : heightClass}`}>
        <div
          ref={mapElRef}
          aria-label={`Hartă interactivă ${title}`}
          className="w-full h-full z-0"
        />

        {status !== "ready" && (
          <div className="absolute inset-0 z-10 flex items-center justify-center bg-paper-dim/90 px-4 text-center">
            {status === "error" ? (
              <p className="text-xs font-mono text-trail">{errorMsg}</p>
            ) : (
              <p className="text-xs font-mono uppercase tracking-wider text-ink/55">
                Se încarcă harta GPX…
              </p>
            )}
          </div>
        )}

        {status === "ready" && (
          <div className="absolute top-2.5 right-2.5 z-[400] flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => setLayerKey((k) => (k === "osm" ? "topo" : "osm"))}
              title="Schimbă stratul hărții (Stradă / Topo)"
              className="inline-flex items-center gap-1 bg-white/95 hover:bg-ink hover:text-paper text-ink border border-ink/15 px-2.5 py-1.5 text-[11px] font-mono font-semibold shadow-sm transition-colors"
            >
              <Layers className="w-3.5 h-3.5" />
              {layerKey === "osm" ? "Topo" : "Stradă"}
            </button>
            <button
              type="button"
              onClick={recenter}
              title="Centrează traseul"
              aria-label="Centrează traseul"
              className="inline-flex items-center justify-center w-7 h-7 bg-white/95 hover:bg-ink hover:text-paper text-ink border border-ink/15 shadow-sm transition-colors"
            >
              <RotateCcw className="w-3.5 h-3.5" />
            </button>
            {!fullscreen && (
              <button
                type="button"
                onClick={() => setFullscreen(true)}
                title="Hartă pe tot ecranul"
                aria-label="Hartă pe tot ecranul"
                className="inline-flex items-center justify-center w-7 h-7 bg-white/95 hover:bg-ink hover:text-paper text-ink border border-ink/15 shadow-sm transition-colors"
              >
                <Maximize2 className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        )}
      </div>

      {showElevation && parsed && parsed.profile.length > 1 && (
        <ElevationProfile
          profile={parsed.profile}
          accent={accent}
          minEle={parsed.minEle}
          maxEle={parsed.maxEle}
        />
      )}
    </div>
  );
}
