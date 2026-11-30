const R_EARTH_M = 6371000;
const gpxCache = new Map();

function haversineMeters(lat1, lon1, lat2, lon2) {
  const toRad = (deg) => (deg * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) ** 2;
  return 2 * R_EARTH_M * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

export function parseGpxXml(xmlText) {
  const doc = new DOMParser().parseFromString(xmlText, "application/xml");
  if (doc.querySelector("parsererror")) {
    throw new Error("Fișierul GPX nu este un XML valid.");
  }

  let nodes = Array.from(doc.querySelectorAll("trkpt"));
  if (!nodes.length) {
    nodes = Array.from(doc.querySelectorAll("rtept"));
  }
  if (!nodes.length) {
    throw new Error("Fișierul GPX nu conține puncte de traseu.");
  }

  const name =
    doc.querySelector("trk > name")?.textContent?.trim() ||
    doc.querySelector("metadata > name")?.textContent?.trim() ||
    "";

  const rawPoints = [];
  for (const pt of nodes) {
    const lat = Number.parseFloat(pt.getAttribute("lat"));
    const lon = Number.parseFloat(pt.getAttribute("lon"));
    if (!Number.isFinite(lat) || !Number.isFinite(lon)) continue;
    const eleNode = pt.querySelector("ele");
    const ele = eleNode ? Number.parseFloat(eleNode.textContent) : null;
    rawPoints.push({
      lat,
      lon,
      ele: Number.isFinite(ele) ? ele : null,
    });
  }

  if (!rawPoints.length) {
    throw new Error("Nu s-au găsit coordonate valide în GPX.");
  }

  let totalMeters = 0;
  let gainMeters = 0;
  let lastSmoothedEle = rawPoints[0].ele;
  let minEle = Infinity;
  let maxEle = -Infinity;
  const profile = [];

  for (let i = 0; i < rawPoints.length; i++) {
    const p = rawPoints[i];
    if (i > 0) {
      totalMeters += haversineMeters(rawPoints[i - 1].lat, rawPoints[i - 1].lon, p.lat, p.lon);
    }
    if (p.ele !== null) {
      if (p.ele < minEle) minEle = p.ele;
      if (p.ele > maxEle) maxEle = p.ele;
      if (lastSmoothedEle !== null) {
        const diff = p.ele - lastSmoothedEle;
        // Small threshold avoids GPS elevation noise inflating D+
        if (diff > 1.5) {
          gainMeters += diff;
          lastSmoothedEle = p.ele;
        } else if (diff < -1.5) {
          lastSmoothedEle = p.ele;
        }
      } else {
        lastSmoothedEle = p.ele;
      }
      profile.push({ distKm: totalMeters / 1000, ele: p.ele });
    }
  }

  // Downsample coordinates if extremely dense (> 1200 pts) to keep Leaflet silky smooth
  const step = Math.max(1, Math.floor(rawPoints.length / 1000));
  const latLngs = [];
  for (let i = 0; i < rawPoints.length; i += step) {
    latLngs.push([rawPoints[i].lat, rawPoints[i].lon]);
  }
  const lastRaw = rawPoints[rawPoints.length - 1];
  const lastAdded = latLngs[latLngs.length - 1];
  if (lastAdded[0] !== lastRaw.lat || lastAdded[1] !== lastRaw.lon) {
    latLngs.push([lastRaw.lat, lastRaw.lon]);
  }

  // Downsample elevation profile to <= 120 samples
  const sampledProfile = [];
  if (profile.length > 1) {
    const pStep = Math.max(1, Math.floor(profile.length / 120));
    for (let i = 0; i < profile.length; i += pStep) {
      sampledProfile.push(profile[i]);
    }
    const lastP = profile[profile.length - 1];
    if (sampledProfile[sampledProfile.length - 1] !== lastP) {
      sampledProfile.push(lastP);
    }
  }

  const start = latLngs[0];
  const end = latLngs[latLngs.length - 1];
  const isLoop = haversineMeters(start[0], start[1], end[0], end[1]) < 120;

  return {
    name,
    latLngs,
    start,
    end,
    isLoop,
    distanceKm: Number((totalMeters / 1000).toFixed(2)),
    elevationGainM: Math.round(gainMeters),
    minEle: Number.isFinite(minEle) ? Math.round(minEle) : null,
    maxEle: Number.isFinite(maxEle) ? Math.round(maxEle) : null,
    profile: sampledProfile,
  };
}

export async function loadGpxFromUrl(url) {
  if (gpxCache.has(url)) {
    return gpxCache.get(url);
  }
  const promise = fetch(url)
    .then((res) => {
      if (!res.ok) throw new Error(`Nu am putut încărca traseul (${res.status})`);
      return res.text();
    })
    .then(parseGpxXml)
    .catch((err) => {
      gpxCache.delete(url);
      throw err;
    });

  gpxCache.set(url, promise);
  return promise;
}
