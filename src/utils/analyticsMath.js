import { addDays, diffDays, monthStart, periodEnd, weekStart, yearStart } from "./stats.js";

export const TZ = "Europe/Bucharest";

export const STATIC_PAGE_LABELS = {
  "/": "Asociația Run & Hike (Acasă)",
  "/alergari": "Alergări săptămânale & Trasee",
  "/bursele-specialistilor": "Bursele Specialiștilor",
  "/parteneriat": "Parteneriat Companii",
  "/summertrails": "Mediaș Summer Trails 2027 (MST)",
  "/trasee": "Trasee GPX Mediaș",
  "/articole": "Articole & Noutăți",
  "/galerie": "Galerie Foto",
  "/asociatie": "Asociația Run & Hike (alias)",
  "/faq": "Întrebări Frecvente",
  "/autism24h": "Autism 24h Mamaia",
  "/coffeerun": "Mediaș Coffee Run",
  "/coffeerun2": "Coffee Run #2",
  "/coffeerunandwine": "Coffee Run & Wine",
  "/provocare": "Provocare",
  "/politica-confidentialitate": "Politică Confidențialitate",
};

export const EVENT_META = {
  mst_register: {
    label: "Înscriere MST (CronoHub)",
    short: "MST Înscriere",
    color: "#E85A3D",
    basePath: "/summertrails",
    hint: "Click-uri pe butonul de înscriere de pe /summertrails",
  },
  high_five: {
    label: "Bate palma! (Homepage)",
    short: "Bate palma",
    color: "#D9A441",
    basePath: "/",
    hint: "Click-uri pe butonul Bate palma! de pe pagina principală",
  },
  formular_230: {
    label: "Formular 230 (3,5%)",
    short: "Formular 230",
    color: "#6E8A63",
    basePath: null,
    hint: "Click-uri pe butoanele Redirecționează 3,5% (toate paginile)",
  },
  landsat_banner: {
    label: "Banner LANDSAT (topograf-medias.ro)",
    short: "LANDSAT Banner",
    color: "#3FA9D4",
    basePath: "/",
    hint: "Click-uri pe bannerul LANDSAT de pe pagina asociației",
  },
  parteneriat_pdf: {
    label: "Descărcare PDF Parteneriat",
    short: "PDF Companii",
    color: "#C7361F",
    basePath: "/parteneriat",
    hint: "Click-uri pe descărcarea prezentării PDF de pe /parteneriat",
  },
  parteneriat_video: {
    label: "Play Video Parteneriat",
    short: "Video Companii",
    color: "#FF751F",
    basePath: "/parteneriat",
    hint: "Click-uri pe videoclipul de prezentare de pe /parteneriat",
  },
  parteneriat_contact: {
    label: "Contact Parteneriat (Email/Tel)",
    short: "Contact Companii",
    color: "#4B5D45",
    basePath: "/parteneriat",
    hint: "Click-uri pe email sau telefon pe pagina /parteneriat",
  },
};

export const PRESETS = [
  { id: "today", label: "Azi", dropdownLabel: "Azi", mode: "today" },
  { id: "1h", label: "1h", dropdownLabel: "Ultima oră (1h)", mode: "hourly", hours: 2, hint: "Ora curentă + ora anterioară" },
  { id: "72h", label: "72h", dropdownLabel: "Ultimele 72 ore (3 zile)", mode: "hourly", hours: 72 },
  { id: "7d", label: "7z", dropdownLabel: "Ultimele 7 zile", mode: "hourly", hours: 168, days: 7 },
  { id: "30d", label: "30z", dropdownLabel: "Ultimele 30 zile", mode: "daily", days: 30 },
  { id: "90d", label: "90z", dropdownLabel: "Ultimele 90 zile", mode: "daily", days: 90 },
  { id: "365d", label: "365z", dropdownLabel: "Ultimul an (365 zile)", mode: "daily", days: 365 },
  { id: "all", label: "Tot", dropdownLabel: "Tot istoricul", mode: "daily", days: null },
  { id: "custom", label: "Interval", dropdownLabel: "Interval personalizat…", mode: "custom" },
];

export function pageLabel(path, titles = {}) {
  if (!path) return "—";
  if (STATIC_PAGE_LABELS[path]) return STATIC_PAGE_LABELS[path];
  if (titles[path]) return titles[path];
  if (path.startsWith("/articole/")) {
    return path.slice("/articole/".length).replace(/-/g, " ");
  }
  if (path.startsWith("/concurs/")) {
    return path.slice("/concurs/".length).replace(/-/g, " ");
  }
  if (path.startsWith("/galerie/")) {
    return "Album: " + path.slice("/galerie/".length).replace(/-/g, " ");
  }
  return path;
}

export function pageCategory(path) {
  if (path.startsWith("/articole/")) return "article";
  if (
    path === "/summertrails" ||
    path === "/autism24h" ||
    path === "/coffeerun" ||
    path === "/coffeerun2" ||
    path === "/coffeerunandwine" ||
    path === "/provocare" ||
    path.startsWith("/concurs/")
  ) {
    return "event";
  }
  return "core";
}

export function parseUtcHour(hourKey) {
  return new Date(`${hourKey}:00:00Z`);
}

export function addUtcHours(hourKey, deltaHours) {
  const ms = parseUtcHour(hourKey).getTime() + deltaHours * 3600000;
  return new Date(ms).toISOString().slice(0, 13);
}

export function diffUtcHours(a, b) {
  return Math.round((parseUtcHour(b).getTime() - parseUtcHour(a).getTime()) / 3600000);
}

const localPartsFormatter = new Intl.DateTimeFormat("en-GB", {
  timeZone: TZ,
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
  hour: "2-digit",
  weekday: "short",
  hour12: false,
});

const WD_MAP = { Mon: 0, Tue: 1, Wed: 2, Thu: 3, Fri: 4, Sat: 5, Sun: 6 };

export function utcHourToLocal(hourKey) {
  const d = parseUtcHour(hourKey);
  const parts = localPartsFormatter.formatToParts(d);
  const get = (t) => parts.find((p) => p.type === t)?.value || "";
  const hour = Number(get("hour")) % 24;
  const day = `${get("year")}-${get("month")}-${get("day")}`;
  const weekday = WD_MAP[get("weekday")] ?? 0;
  return { day, hour, weekday, hh: String(hour).padStart(2, "0") };
}

export function formatUtcHourShort(hourKey, includeDate = false) {
  const d = parseUtcHour(hourKey);
  const { hh } = utcHourToLocal(hourKey);
  if (!includeDate) return `${hh}:00`;
  const dayShort = new Intl.DateTimeFormat("ro-RO", {
    timeZone: TZ,
    day: "numeric",
    month: "short",
  }).format(d);
  return `${dayShort} ${hh}:00`;
}

export function formatUtcHourLong(hourKey) {
  const d = parseUtcHour(hourKey);
  const { hh } = utcHourToLocal(hourKey);
  const dateLong = new Intl.DateTimeFormat("ro-RO", {
    timeZone: TZ,
    weekday: "short",
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(d);
  return `${dateLong}, ${hh}:00–${hh}:59`;
}

export function formatDayShort(dayKey) {
  return new Intl.DateTimeFormat("ro-RO", {
    day: "numeric",
    month: "short",
    timeZone: "UTC",
  }).format(new Date(`${dayKey}T00:00:00Z`));
}

export function formatDayLong(dayKey) {
  return new Intl.DateTimeFormat("ro-RO", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(`${dayKey}T00:00:00Z`));
}

export function formatMonthShort(dayKey) {
  return new Intl.DateTimeFormat("ro-RO", {
    month: "short",
    year: "2-digit",
    timeZone: "UTC",
  }).format(new Date(`${dayKey}T00:00:00Z`));
}

export function formatMonthLong(dayKey) {
  return new Intl.DateTimeFormat("ro-RO", {
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(`${dayKey}T00:00:00Z`));
}

/**
 * Resolves the active window (hourly vs daily, current & previous comparison bounds)
 * given the selected preset, custom dates, and desired granularity override.
 */
export function resolveWindow({ preset, customFrom, customTo, granularity, start, today, currentHour, hourlyCutoff }) {
  const p = PRESETS.find((x) => x.id === preset) || PRESETS[0]; // default today
  const cutoffDay = utcHourToLocal(hourlyCutoff).day;

  if (p.mode === "today") {
    let fromHour = currentHour;
    let guard = 0;
    while (guard < 26 && utcHourToLocal(addUtcHours(fromHour, -1)).day === today) {
      fromHour = addUtcHours(fromHour, -1);
      guard++;
    }
    const prevDay = addDays(today, -1);
    return {
      isHourly: true,
      canHourly: true,
      granularity: "hour",
      fromHour,
      toHour: currentHour,
      prevFromHour: addUtcHours(fromHour, -24),
      prevToHour: addUtcHours(currentHour, -24),
      fromDay: today,
      toDay: today,
      prevFromDay: prevDay,
      prevToDay: prevDay,
      spanDays: 1,
    };
  }

  if (preset === "custom") {
    const rawFrom = customFrom && customFrom >= start ? customFrom : start;
    const rawTo = customTo && customTo <= today ? customTo : today;
    const fromDay = rawFrom <= rawTo ? rawFrom : rawTo;
    const toDay = rawTo >= rawFrom ? rawTo : rawFrom;
    const spanDays = diffDays(fromDay, toDay) + 1;
    const canHourly = fromDay >= cutoffDay && spanDays <= 30;
    const effGran =
      granularity === "hour" && canHourly
        ? "hour"
        : granularity && granularity !== "auto" && granularity !== "hour"
          ? granularity
          : spanDays <= 3 && canHourly
            ? "hour"
            : spanDays > 180
              ? "week"
              : "day";

    if (effGran === "hour") {
      // Find UTC hour bounds covering [fromDay 00:00 .. toDay 23:59] Bucharest roughly (-3h .. +1h)
      const fromHour = `${addDays(fromDay, -1)}T21`;
      const endOfTo = toDay === today ? currentHour : `${toDay}T22`;
      const clampedFrom = fromHour < hourlyCutoff ? hourlyCutoff : fromHour;
      const clampedTo = endOfTo > currentHour ? currentHour : endOfTo;
      const count = Math.max(1, diffUtcHours(clampedFrom, clampedTo) + 1);
      return {
        isHourly: true,
        canHourly,
        granularity: "hour",
        fromHour: clampedFrom,
        toHour: clampedTo,
        prevFromHour: addUtcHours(clampedFrom, -count),
        prevToHour: addUtcHours(clampedFrom, -1),
        fromDay,
        toDay,
        prevFromDay: addDays(fromDay, -spanDays),
        prevToDay: addDays(fromDay, -1),
        spanDays,
      };
    }

    return {
      isHourly: false,
      canHourly,
      granularity: effGran,
      fromDay,
      toDay,
      prevFromDay: addDays(fromDay, -spanDays),
      prevToDay: addDays(fromDay, -1),
      spanDays,
    };
  }

  if (p.mode === "hourly") {
    const canHourly = true;
    const effGran =
      granularity && granularity !== "auto"
        ? granularity === "hour" || p.id === "7d"
          ? granularity
          : "hour"
        : "hour";

    const toHour = currentHour;
    const fromHour = addUtcHours(currentHour, -(p.hours - 1));
    const prevToHour = addUtcHours(fromHour, -1);
    const prevFromHour = addUtcHours(prevToHour, -(p.hours - 1));
    const spanDays = p.days || Math.max(1, Math.ceil(p.hours / 24));
    const toDay = today;
    const fromDay = addDays(today, -(spanDays - 1));

    if (effGran !== "hour" && p.id === "7d") {
      return {
        isHourly: false,
        canHourly,
        granularity: effGran,
        fromDay: fromDay < start ? start : fromDay,
        toDay,
        prevFromDay: addDays(fromDay, -spanDays),
        prevToDay: addDays(fromDay, -1),
        spanDays,
      };
    }

    return {
      isHourly: true,
      canHourly,
      granularity: "hour",
      fromHour,
      toHour,
      prevFromHour,
      prevToHour,
      fromDay: fromDay < start ? start : fromDay,
      toDay,
      prevFromDay: addDays(fromDay, -spanDays),
      prevToDay: addDays(fromDay, -1),
      spanDays,
    };
  }

  // Daily presets: 30d, 90d, 365d, all
  const toDay = today;
  const rawFrom = p.days ? addDays(today, -(p.days - 1)) : start;
  const fromDay = rawFrom < start ? start : rawFrom;
  const spanDays = diffDays(fromDay, toDay) + 1;
  const canHourly = p.id === "30d";

  if (granularity === "hour" && canHourly) {
    const toHour = currentHour;
    const fromHour = hourlyCutoff;
    const count = Math.max(1, diffUtcHours(fromHour, toHour) + 1);
    return {
      isHourly: true,
      canHourly,
      granularity: "hour",
      fromHour,
      toHour,
      prevFromHour: addUtcHours(fromHour, -count),
      prevToHour: addUtcHours(fromHour, -1),
      fromDay,
      toDay,
      prevFromDay: addDays(fromDay, -spanDays),
      prevToDay: addDays(fromDay, -1),
      spanDays,
    };
  }

  const effGran =
    granularity && granularity !== "auto" && granularity !== "hour"
      ? granularity
      : spanDays > 200
        ? "week"
        : "day";

  return {
    isHourly: false,
    canHourly,
    granularity: effGran,
    fromDay,
    toDay,
    prevFromDay: p.days ? addDays(fromDay, -spanDays) : null,
    prevToDay: p.days ? addDays(fromDay, -1) : null,
    spanDays,
  };
}

export function buildHourlySeries(rows, fromHour, toHour, filterFn = null) {
  const map = new Map();
  for (const r of rows) {
    if (r.hour < fromHour || r.hour > toHour) continue;
    if (filterFn && !filterFn(r)) continue;
    map.set(r.hour, (map.get(r.hour) || 0) + (r.views ?? r.clicks ?? 0));
  }
  const n = Math.max(0, diffUtcHours(fromHour, toHour));
  const out = [];
  for (let i = 0; i <= n; i++) {
    const hour = addUtcHours(fromHour, i);
    out.push({ key: hour, value: map.get(hour) || 0 });
  }
  return out;
}

export function buildDailySeries(rows, fromDay, toDay, filterFn = null) {
  const map = new Map();
  for (const r of rows) {
    if (r.day < fromDay || r.day > toDay) continue;
    if (filterFn && !filterFn(r)) continue;
    map.set(r.day, (map.get(r.day) || 0) + (r.views ?? r.clicks ?? r.visits ?? 0));
  }
  const n = Math.max(0, diffDays(fromDay, toDay));
  const out = [];
  for (let i = 0; i <= n; i++) {
    const day = addDays(fromDay, i);
    out.push({ key: day, value: map.get(day) || 0 });
  }
  return out;
}

export function bucketizeDaily(dailyPoints, granularity, today) {
  if (granularity === "day") {
    return dailyPoints.map((p) => ({
      key: p.key,
      value: p.value,
      days: 1,
      avg: p.value,
      ongoing: p.key >= today,
      startsEarly: false,
    }));
  }
  const keyOf = { week: weekStart, month: monthStart, year: yearStart }[granularity] || ((d) => d);
  const map = new Map();
  for (const p of dailyPoints) {
    const k = keyOf(p.key);
    const b = map.get(k) || { key: k, value: 0, days: 0 };
    b.value += p.value;
    b.days += 1;
    map.set(k, b);
  }
  const firstDay = dailyPoints[0]?.key || today;
  return [...map.values()].map((b) => ({
    ...b,
    avg: b.value / Math.max(1, b.days),
    startsEarly: b.key < firstDay,
    ongoing: periodEnd(granularity, b.key) >= today,
  }));
}

export function computeMovingAvg(values, window = 7) {
  return values.map((_, i) => {
    const start = Math.max(0, i - window + 1);
    let s = 0;
    for (let j = start; j <= i; j++) s += values[j];
    return s / (i - start + 1);
  });
}

export function pctDelta(cur, prev) {
  if (prev === null || prev === undefined || prev <= 0) return null;
  return ((cur - prev) / prev) * 100;
}

/**
 * Builds a 7 (Mon..Sun) x 24 (00..23) Bucharest local time heatmap from hourly_page_views.
 */
export function buildWeekdayHourHeatmap(hourlyPages, pageFilter = "all") {
  const grid = Array.from({ length: 7 }, () => Array.from({ length: 24 }, () => 0));
  let maxVal = 0;
  let total = 0;
  for (const r of hourlyPages) {
    if (pageFilter !== "all" && r.path !== pageFilter) continue;
    const { weekday, hour } = utcHourToLocal(r.hour);
    grid[weekday][hour] += r.views;
    total += r.views;
    if (grid[weekday][hour] > maxVal) maxVal = grid[weekday][hour];
  }
  return { grid, maxVal, total };
}

export function downloadCsv(filename, headers, rows) {
  const escapeCell = (v) => {
    const s = String(v ?? "");
    return /[",\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
  };
  const lines = [headers.map(escapeCell).join(","), ...rows.map((r) => r.map(escapeCell).join(","))];
  const blob = new Blob(["\uFEFF" + lines.join("\n")], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
