import { useMemo, useState } from "react";
import {
  BarChart3,
  Calendar,
  Clock,
  Download,
  ExternalLink,
  FileText,
  Filter,
  Globe,
  MousePointerClick,
  RefreshCw,
  RotateCcw,
  Search,
  X,
} from "lucide-react";
import { buildSeries, bucketize, computeStats, periodEnd, START } from "../../utils/stats.js";
import {
  addUtcHours,
  bucketizeDaily,
  buildDailySeries,
  buildHourlySeries,
  buildWeekdayHourHeatmap,
  computeMovingAvg,
  downloadCsv,
  EVENT_META,
  formatDayLong,
  formatDayShort,
  formatMonthLong,
  formatMonthShort,
  formatUtcHourLong,
  formatUtcHourShort,
  pageCategory,
  pageLabel,
  pctDelta,
  PRESETS,
  resolveWindow,
} from "../../utils/analyticsMath.js";

const nf = (n, d = 1) => Number(n || 0).toLocaleString("ro-RO", { maximumFractionDigits: d });
const WEEKDAYS = ["Luni", "Marți", "Miercuri", "Joi", "Vineri", "Sâmbătă", "Duminică"];
const WEEKDAYS_SHORT = ["Lun", "Mar", "Mie", "Joi", "Vin", "Sâm", "Dum"];

function dayFraction() {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Europe/Bucharest",
    hour: "numeric",
    minute: "numeric",
    hour12: false,
  }).formatToParts(new Date());
  const h = Number(parts.find((p) => p.type === "hour")?.value || 0) % 24;
  const m = Number(parts.find((p) => p.type === "minute")?.value || 0);
  return (h * 60 + m) / 1440;
}

function niceStep(maxV) {
  const raw = Math.max(maxV, 5) / 5;
  const p = 10 ** Math.floor(Math.log10(raw));
  for (const m of [1, 2, 2.5, 5, 10]) {
    if (m === 2.5 && p < 10) continue;
    if (m * p >= raw) return m * p;
  }
  return 10 * p;
}

function shortBucketLabel(granularity, key, spanHours = 24) {
  if (granularity === "hour") return formatUtcHourShort(key, spanHours > 24);
  if (granularity === "day" || granularity === "week") return formatDayShort(key);
  if (granularity === "month") return formatMonthShort(key);
  return String(key).slice(0, 4);
}

function longBucketLabel(granularity, key) {
  if (granularity === "hour") return formatUtcHourLong(key);
  if (granularity === "day") return formatDayLong(key);
  if (granularity === "week") return `${formatDayShort(key)} – ${formatDayShort(periodEnd("week", key))}`;
  if (granularity === "month") return formatMonthLong(key);
  return String(key).slice(0, 4);
}

function Chart({
  data,
  type = "bar",
  line = null,
  compareLine = null,
  height = 260,
  color = "#E85A3D",
  ariaLabel = "Grafic statistici",
}) {
  const [hover, setHover] = useState(null);
  const W = 820;
  const H = height;
  const L = 48;
  const R = 14;
  const T = 14;
  const B = 32;
  const plotW = W - L - R;
  const plotH = H - T - B;
  const n = data.length;

  const maxV = Math.max(
    1,
    ...data.map((d) => d.value),
    ...(line || [0]),
    ...(compareLine || [0]),
  );
  const step = niceStep(maxV);
  const top = Math.max(step, Math.ceil(maxV / step) * step);
  const ticks = [];
  for (let v = 0; v <= top + 1e-9; v += step) ticks.push(v);

  const slot = plotW / Math.max(n, 1);
  const x = (i) => L + slot * i + slot / 2;
  const y = (v) => T + plotH - (v / top) * plotH;
  const barW = Math.max(2, Math.min(44, slot * 0.72));
  const every = Math.max(1, Math.ceil(n / 6));
  const active = hover !== null && hover < n ? hover : n - 1;
  const cur = data[active];
  const curCompare = compareLine && active >= 0 ? compareLine[active] : null;

  function pickIndexFromPointer(e) {
    if (!n) return;
    const rect = e.currentTarget.getBoundingClientRect();
    if (!rect.width) return;
    const svgX = ((e.clientX - rect.left) / rect.width) * W;
    const idx = Math.floor((svgX - L) / slot);
    if (idx >= 0 && idx < n) setHover(idx);
  }

  const path = data.map((d, i) => `${i ? "L" : "M"}${x(i).toFixed(1)} ${y(d.value).toFixed(1)}`).join(" ");
  const linePath =
    line && line.length === n
      ? line.map((v, i) => `${i ? "L" : "M"}${x(i).toFixed(1)} ${y(v).toFixed(1)}`).join(" ")
      : null;
  const comparePath =
    compareLine && compareLine.length === n
      ? compareLine.map((v, i) => `${i ? "L" : "M"}${x(i).toFixed(1)} ${y(v).toFixed(1)}`).join(" ")
      : null;

  return (
    <div>
      <p className="min-h-[2.25rem] text-xs sm:text-sm text-paper/70 mb-2 flex flex-wrap items-baseline gap-x-2">
        {cur ? (
          <>
            <span className="font-display font-bold uppercase text-paper">{cur.title}</span>
            <span className="font-mono font-bold text-trail-light">{cur.valueText}</span>
            {cur.detail && <span className="text-paper/50">{cur.detail}</span>}
            {curCompare !== null && curCompare !== undefined && (
              <span className="font-mono text-xs text-paper/55">
                · anterior: {nf(curCompare, 0)}
              </span>
            )}
          </>
        ) : (
          "—"
        )}
      </p>
      <svg
        viewBox={`0 0 ${W} ${H}`}
        className="w-full h-auto select-none touch-pan-y"
        role="img"
        aria-label={ariaLabel}
        onPointerMove={pickIndexFromPointer}
        onPointerDown={pickIndexFromPointer}
        onPointerLeave={() => setHover(null)}
      >
        {ticks.map((t) => (
          <g key={t}>
            <line x1={L} x2={W - R} y1={y(t)} y2={y(t)} stroke="#F1EEE6" strokeOpacity="0.08" />
            <text
              x={L - 8}
              y={y(t) + 4}
              textAnchor="end"
              fontSize="12"
              fill="#F1EEE6"
              fillOpacity="0.45"
              fontFamily="JetBrains Mono, monospace"
            >
              {nf(t, 0)}
            </text>
          </g>
        ))}

        {type === "bar" &&
          data.map((d, i) => (
            <rect
              key={d.key}
              x={x(i) - barW / 2}
              y={y(d.value)}
              width={barW}
              height={Math.max(0, T + plotH - y(d.value))}
              rx="1.5"
              fill={color}
              fillOpacity={i === active ? 1 : d.faded ? 0.42 : 0.78}
            />
          ))}

        {type === "line" && n > 0 && (
          <>
            <path d={`${path} L${x(n - 1)} ${T + plotH} L${x(0)} ${T + plotH} Z`} fill={color} fillOpacity="0.14" />
            <path d={path} fill="none" stroke={color} strokeWidth="2.5" strokeLinejoin="round" strokeLinecap="round" />
            <circle cx={x(active)} cy={y(data[active].value)} r="4.5" fill={color} />
          </>
        )}

        {comparePath && (
          <path
            d={comparePath}
            fill="none"
            stroke="#94A3B8"
            strokeWidth="1.75"
            strokeDasharray="4 4"
            strokeLinejoin="round"
          />
        )}

        {linePath && <path d={linePath} fill="none" stroke="#D9A441" strokeWidth="2" strokeLinejoin="round" />}

        {data.map((d, i) =>
          i % every === 0 ? (
            <text
              key={d.key}
              x={x(i)}
              y={H - 10}
              textAnchor="middle"
              fontSize="12"
              fill="#F1EEE6"
              fillOpacity="0.5"
              fontFamily="JetBrains Mono, monospace"
            >
              {d.label}
            </text>
          ) : null,
        )}

        {data.map((d, i) => (
          <rect
            key={"hit" + d.key}
            x={L + slot * i}
            y={T}
            width={slot}
            height={plotH}
            fill="transparent"
            onPointerEnter={() => setHover(i)}
            onPointerDown={() => setHover(i)}
          />
        ))}
      </svg>
    </div>
  );
}

function Card({ title, subtitle, action, children, className = "" }) {
  return (
    <section className={`bg-ink-light border border-paper/10 p-4 sm:p-5 md:p-6 min-w-0 ${className}`}>
      {(title || action) && (
        <div className="flex flex-wrap items-start justify-between gap-3 mb-4">
          <div className="min-w-0">
            {title && (
              <h2 className="font-display text-sm font-bold tracking-[0.18em] uppercase text-paper/65">
                {title}
              </h2>
            )}
            {subtitle && <p className="text-xs text-paper/45 mt-1">{subtitle}</p>}
          </div>
          {action}
        </div>
      )}
      {children}
    </section>
  );
}

function DeltaBadge({ pct, label }) {
  if (pct === null || pct === undefined) {
    return <p className="text-[11px] sm:text-xs text-paper/35 mt-1.5">{label ? `${label}: —` : "—"}</p>;
  }
  const up = pct >= 0;
  return (
    <p className="text-[11px] sm:text-xs mt-1.5 leading-snug">
      <span className={up ? "text-moss-light font-mono font-bold" : "text-trail-light font-mono font-bold"}>
        {up ? "▲" : "▼"} {nf(Math.abs(pct), 1)}%
      </span>{" "}
      {label && <span className="text-paper/45">{label}</span>}
    </p>
  );
}

function KpiCard({ label, value, sub, delta, accent = false }) {
  return (
    <div className={`bg-ink-light border p-3.5 sm:p-5 min-w-0 ${accent ? "border-trail/50" : "border-paper/10"}`}>
      <p className="font-display text-[10px] sm:text-[11px] font-bold tracking-[0.16em] sm:tracking-[0.2em] uppercase text-paper/50 mb-1.5 sm:mb-2">
        {label}
      </p>
      <p className="font-mono text-2xl sm:text-3xl font-bold tabular-nums text-paper">{value}</p>
      {sub && <p className="text-[11px] sm:text-xs text-paper/50 mt-1 break-words">{sub}</p>}
      {delta}
    </div>
  );
}

function Fact({ label, value, hint }) {
  return (
    <div className="flex items-baseline justify-between gap-4 py-2.5 border-b border-paper/10 last:border-0">
      <div>
        <p className="text-sm text-paper/85">{label}</p>
        {hint && <p className="text-xs text-paper/45">{hint}</p>}
      </div>
      <p className="font-mono text-right font-bold shrink-0 text-paper">{value}</p>
    </div>
  );
}

function WeekdayHourHeatmap({ hourlyPages, pageFilter }) {
  const [hoverCell, setHoverCell] = useState(null);
  const { grid, maxVal, total } = useMemo(
    () => buildWeekdayHourHeatmap(hourlyPages, pageFilter),
    [hourlyPages, pageFilter],
  );

  if (total === 0) {
    return (
      <p className="text-sm text-paper/50 py-6">
        Heatmap-ul pe zile și ore va apărea imediat ce se adună vizualizări pe oră.
      </p>
    );
  }

  return (
    <div>
      <p className="min-h-[1.5rem] text-xs font-mono text-paper/65 mb-3">
        {hoverCell ? (
          <>
            <span className="text-paper font-bold">{WEEKDAYS[hoverCell.wd]}</span>,{" "}
            {String(hoverCell.h).padStart(2, "0")}:00–{String(hoverCell.h).padStart(2, "0")}:59 →{" "}
            <span className="text-trail-light font-bold">{nf(hoverCell.val, 0)} vizualizări</span>
          </>
        ) : (
          "Treci cu mouse-ul peste o celulă (ora României · ultimele 30 de zile)"
        )}
      </p>
      <p className="text-[10px] font-mono text-paper/40 mb-2 sm:hidden">
        ← glisează orizontal pentru toate orele →
      </p>
      <div className="overflow-x-auto pb-1">
        <div className="min-w-[540px]">
          <div className="grid grid-cols-[44px_repeat(24,minmax(0,1fr))] gap-1 mb-1">
            <div />
            {Array.from({ length: 24 }, (_, h) => (
              <div
                key={h}
                className="text-[10px] font-mono text-paper/40 text-center"
              >
                {h % 3 === 0 ? String(h).padStart(2, "0") : ""}
              </div>
            ))}
          </div>
          {grid.map((row, wd) => (
            <div key={wd} className="grid grid-cols-[44px_repeat(24,minmax(0,1fr))] gap-1 mb-1 items-center">
              <span className="text-[11px] font-mono text-paper/55 pr-1">{WEEKDAYS_SHORT[wd]}</span>
              {row.map((val, h) => {
                const intensity = maxVal > 0 ? val / maxVal : 0;
                const bg =
                  val === 0
                    ? "rgba(241, 238, 230, 0.04)"
                    : `rgba(232, 90, 61, ${(0.18 + intensity * 0.82).toFixed(2)})`;
                return (
                  <button
                    key={h}
                    type="button"
                    onMouseEnter={() => setHoverCell({ wd, h, val })}
                    onFocus={() => setHoverCell({ wd, h, val })}
                    onMouseLeave={() => setHoverCell(null)}
                    aria-label={`${WEEKDAYS[wd]} ${h}:00: ${val} vizualizări`}
                    style={{ backgroundColor: bg }}
                    className="h-6 rounded-[2px] border border-paper/5 hover:border-paper/60 transition-colors"
                  />
                );
              })}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

const SUBTABS = [
  { id: "overview", label: "Privire de ansamblu", icon: BarChart3 },
  { id: "pages", label: "Pagini & Articole", icon: FileText },
  { id: "events", label: "Click-uri & Conversii", icon: MousePointerClick },
  { id: "patterns", label: "Surse & Tipare", icon: Globe },
];

export default function AnalyticsDashboard({
  data,
  meta = null,
  refreshing = false,
  onRefresh = null,
  onFullRefresh = null,
}) {
  const [subTab, setSubTab] = useState("overview");
  const [preset, setPreset] = useState("today");
  const [customFrom, setCustomFrom] = useState(data.start);
  const [customTo, setCustomTo] = useState(data.today);
  const [granularity, setGranularity] = useState("auto");
  const [metric, setMetric] = useState("visits");
  const [pageFilter, setPageFilter] = useState("all");
  const [showCompare, setShowCompare] = useState(true);
  const [showMA, setShowMA] = useState(false);

  // Pages tab state
  const [pageSearch, setPageSearch] = useState("");
  const [pageCat, setPageCat] = useState("all");
  const [pageSort, setPageSort] = useState("range");

  // Events tab state
  const [eventFilter, setEventFilter] = useState("all");

  const effectiveMetric = pageFilter !== "all" ? "pageviews" : metric;

  const win = useMemo(
    () =>
      resolveWindow({
        preset,
        customFrom,
        customTo,
        granularity,
        start: data.start,
        today: data.today,
        currentHour: data.currentHour,
        hourlyCutoff: data.hourlyCutoff,
      }),
    [preset, customFrom, customTo, granularity, data.start, data.today, data.currentHour, data.hourlyCutoff],
  );

  // If user is on "visits" (daily_views only) but picked an hourly preset, show daily_views or warn cleanly
  const useHourlySource = win.isHourly && effectiveMetric === "pageviews";

  // 1) Primary current & previous time-series
  const { buckets, prevBuckets, totalCur, totalPrev, peakBucket, avgPerUnit } = useMemo(() => {
    if (useHourlySource) {
      const filterFn = pageFilter === "all" ? null : (r) => r.path === pageFilter;
      const curRaw = buildHourlySeries(data.hourlyPages || [], win.fromHour, win.toHour, filterFn);
      const prevRaw =
        win.prevFromHour && win.prevFromHour >= data.hourlyCutoff
          ? buildHourlySeries(data.hourlyPages || [], win.prevFromHour, win.prevToHour, filterFn)
          : null;

      const curB = curRaw.map((p) => ({
        key: p.key,
        value: p.value,
        days: 1,
        avg: p.value,
        ongoing: p.key >= data.currentHour,
        startsEarly: false,
      }));
      const prevB = prevRaw
        ? prevRaw.map((p) => ({ key: p.key, value: p.value }))
        : null;

      const totC = curB.reduce((s, b) => s + b.value, 0);
      const totP = prevB ? prevB.reduce((s, b) => s + b.value, 0) : null;
      const peak = curB.reduce((a, b) => (b.value > a.value ? b : a), curB[0] || { key: "", value: 0 });
      return {
        buckets: curB,
        prevBuckets: prevB,
        totalCur: totC,
        totalPrev: totP,
        peakBucket: peak,
        avgPerUnit: curB.length ? totC / curB.length : 0,
      };
    }

    const dailySource =
      effectiveMetric === "visits"
        ? data.dailyViews || []
        : data.dailyPages || [];
    const filterFn =
      effectiveMetric === "pageviews" && pageFilter !== "all"
        ? (r) => r.path === pageFilter
        : null;

    const effGran = win.granularity === "hour" ? "day" : win.granularity;
    const curDaily = buildDailySeries(dailySource, win.fromDay, win.toDay, filterFn);
    const curB = bucketizeDaily(curDaily, effGran, data.today);

    let prevB = null;
    let totP = null;
    if (win.prevFromDay && win.prevToDay && win.prevToDay >= data.start) {
      const prevDaily = buildDailySeries(dailySource, win.prevFromDay, win.prevToDay, filterFn);
      prevB = bucketizeDaily(prevDaily, effGran, data.today);
      totP = prevDaily.reduce((s, p) => s + p.value, 0);
    }

    const totC = curDaily.reduce((s, p) => s + p.value, 0);
    const peak = curB.reduce((a, b) => (b.value > a.value ? b : a), curB[0] || { key: "", value: 0 });
    return {
      buckets: curB,
      prevBuckets: prevB && prevB.length === curB.length ? prevB : null,
      totalCur: totC,
      totalPrev: totP,
      peakBucket: peak,
      avgPerUnit: curDaily.length ? totC / curDaily.length : 0,
    };
  }, [useHourlySource, effectiveMetric, pageFilter, data, win]);

  // 2) Live Pulse (last 1h & last 24h pageviews + today visits)
  const pulse = useMemo(() => {
    const h24Start = addUtcHours(data.currentHour, -23);
    let curHourViews = 0;
    let last24hViews = 0;
    for (const r of data.hourlyPages || []) {
      if (pageFilter !== "all" && r.path !== pageFilter) continue;
      if (r.hour === data.currentHour) curHourViews += r.views;
      if (r.hour >= h24Start && r.hour <= data.currentHour) last24hViews += r.views;
    }
    const todayVisits = (data.dailyViews || []).find((r) => r.day === data.today)?.views || 0;
    return { curHourViews, last24hViews, todayVisits };
  }, [data, pageFilter]);

  // 3) Per-page breakdown (range + prev + all-time)
  const pagesTable = useMemo(() => {
    const curMap = new Map();
    const prevMap = new Map();
    const totalMap = new Map();

    for (const pt of data.pageTotals || []) {
      totalMap.set(pt.path, pt.views);
    }

    if (win.isHourly) {
      for (const r of data.hourlyPages || []) {
        if (r.hour >= win.fromHour && r.hour <= win.toHour) {
          curMap.set(r.path, (curMap.get(r.path) || 0) + r.views);
        } else if (win.prevFromHour && r.hour >= win.prevFromHour && r.hour <= win.prevToHour) {
          prevMap.set(r.path, (prevMap.get(r.path) || 0) + r.views);
        }
      }
    } else {
      for (const r of data.dailyPages || []) {
        if (r.day >= win.fromDay && r.day <= win.toDay) {
          curMap.set(r.path, (curMap.get(r.path) || 0) + r.views);
        } else if (win.prevFromDay && r.day >= win.prevFromDay && r.day <= win.prevToDay) {
          prevMap.set(r.path, (prevMap.get(r.path) || 0) + r.views);
        }
      }
    }

    const allPaths = new Set([...curMap.keys(), ...totalMap.keys()]);
    let totalRangeViews = 0;
    for (const v of curMap.values()) totalRangeViews += v;

    const list = [...allPaths].map((path) => {
      const views = curMap.get(path) || 0;
      const prev = prevMap.get(path) || 0;
      const allTime = totalMap.get(path) || views;
      return {
        path,
        label: pageLabel(path, data.titles),
        category: pageCategory(path),
        views,
        prev,
        delta: pctDelta(views, prev),
        share: totalRangeViews > 0 ? (views / totalRangeViews) * 100 : 0,
        allTime,
      };
    });

    return { list, totalRangeViews };
  }, [data, win]);

  const sortedPagesForSelect = useMemo(
    () => [...pagesTable.list].sort((a, b) => b.allTime - a.allTime || b.views - a.views),
    [pagesTable.list],
  );

  // 4) Button click events & CTRs
  const eventsSummary = useMemo(() => {
    const curByEvent = {};
    const prevByEvent = {};
    const allTimeByEvent = {};
    const byEventPath = {};

    for (const ev of Object.keys(EVENT_META)) {
      curByEvent[ev] = 0;
      prevByEvent[ev] = 0;
      allTimeByEvent[ev] = 0;
    }

    for (const r of data.dailyEvents || []) {
      allTimeByEvent[r.event] = (allTimeByEvent[r.event] || 0) + r.clicks;
    }

    if (win.isHourly) {
      for (const r of data.hourlyEvents || []) {
        if (pageFilter !== "all" && r.path !== pageFilter) continue;
        if (r.hour >= win.fromHour && r.hour <= win.toHour) {
          curByEvent[r.event] = (curByEvent[r.event] || 0) + r.clicks;
          const k = `${r.event}|${r.path}`;
          byEventPath[k] = (byEventPath[k] || 0) + r.clicks;
        } else if (win.prevFromHour && r.hour >= win.prevFromHour && r.hour <= win.prevToHour) {
          prevByEvent[r.event] = (prevByEvent[r.event] || 0) + r.clicks;
        }
      }
    } else {
      for (const r of data.dailyEvents || []) {
        if (pageFilter !== "all" && r.path !== pageFilter) continue;
        if (r.day >= win.fromDay && r.day <= win.toDay) {
          curByEvent[r.event] = (curByEvent[r.event] || 0) + r.clicks;
          const k = `${r.event}|${r.path}`;
          byEventPath[k] = (byEventPath[k] || 0) + r.clicks;
        } else if (win.prevFromDay && r.day >= win.prevFromDay && r.day <= win.prevToDay) {
          prevByEvent[r.event] = (prevByEvent[r.event] || 0) + r.clicks;
        }
      }
    }

    const pageViewsLookup = new Map(pagesTable.list.map((p) => [p.path, p.views]));

    const cards = Object.entries(EVENT_META).map(([id, info]) => {
      const clicks = curByEvent[id] || 0;
      const prev = prevByEvent[id] || 0;
      const baseViews = info.basePath
        ? pageViewsLookup.get(info.basePath) || 0
        : pagesTable.totalRangeViews;
      const ctr = baseViews > 0 ? (clicks / baseViews) * 100 : null;
      return {
        id,
        ...info,
        clicks,
        prev,
        delta: pctDelta(clicks, prev),
        allTime: allTimeByEvent[id] || clicks,
        baseViews,
        ctr,
      };
    });

    const breakdown = Object.entries(byEventPath)
      .map(([k, clicks]) => {
        const sep = k.indexOf("|");
        const event = k.slice(0, sep);
        const path = k.slice(sep + 1);
        const views = pageViewsLookup.get(path) || 0;
        return {
          event,
          eventLabel: EVENT_META[event]?.label || event,
          path,
          pageLabel: pageLabel(path, data.titles),
          clicks,
          views,
          ctr: views > 0 ? (clicks / views) * 100 : null,
        };
      })
      .sort((a, b) => b.clicks - a.clicks);

    const totalClicks = cards.reduce((s, c) => s + c.clicks, 0);
    const totalPrevClicks = cards.reduce((s, c) => s + c.prev, 0);

    // Event time-series chart
    const evFilterFn = (r) =>
      (eventFilter === "all" || r.event === eventFilter) &&
      (pageFilter === "all" || r.path === pageFilter);

    const evSeries = win.isHourly
      ? buildHourlySeries(data.hourlyEvents || [], win.fromHour, win.toHour, evFilterFn).map((p) => ({
          key: p.key,
          label: formatUtcHourShort(p.key, win.spanDays > 1),
          title: formatUtcHourLong(p.key),
          value: p.value,
          valueText: `${nf(p.value, 0)} click-uri`,
          faded: p.key >= data.currentHour,
        }))
      : bucketizeDaily(
          buildDailySeries(data.dailyEvents || [], win.fromDay, win.toDay, evFilterFn),
          win.granularity === "hour" ? "day" : win.granularity,
          data.today,
        ).map((b) => ({
          key: b.key,
          label: shortBucketLabel(win.granularity === "hour" ? "day" : win.granularity, b.key),
          title: longBucketLabel(win.granularity === "hour" ? "day" : win.granularity, b.key),
          value: b.value,
          valueText: `${nf(b.value, 0)} click-uri`,
          faded: b.ongoing,
        }));

    return { cards, breakdown, totalClicks, totalPrevClicks, evSeries };
  }, [data, win, pageFilter, eventFilter, pagesTable]);

  // 5) Referrers breakdown (daily, scoped to range's day bounds)
  const referrers = useMemo(() => {
    const curMap = new Map();
    const prevMap = new Map();
    for (const r of data.dailyReferrers || []) {
      if (r.day >= win.fromDay && r.day <= win.toDay) {
        curMap.set(r.host, (curMap.get(r.host) || 0) + r.visits);
      } else if (win.prevFromDay && r.day >= win.prevFromDay && r.day <= win.prevToDay) {
        prevMap.set(r.host, (prevMap.get(r.host) || 0) + r.visits);
      }
    }
    let total = 0;
    for (const v of curMap.values()) total += v;
    const list = [...curMap.entries()]
      .map(([host, visits]) => {
        const prev = prevMap.get(host) || 0;
        return {
          host,
          label: host === "direct" ? "Direct / Link direct" : host,
          visits,
          prev,
          delta: pctDelta(visits, prev),
          share: total > 0 ? (visits / total) * 100 : 0,
        };
      })
      .sort((a, b) => b.visits - a.visits);
    return { list, total };
  }, [data.dailyReferrers, win]);

  // 6) Classic derived all-time visit stats (for Patterns tab)
  const allTimeVisitStats = useMemo(() => {
    const series = buildSeries(data.dailyViews || [], data.start, data.today);
    const stats = computeStats(series, data.today, dayFraction());
    let acc = 0;
    const cumulative = series.map((p) => {
      acc += p.views;
      return {
        key: p.day,
        label: formatDayShort(p.day),
        title: formatDayLong(p.day),
        value: acc,
        valueText: `${nf(acc, 0)} total`,
        detail: `· +${nf(p.views, 0)} în ziua aceea`,
      };
    });
    const bestWeek = (() => {
      const list = bucketize(series, "week", data.today);
      return list.length ? list.reduce((a, b) => (b.views > a.views ? b : a)) : null;
    })();
    const bestMonth = (() => {
      const list = bucketize(series, "month", data.today);
      return list.length ? list.reduce((a, b) => (b.views > a.views ? b : a)) : null;
    })();
    return { stats, cumulative, bestWeek, bestMonth };
  }, [data.dailyViews, data.start, data.today]);

  // Main chart formatted series
  const activeGran = useHourlySource ? "hour" : win.granularity === "hour" ? "day" : win.granularity;
  const chartData = useMemo(() => {
    const unitLabel = effectiveMetric === "visits" ? "vizite" : "vizualizări";
    return buckets.map((b) => ({
      key: b.key,
      label: shortBucketLabel(activeGran, b.key, buckets.length),
      title: longBucketLabel(activeGran, b.key),
      value: b.value,
      valueText: `${nf(b.value, 0)} ${unitLabel}`,
      detail: `${b.days > 1 ? `· ${nf(b.avg)}/zi · ${b.days} zile` : ""}${b.ongoing ? " · în curs" : ""}`,
      faded: b.ongoing,
    }));
  }, [buckets, activeGran, effectiveMetric]);

  const maLine = useMemo(
    () => (showMA && buckets.length >= 7 ? computeMovingAvg(buckets.map((b) => b.value), 7) : null),
    [showMA, buckets],
  );
  const compareLine = useMemo(
    () => (showCompare && prevBuckets ? prevBuckets.map((b) => b.value) : null),
    [showCompare, prevBuckets],
  );

  // Filtered pages for Pages tab
  const filteredPages = useMemo(() => {
    const q = pageSearch.trim().toLowerCase();
    const list = pagesTable.list.filter((p) => {
      if (pageCat !== "all" && p.category !== pageCat) return false;
      if (!q) return true;
      return p.label.toLowerCase().includes(q) || p.path.toLowerCase().includes(q);
    });
    if (pageSort === "allTime") return list.sort((a, b) => b.allTime - a.allTime);
    if (pageSort === "delta") return list.sort((a, b) => (b.delta ?? -9999) - (a.delta ?? -9999));
    return list.sort((a, b) => b.views - a.views || b.allTime - a.allTime);
  }, [pagesTable.list, pageSearch, pageCat, pageSort]);

  function handleExportCsv() {
    const stamp = data.today;
    if (subTab === "pages") {
      downloadCsv(
        `medias-run-pagini-${preset}-${stamp}.csv`,
        ["Titlu", "Rută", "Vizualizări interval", "Pondere (%)", "Total istoric"],
        filteredPages.map((p) => [p.label, p.path, p.views, p.share.toFixed(1), p.allTime]),
      );
    } else if (subTab === "events") {
      downloadCsv(
        `medias-run-clickuri-${preset}-${stamp}.csv`,
        ["Eveniment", "Pagină", "Rută", "Click-uri", "Vizualizări pagină", "CTR (%)"],
        eventsSummary.breakdown.map((e) => [
          e.eventLabel,
          e.pageLabel,
          e.path,
          e.clicks,
          e.views,
          e.ctr !== null ? e.ctr.toFixed(2) : "",
        ]),
      );
    } else if (subTab === "patterns") {
      downloadCsv(
        `medias-run-surse-${preset}-${stamp}.csv`,
        ["Sursă (host)", "Vizite", "Pondere (%)"],
        referrers.list.map((r) => [r.host, r.visits, r.share.toFixed(1)]),
      );
    } else {
      downloadCsv(
        `medias-run-trafic-${preset}-${stamp}.csv`,
        ["Perioadă", effectiveMetric === "visits" ? "Vizite" : "Vizualizări", "Interval"],
        buckets.map((b) => [b.key, b.value, longBucketLabel(activeGran, b.key)]),
      );
    }
  }

  const mstCard = eventsSummary.cards.find((c) => c.id === "mst_register");

  return (
    <div className="space-y-6">
      {/* HEADER + CACHE TELEMETRY + REFRESH CONTROLS */}
      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 border-b border-paper/10 pb-5">
        <div className="min-w-0">
          <h2 className="font-display text-3xl md:text-4xl font-black uppercase leading-none">
            Statistici <span className="text-trail-light">&amp; Trafic</span>
          </h2>
          <p className="text-xs text-paper/55 mt-2 leading-relaxed">
            Date pe oră păstrate 30 zile · Istoric zilnic din {formatDayLong(data.start)} · Fără cookie-uri
          </p>
          {meta && (
            <p className="text-[11px] font-mono text-paper/45 mt-1 leading-relaxed break-words">
              Cache: <span className="text-paper/75">{nf(meta.cachedRows, 0)}</span> · D1 acum:{" "}
              <span className="text-trail-light">{nf(meta.fetchedRows, 0)}</span> (
              {meta.mode === "full" ? "complet" : "incremental"}) · {meta.updatedAt.toLocaleTimeString("ro-RO")}
            </p>
          )}
        </div>

        <div className="grid grid-cols-2 sm:flex sm:flex-wrap items-center gap-2 w-full sm:w-auto shrink-0">
          {onRefresh && (
            <button
              type="button"
              onClick={onRefresh}
              disabled={refreshing}
              title="Citește din D1 doar orele și zilele noi, păstrând cache-ul local"
              className="col-span-2 sm:col-span-1 inline-flex items-center justify-center gap-1.5 px-4 py-2.5 sm:py-2 bg-trail hover:bg-trail-light disabled:opacity-60 text-paper font-display font-bold uppercase tracking-wide text-xs transition-colors"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${refreshing ? "animate-spin" : ""}`} />
              Reîmprospătează
            </button>
          )}
          {onFullRefresh && (
            <button
              type="button"
              onClick={onFullRefresh}
              disabled={refreshing}
              title="Șterge cache-ul local și reîncarcă toate datele din D1"
              className="inline-flex items-center justify-center gap-1.5 px-3 sm:px-4 py-2 bg-paper/10 hover:bg-paper/20 disabled:opacity-60 text-paper font-display font-bold uppercase tracking-wide text-xs transition-colors"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Reîncarcă tot
            </button>
          )}
          <button
            type="button"
            onClick={handleExportCsv}
            title="Exportă tabelul curent în format CSV"
            className="inline-flex items-center justify-center gap-1.5 px-3 sm:px-4 py-2 bg-paper/10 hover:bg-paper/20 text-paper font-display font-bold uppercase tracking-wide text-xs transition-colors"
          >
            <Download className="w-3.5 h-3.5" />
            Export CSV
          </button>
        </div>
      </div>

      {/* FILTER BAR */}
      <div className="bg-ink-light border border-paper/10 p-3.5 sm:p-4 space-y-3">
        <div className="grid grid-cols-1 md:grid-cols-[auto_1fr_auto] items-center gap-2.5 sm:gap-3">
          {/* Time Range Dropdown */}
          <div className="flex items-center gap-2 min-w-0">
            <Clock className="w-4 h-4 text-trail-light shrink-0" />
            <select
              aria-label="Interval de timp"
              value={preset}
              onChange={(e) => {
                setPreset(e.target.value);
                setGranularity("auto");
              }}
              className="w-full md:w-52 bg-ink border border-paper/20 px-3 py-2 text-xs font-mono font-bold text-paper focus:border-trail-light outline-none"
            >
              {PRESETS.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.dropdownLabel || p.label}
                </option>
              ))}
            </select>
          </div>

          {/* Page Filter Dropdown */}
          <div className="flex items-center gap-2 min-w-0">
            <Filter className="w-4 h-4 text-paper/45 shrink-0" />
            <select
              aria-label="Filtrează după pagină"
              value={pageFilter}
              onChange={(e) => setPageFilter(e.target.value)}
              className="w-full min-w-0 bg-ink border border-paper/20 px-3 py-2 text-xs text-paper focus:border-trail-light outline-none"
            >
              <option value="all">Toate paginile ({sortedPagesForSelect.length})</option>
              {sortedPagesForSelect.map((p) => (
                <option key={p.path} value={p.path}>
                  {p.label} ({p.path}) — {nf(p.allTime, 0)}
                </option>
              ))}
            </select>
            {pageFilter !== "all" && (
              <button
                type="button"
                onClick={() => setPageFilter("all")}
                className="inline-flex items-center gap-1 px-2.5 py-2 bg-trail/20 text-trail-light hover:bg-trail hover:text-paper text-xs font-mono transition-colors shrink-0"
              >
                <X className="w-3 h-3" />
                <span className="hidden sm:inline">Reset</span>
              </button>
            )}
          </div>

          {/* Metric Toggle */}
          <div className="grid grid-cols-2 md:inline-flex bg-ink border border-paper/10 p-0.5 text-xs w-full md:w-auto">
            <button
              type="button"
              onClick={() => {
                setPageFilter("all");
                setMetric("visits");
              }}
              className={`px-3 py-1.5 font-display font-bold uppercase tracking-wide text-center transition-colors ${
                effectiveMetric === "visits" ? "bg-paper text-ink" : "text-paper/60 hover:text-paper"
              }`}
            >
              Vizite (sesiuni)
            </button>
            <button
              type="button"
              onClick={() => setMetric("pageviews")}
              className={`px-3 py-1.5 font-display font-bold uppercase tracking-wide text-center transition-colors ${
                effectiveMetric === "pageviews" ? "bg-paper text-ink" : "text-paper/60 hover:text-paper"
              }`}
            >
              Vizualizări pagini
            </button>
          </div>
        </div>

        {/* Custom Dates Row (when Interval personalizat is selected) */}
        {preset === "custom" && (
          <div className="grid grid-cols-2 sm:flex sm:flex-wrap items-center gap-2 sm:gap-3 pt-2.5 border-t border-paper/10 text-xs font-mono">
            <label className="flex flex-col sm:flex-row sm:items-center gap-1 sm:gap-1.5 text-paper/55">
              <span className="inline-flex items-center gap-1">
                <Calendar className="w-3.5 h-3.5 text-trail-light" />
                De la
              </span>
              <input
                type="date"
                value={customFrom}
                min={data.start}
                max={customTo || data.today}
                onChange={(e) => setCustomFrom(e.target.value)}
                className="w-full sm:w-auto bg-ink border border-paper/20 px-2.5 py-1.5 text-paper focus:border-trail-light outline-none"
              />
            </label>
            <label className="flex flex-col sm:flex-row sm:items-center gap-1 sm:gap-1.5 text-paper/55">
              <span>Până la</span>
              <input
                type="date"
                value={customTo}
                min={customFrom || data.start}
                max={data.today}
                onChange={(e) => setCustomTo(e.target.value)}
                className="w-full sm:w-auto bg-ink border border-paper/20 px-2.5 py-1.5 text-paper focus:border-trail-light outline-none"
              />
            </label>
          </div>
        )}

        <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-paper/10">
          <p className="text-[11px] font-mono text-paper/45">
            {useHourlySource
              ? `${formatUtcHourShort(win.fromHour, true)} → ${formatUtcHourShort(win.toHour, true)} (${buckets.length}h)`
              : `${formatDayShort(win.fromDay)} → ${formatDayShort(win.toDay)} (${win.spanDays} ${win.spanDays === 1 ? "zi" : "zile"})`}
          </p>
          {effectiveMetric === "visits" && win.isHourly && (
            <p className="text-[11px] text-gold/90 font-mono">
              Vizitele au doar date zilnice · pentru ore alege „Vizualizări pagini”.
            </p>
          )}
        </div>
      </div>

      {/* 4 HERO KPI CARDS */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 md:gap-4">
        <KpiCard
          accent
          label={effectiveMetric === "visits" ? "Vizite în interval" : "Vizualizări în interval"}
          value={nf(totalCur, 0)}
          sub={pageFilter !== "all" ? pageLabel(pageFilter, data.titles) : `${win.spanDays} ${win.spanDays === 1 ? "zi" : "zile"}`}
          delta={
            <DeltaBadge
              pct={pctDelta(totalCur, totalPrev)}
              label={totalPrev !== null ? `față de anterior (${nf(totalPrev, 0)})` : "fără comparație"}
            />
          }
        />

        <KpiCard
          label={useHourlySource ? "Medie / oră & vârf" : "Medie / zi & vârf"}
          value={nf(avgPerUnit, 1)}
          sub={
            peakBucket?.value > 0
              ? `Vârf: ${nf(peakBucket.value, 0)} (${shortBucketLabel(activeGran, peakBucket.key, buckets.length)})`
              : "Fără vârf în interval"
          }
        />

        <KpiCard
          label="Click-uri butoane"
          value={nf(eventsSummary.totalClicks, 0)}
          sub={
            mstCard
              ? `MST Înscriere: ${nf(mstCard.clicks, 0)}${mstCard.ctr !== null ? ` (${nf(mstCard.ctr, 1)}% CTR)` : ""}`
              : "MST · Bate palma · F230"
          }
          delta={
            <DeltaBadge
              pct={pctDelta(eventsSummary.totalClicks, eventsSummary.totalPrevClicks)}
              label="față de anterior"
            />
          }
        />

        <KpiCard
          label="Puls live (azi)"
          value={nf(pulse.todayVisits, 0)}
          sub="vizite azi pe site"
          delta={
            <p className="text-xs font-mono text-paper/50 mt-1.5">
              24h: <span className="text-paper font-bold">{nf(pulse.last24hViews, 0)}</span> · Ora curentă:{" "}
              <span className="text-paper font-bold">{nf(pulse.curHourViews, 0)}</span>
            </p>
          }
        />
      </div>

      {/* SUB-TABS */}
      <div className="flex overflow-x-auto -mx-4 px-4 sm:mx-0 sm:px-0 gap-1 border-b border-paper/10">
        {SUBTABS.map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            type="button"
            onClick={() => setSubTab(id)}
            className={`inline-flex items-center gap-2 px-3.5 sm:px-4 py-2.5 text-xs font-display font-bold uppercase tracking-wider border-b-2 transition-colors whitespace-nowrap shrink-0 ${
              subTab === id
                ? "border-trail-light text-paper bg-paper/5"
                : "border-transparent text-paper/55 hover:text-paper"
            }`}
          >
            <Icon className="w-4 h-4 shrink-0" />
            {label}
          </button>
        ))}
      </div>

      {/* TAB 1: OVERVIEW */}
      {subTab === "overview" && (
        <div className="space-y-6">
          <Card
            title={
              pageFilter !== "all"
                ? `Evoluție: ${pageLabel(pageFilter, data.titles)}`
                : effectiveMetric === "visits"
                  ? "Evoluția vizitelor (sesiuni)"
                  : "Evoluția vizualizărilor de pagină"
            }
            subtitle={
              preset === "1h"
                ? "Interval 1h afișează ora anterioară completă + ora curentă în desfășurare (ora României)."
                : undefined
            }
            action={
              <div className="flex flex-wrap items-center gap-2">
                {/* Granularity buttons */}
                <div className="inline-flex bg-ink border border-paper/10 p-0.5 text-[11px] font-mono">
                  {win.canHourly && effectiveMetric === "pageviews" && (
                    <button
                      type="button"
                      onClick={() => setGranularity("hour")}
                      className={`px-2.5 py-1 uppercase ${
                        activeGran === "hour" ? "bg-trail text-paper font-bold" : "text-paper/60 hover:text-paper"
                      }`}
                    >
                      Ore
                    </button>
                  )}
                  {(preset === "7d" || preset === "30d" || preset === "90d" || preset === "365d" || preset === "all" || preset === "custom") && (
                    <button
                      type="button"
                      onClick={() => setGranularity("day")}
                      className={`px-2.5 py-1 uppercase ${
                        activeGran === "day" ? "bg-trail text-paper font-bold" : "text-paper/60 hover:text-paper"
                      }`}
                    >
                      Zile
                    </button>
                  )}
                  {win.spanDays >= 14 && (
                    <button
                      type="button"
                      onClick={() => setGranularity("week")}
                      className={`px-2.5 py-1 uppercase ${
                        activeGran === "week" ? "bg-trail text-paper font-bold" : "text-paper/60 hover:text-paper"
                      }`}
                    >
                      Săpt.
                    </button>
                  )}
                  {win.spanDays >= 60 && (
                    <button
                      type="button"
                      onClick={() => setGranularity("month")}
                      className={`px-2.5 py-1 uppercase ${
                        activeGran === "month" ? "bg-trail text-paper font-bold" : "text-paper/60 hover:text-paper"
                      }`}
                    >
                      Luni
                    </button>
                  )}
                </div>

                {/* Overlay Toggles */}
                <button
                  type="button"
                  onClick={() => setShowCompare((v) => !v)}
                  className={`px-2.5 py-1 text-[11px] font-mono border transition-colors ${
                    showCompare
                      ? "border-paper/40 bg-paper/15 text-paper"
                      : "border-paper/15 text-paper/45 hover:text-paper"
                  }`}
                >
                  Comparație
                </button>
                <button
                  type="button"
                  onClick={() => setShowMA((v) => !v)}
                  className={`px-2.5 py-1 text-[11px] font-mono border transition-colors ${
                    showMA
                      ? "border-gold/70 bg-gold/20 text-gold"
                      : "border-paper/15 text-paper/45 hover:text-paper"
                  }`}
                >
                  Medie 7
                </button>
              </div>
            }
          >
            {chartData.length > 0 ? (
              <>
                <Chart data={chartData} line={maLine} compareLine={compareLine} />
                <div className="flex flex-wrap gap-4 text-[11px] font-mono text-paper/45 mt-2">
                  <span>
                    <span className="inline-block w-2.5 h-2.5 bg-trail align-middle mr-1.5" />
                    perioada selectată (estompat = în curs)
                  </span>
                  {compareLine && (
                    <span>
                      <span className="inline-block w-3.5 border-t-2 border-dashed border-[#94A3B8] align-middle mr-1.5" />
                      perioada anterioară
                    </span>
                  )}
                  {maLine && (
                    <span>
                      <span className="inline-block w-3.5 border-t-2 border-gold align-middle mr-1.5" />
                      medie mobilă 7
                    </span>
                  )}
                </div>
              </>
            ) : (
              <p className="text-sm text-paper/50 py-10 text-center">Nu există date pentru acest interval.</p>
            )}
          </Card>

          {/* 2-Column Overview Summary: Top Pages + Top Referrers */}
          <div className="grid lg:grid-cols-2 gap-6">
            <Card
              title="Top pagini (în interval)"
              subtitle="Click pe o pagină pentru a filtra tot panoul pe ea"
              action={
                <button
                  type="button"
                  onClick={() => setSubTab("pages")}
                  className="text-xs font-mono text-trail-light hover:underline"
                >
                  Vezi toate ({pagesTable.list.length}) →
                </button>
              }
            >
              {pagesTable.list.filter((p) => p.views > 0).length === 0 ? (
                <p className="text-sm text-paper/50 py-4">
                  Încă nu sunt vizualizări per pagină în acest interval (tracking-ul per pagină începe de azi).
                </p>
              ) : (
                <div className="space-y-3">
                  {[...pagesTable.list]
                    .sort((a, b) => b.views - a.views)
                    .filter((p) => p.views > 0)
                    .slice(0, 8)
                    .map((p) => (
                      <button
                        key={p.path}
                        type="button"
                        onClick={() => setPageFilter(p.path)}
                        className="w-full text-left group"
                      >
                        <div className="flex items-baseline justify-between gap-2 text-sm mb-1">
                          <span className="truncate text-paper/90 group-hover:text-trail-light transition-colors">
                            {p.label}{" "}
                            <span className="font-mono text-[11px] text-paper/40">{p.path}</span>
                          </span>
                          <span className="font-mono font-bold text-paper shrink-0">
                            {nf(p.views, 0)}{" "}
                            <span className="text-[11px] font-normal text-paper/45">({nf(p.share, 0)}%)</span>
                          </span>
                        </div>
                        <div className="h-1.5 bg-paper/10 overflow-hidden">
                          <div
                            className="h-full bg-trail group-hover:bg-trail-light transition-all"
                            style={{ width: `${Math.max(2, p.share)}%` }}
                          />
                        </div>
                      </button>
                    ))}
                </div>
              )}
            </Card>

            <Card
              title="Surse trafic (fără cookie-uri)"
              subtitle="Hostname-ul extern de unde au venit vizitatorii"
              action={
                <button
                  type="button"
                  onClick={() => setSubTab("patterns")}
                  className="text-xs font-mono text-trail-light hover:underline"
                >
                  Detalii &amp; Heatmap →
                </button>
              }
            >
              {referrers.list.length === 0 ? (
                <p className="text-sm text-paper/50 py-4">
                  Încă nu sunt înregistrate surse de trafic în acest interval.
                </p>
              ) : (
                <div className="space-y-3">
                  {referrers.list.slice(0, 8).map((r) => (
                    <div key={r.host}>
                      <div className="flex items-baseline justify-between gap-2 text-sm mb-1">
                        <span className="truncate font-mono text-xs text-paper/85">{r.label}</span>
                        <span className="font-mono font-bold text-paper shrink-0">
                          {nf(r.visits, 0)}{" "}
                          <span className="text-[11px] font-normal text-paper/45">({nf(r.share, 0)}%)</span>
                        </span>
                      </div>
                      <div className="h-1.5 bg-paper/10 overflow-hidden">
                        <div
                          className="h-full bg-moss-light transition-all"
                          style={{ width: `${Math.max(2, r.share)}%` }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </Card>
          </div>
        </div>
      )}

      {/* TAB 2: PAGES & ARTICLES */}
      {subTab === "pages" && (
        <Card
          title="Toate paginile & articolele"
          subtitle="Vizualizările paginilor sunt private în Admin; pe articolele publice apar automat de la 10+ vizualizări."
        >
          <div className="flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-2.5 sm:gap-3 mb-5">
            <div className="relative flex-1 min-w-0 sm:min-w-[200px] sm:max-w-sm">
              <Search className="w-3.5 h-3.5 text-paper/40 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="search"
                value={pageSearch}
                onChange={(e) => setPageSearch(e.target.value)}
                placeholder="Caută pagină sau articol..."
                className="w-full bg-ink border border-paper/20 pl-9 pr-3 py-2 text-xs text-paper placeholder:text-paper/40 focus:border-trail-light outline-none"
              />
            </div>

            <div className="flex flex-wrap gap-1.5 text-xs font-mono">
              {[
                { id: "all", label: "Toate" },
                { id: "article", label: "Articole" },
                { id: "event", label: "Evenimente" },
                { id: "core", label: "Principale" },
              ].map((c) => (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => setPageCat(c.id)}
                  className={`px-3 py-1.5 uppercase transition-colors ${
                    pageCat === c.id ? "bg-trail text-paper font-bold" : "bg-ink text-paper/60 hover:text-paper"
                  }`}
                >
                  {c.label}
                </button>
              ))}
            </div>

            <select
              aria-label="Sortează paginile"
              value={pageSort}
              onChange={(e) => setPageSort(e.target.value)}
              className="w-full sm:w-auto bg-ink border border-paper/20 px-3 py-2 sm:py-1.5 text-xs text-paper sm:ml-auto"
            >
              <option value="range">Sortare: Vizualizări interval</option>
              <option value="allTime">Sortare: Total istoric</option>
              <option value="delta">Sortare: Creștere (Δ%)</option>
            </select>
          </div>

          <div className="overflow-x-auto max-h-[32rem] overflow-y-auto">
            <table className="w-full text-xs sm:text-sm">
              <thead className="sticky top-0 bg-ink-light text-paper/50 text-[11px] sm:text-xs uppercase tracking-wider border-b border-paper/15">
                <tr>
                  <th className="text-left py-2.5 pr-3">Pagină</th>
                  <th className="text-right py-2.5 px-2 sm:px-3">Interval</th>
                  <th className="hidden sm:table-cell text-right py-2.5 px-3">Pondere</th>
                  <th className="hidden md:table-cell text-right py-2.5 px-3">Δ anterior</th>
                  <th className="hidden sm:table-cell text-right py-2.5 px-3">Total</th>
                  <th className="text-right py-2.5 pl-2 sm:pl-3">Acțiuni</th>
                </tr>
              </thead>
              <tbody className="font-mono">
                {filteredPages.map((p) => (
                  <tr key={p.path} className="border-t border-paper/10 hover:bg-paper/5">
                    <td className="py-2.5 pr-3 font-body max-w-[180px] sm:max-w-none">
                      <p className="font-semibold text-paper truncate">{p.label}</p>
                      <p className="font-mono text-[11px] text-paper/45 truncate">{p.path}</p>
                      <p className="sm:hidden font-mono text-[10px] text-paper/45 mt-0.5">
                        Total: {nf(p.allTime, 0)} · {nf(p.share, 0)}%
                      </p>
                    </td>
                    <td className="text-right py-2.5 px-2 sm:px-3 font-bold text-paper">{nf(p.views, 0)}</td>
                    <td className="hidden sm:table-cell text-right py-2.5 px-3 text-paper/65">{nf(p.share, 1)}%</td>
                    <td
                      className={`hidden md:table-cell text-right py-2.5 px-3 ${
                        p.delta === null
                          ? "text-paper/35"
                          : p.delta >= 0
                            ? "text-moss-light"
                            : "text-trail-light"
                      }`}
                    >
                      {p.delta === null ? "—" : `${p.delta >= 0 ? "▲" : "▼"} ${nf(Math.abs(p.delta), 1)}%`}
                    </td>
                    <td className="hidden sm:table-cell text-right py-2.5 px-3 text-paper/80">{nf(p.allTime, 0)}</td>
                    <td className="text-right py-2.5 pl-2 sm:pl-3 whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() => {
                          setPageFilter(p.path);
                          setSubTab("overview");
                        }}
                        className="text-xs text-trail-light hover:underline mr-2 sm:mr-3"
                      >
                        Grafic
                      </button>
                      <a
                        href={p.path}
                        target="_blank"
                        rel="noreferrer"
                        aria-label={`Deschide ${p.path}`}
                        className="inline-flex items-center text-paper/45 hover:text-paper"
                      >
                        <ExternalLink className="w-3.5 h-3.5" />
                      </a>
                    </td>
                  </tr>
                ))}
                {filteredPages.length === 0 && (
                  <tr>
                    <td colSpan={6} className="py-8 text-center font-body text-paper/50">
                      Nicio pagină nu corespunde filtrului curent.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </Card>
      )}

      {/* TAB 3: BUTTON CLICKS & CONVERSIONS */}
      {subTab === "events" && (
        <div className="space-y-6">
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {eventsSummary.cards.map((c) => (
              <div key={c.id} className="bg-ink-light border border-paper/10 p-5">
                <div className="flex items-center justify-between gap-2 mb-2">
                  <p className="font-display text-xs font-bold tracking-[0.18em] uppercase text-paper/65">
                    {c.label}
                  </p>
                  <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: c.color }} />
                </div>
                <p className="font-mono text-3xl font-bold tabular-nums">{nf(c.clicks, 0)}</p>
                <p className="text-xs text-paper/50 mt-1">
                  Total istoric: <span className="font-mono text-paper/80">{nf(c.allTime, 0)}</span>
                  {c.ctr !== null && (
                    <>
                      {" "}
                      · CTR: <span className="font-mono text-trail-light font-bold">{nf(c.ctr, 2)}%</span>
                    </>
                  )}
                </p>
                <DeltaBadge pct={c.delta} label="față de perioada anterioară" />
                <p className="text-[11px] text-paper/40 mt-2">{c.hint}</p>
              </div>
            ))}
          </div>

          <Card
            title="Evoluția click-urilor pe butoane"
            action={
              <div className="flex flex-wrap gap-1.5 text-xs font-mono">
                <button
                  type="button"
                  onClick={() => setEventFilter("all")}
                  className={`px-3 py-1 uppercase ${
                    eventFilter === "all" ? "bg-trail text-paper font-bold" : "bg-ink text-paper/60 hover:text-paper"
                  }`}
                >
                  Toate
                </button>
                {Object.entries(EVENT_META).map(([id, info]) => (
                  <button
                    key={id}
                    type="button"
                    onClick={() => setEventFilter(id)}
                    className={`px-3 py-1 uppercase ${
                      eventFilter === id ? "bg-trail text-paper font-bold" : "bg-ink text-paper/60 hover:text-paper"
                    }`}
                  >
                    {info.short}
                  </button>
                ))}
              </div>
            }
          >
            <Chart
              data={eventsSummary.evSeries}
              color={eventFilter === "all" ? "#D9A441" : EVENT_META[eventFilter]?.color || "#E85A3D"}
              height={230}
              ariaLabel="Grafic click-uri butoane"
            />
          </Card>

          <Card title="Detaliere click-uri per pagină & conversie (CTR)">
            {eventsSummary.breakdown.length === 0 ? (
              <p className="text-sm text-paper/50 py-4">
                Nu există click-uri înregistrate pe butoanele urmărite în acest interval.
              </p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-xs sm:text-sm">
                  <thead className="text-paper/50 text-[11px] sm:text-xs uppercase tracking-wider border-b border-paper/15">
                    <tr>
                      <th className="text-left py-2 pr-3">Buton</th>
                      <th className="text-left py-2 px-2 sm:px-3">Pagină</th>
                      <th className="text-right py-2 px-2 sm:px-3">Click-uri</th>
                      <th className="hidden sm:table-cell text-right py-2 px-3">Vizualizări</th>
                      <th className="text-right py-2 pl-2 sm:pl-3">CTR</th>
                    </tr>
                  </thead>
                  <tbody className="font-mono">
                    {eventsSummary.breakdown.map((row) => (
                      <tr key={`${row.event}|${row.path}`} className="border-t border-paper/10">
                        <td className="py-2.5 pr-3 font-body font-semibold text-paper">{row.eventLabel}</td>
                        <td className="py-2.5 px-2 sm:px-3 font-body text-paper/75">
                          {row.pageLabel}{" "}
                          <span className="hidden sm:inline font-mono text-[11px] text-paper/40">{row.path}</span>
                        </td>
                        <td className="text-right py-2.5 px-2 sm:px-3 font-bold text-paper">{nf(row.clicks, 0)}</td>
                        <td className="hidden sm:table-cell text-right py-2.5 px-3 text-paper/65">{nf(row.views, 0)}</td>
                        <td className="text-right py-2.5 pl-2 sm:pl-3 text-trail-light font-bold">
                          {row.ctr !== null ? `${nf(row.ctr, 2)}%` : "—"}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </Card>
        </div>
      )}

      {/* TAB 4: REFERRERS, HEATMAP & DERIVED HISTORICAL STATS */}
      {subTab === "patterns" && (
        <div className="space-y-6">
          <div className="grid lg:grid-cols-2 gap-6">
            <Card
              title="Heatmap Zi × Oră (ultimele 30 zile)"
              subtitle="Identifică exact când sunt activi alergătorii pe site (ora României) pentru postările de promovare."
            >
              <WeekdayHourHeatmap hourlyPages={data.hourlyPages || []} pageFilter={pageFilter} />
            </Card>

            <Card
              title="Toate sursele de trafic (în interval)"
              subtitle="Fără cookie-uri · doar domeniul extern (ex: google.com, facebook.com) sau direct."
            >
              {referrers.list.length === 0 ? (
                <p className="text-sm text-paper/50 py-6">
                  Nu există date de surse trafic pentru acest interval încă.
                </p>
              ) : (
                <div className="overflow-x-auto max-h-[20rem] overflow-y-auto">
                  <table className="w-full text-xs sm:text-sm">
                    <thead className="sticky top-0 bg-ink-light text-paper/50 text-[11px] sm:text-xs uppercase tracking-wider border-b border-paper/15">
                      <tr>
                        <th className="text-left py-2 pr-3">Sursă (host)</th>
                        <th className="text-right py-2 px-2 sm:px-3">Vizite</th>
                        <th className="hidden sm:table-cell text-right py-2 px-3">Pondere</th>
                        <th className="text-right py-2 pl-2 sm:pl-3">Δ anterior</th>
                      </tr>
                    </thead>
                    <tbody className="font-mono">
                      {referrers.list.map((r) => (
                        <tr key={r.host} className="border-t border-paper/10">
                          <td className="py-2 pr-3 text-paper/90 break-all sm:break-normal">{r.label}</td>
                          <td className="text-right py-2 px-2 sm:px-3 font-bold whitespace-nowrap">
                            {nf(r.visits, 0)}
                            <span className="sm:hidden text-[10px] font-normal text-paper/45 ml-1">
                              ({nf(r.share, 0)}%)
                            </span>
                          </td>
                          <td className="hidden sm:table-cell text-right py-2 px-3 text-paper/65">{nf(r.share, 1)}%</td>
                          <td
                            className={`text-right py-2 pl-2 sm:pl-3 whitespace-nowrap ${
                              r.delta === null
                                ? "text-paper/35"
                                : r.delta >= 0
                                  ? "text-moss-light"
                                  : "text-trail-light"
                            }`}
                          >
                            {r.delta === null ? "—" : `${r.delta >= 0 ? "▲" : "▼"} ${nf(Math.abs(r.delta), 1)}%`}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </Card>
          </div>

          {allTimeVisitStats.stats && (
            <>
              <div className="grid lg:grid-cols-2 gap-6">
                <Card title="Creștere cumulată (vizite din 15 mai 2026)">
                  <Chart data={allTimeVisitStats.cumulative} type="line" color="#6E8A63" height={220} />
                </Card>

                <Card title="Medie vizite pe zilele săptămânii">
                  <Chart
                    data={allTimeVisitStats.stats.weekdays.map((w) => ({
                      key: "wd" + w.idx,
                      label: WEEKDAYS_SHORT[w.idx],
                      title: WEEKDAYS[w.idx],
                      value: w.avg,
                      valueText: `${nf(w.avg)} vizite/zi`,
                      detail: `· medie din ${w.count} zile`,
                    }))}
                    color="#D9A441"
                    height={220}
                  />
                </Card>
              </div>

              <div className="grid lg:grid-cols-2 gap-6">
                <Card title="Statistici istorice (vizite zilnice)">
                  <Fact
                    label="Total vizite istoric"
                    value={nf(allTimeVisitStats.stats.total, 0)}
                    hint={`în ${allTimeVisitStats.stats.days} zile de la ${formatDayShort(START)}`}
                  />
                  <Fact label="Medie pe zi" value={nf(allTimeVisitStats.stats.avg)} hint="zile încheiate, fără azi" />
                  <Fact label="Mediană pe zi" value={nf(allTimeVisitStats.stats.median)} />
                  <Fact label="Abatere standard" value={nf(allTimeVisitStats.stats.stdDev)} />
                  <Fact
                    label="Cea mai bună zi"
                    value={nf(allTimeVisitStats.stats.best.views, 0)}
                    hint={formatDayLong(allTimeVisitStats.stats.best.day)}
                  />
                  <Fact
                    label="Serie curentă / maximă"
                    value={`${allTimeVisitStats.stats.currentStreak} / ${allTimeVisitStats.stats.longestStreak} zile`}
                  />
                </Card>

                <Card title="Tendințe & proiecții">
                  <Fact
                    label="Ultimele 7 zile vs. 7 dinainte"
                    value={
                      allTimeVisitStats.stats.trend?.pct !== null && allTimeVisitStats.stats.trend
                        ? `${allTimeVisitStats.stats.trend.pct >= 0 ? "▲" : "▼"} ${nf(Math.abs(allTimeVisitStats.stats.trend.pct))}%`
                        : "—"
                    }
                    hint={
                      allTimeVisitStats.stats.trend
                        ? `${nf(allTimeVisitStats.stats.trend.last, 0)} vs ${nf(allTimeVisitStats.stats.trend.prev, 0)} vizite`
                        : null
                    }
                  />
                  <Fact
                    label="Pondere weekend"
                    value={`${nf(allTimeVisitStats.stats.weekendShare)}%`}
                    hint="sâmbătă + duminică"
                  />
                  <Fact
                    label="Cea mai bună săptămână"
                    value={allTimeVisitStats.bestWeek ? nf(allTimeVisitStats.bestWeek.views, 0) : "—"}
                    hint={
                      allTimeVisitStats.bestWeek
                        ? `${formatDayShort(allTimeVisitStats.bestWeek.key)} – ${formatDayShort(periodEnd("week", allTimeVisitStats.bestWeek.key))}`
                        : null
                    }
                  />
                  <Fact
                    label="Cea mai bună lună"
                    value={allTimeVisitStats.bestMonth ? nf(allTimeVisitStats.bestMonth.views, 0) : "—"}
                    hint={allTimeVisitStats.bestMonth ? formatMonthLong(allTimeVisitStats.bestMonth.key) : null}
                  />
                  <Fact
                    label="Estimare final lună"
                    value={
                      allTimeVisitStats.stats.monthProjection !== null
                        ? `~${nf(allTimeVisitStats.stats.monthProjection, 0)}`
                        : "—"
                    }
                  />
                  <Fact
                    label="Estimare total an"
                    value={
                      allTimeVisitStats.stats.yearProjection !== null
                        ? `~${nf(allTimeVisitStats.stats.yearProjection, 0)}`
                        : "—"
                    }
                    hint="la ritmul ultimelor 7 zile"
                  />
                </Card>
              </div>
            </>
          )}
        </div>
      )}
    </div>
  );
}
