import { isAuthorized } from "../lib/auth.js";
import { isSameOrigin, json } from "../lib/response.js";

const TZ = "Europe/Bucharest";
const DASHBOARD_START = "2026-05-15";
const HOURLY_RETENTION_DAYS = 30;
const PRUNE_BUFFER_DAYS = 31;
const STATS_CACHE_TTL_SEC = 60;

const BOT_RE =
  /bot|crawler|spider|crawling|headless|preview|facebookexternalhit|slurp|lighthouse|pagespeed|bingpreview|whatsapp|telegrambot|discordbot/i;

const ALLOWED_EVENTS = new Set([
  "mst_register",
  "high_five",
  "formular_230",
  "landsat_banner",
  "parteneriat_pdf",
  "parteneriat_video",
  "parteneriat_contact",
]);

const STATIC_ROUTES = new Set([
  "/",
  "/asociatie",
  "/alergari",
  "/trasee",
  "/bursele-specialistilor",
  "/parteneriat",
  "/articole",
  "/galerie",
  "/faq",
  "/autism24h",
  "/coffeerun",
  "/coffeerun2",
  "/coffeerunandwine",
  "/summertrails",
  "/mst",
  "/provocare",
  "/politica-confidentialitate",
]);

let lastPruneMs = 0;

export function todayKey(now = new Date()) {
  return new Intl.DateTimeFormat("en-CA", { timeZone: TZ }).format(now);
}

export function utcHourKey(now = new Date()) {
  return now.toISOString().slice(0, 13); // YYYY-MM-DDTHH (UTC)
}

export function utcHourDaysAgo(days, now = new Date()) {
  return new Date(now.getTime() - days * 86400000).toISOString().slice(0, 13);
}

function startOfWeek(dayStr) {
  const d = new Date(dayStr + "T00:00:00Z");
  const back = (d.getUTCDay() + 6) % 7;
  d.setUTCDate(d.getUTCDate() - back);
  return d.toISOString().slice(0, 10);
}

export function normalizeTrackPath(rawPath) {
  if (!rawPath || typeof rawPath !== "string") return null;
  let path = rawPath.trim().split("?")[0].split("#")[0];
  if (!path.startsWith("/")) path = "/" + path;
  if (path.length > 1) path = path.replace(/\/+$/, "");
  path = path.toLowerCase();

  if (path === "/admin" || path.startsWith("/admin/")) return null;
  if (path === "/statistici" || path.startsWith("/statistici/")) return null;
  if (path === "/mst") return "/summertrails";

  if (STATIC_ROUTES.has(path)) return path;
  if (/^\/articole\/[a-z0-9][a-z0-9-]{0,120}$/.test(path)) return path;
  if (/^\/concurs\/[a-z0-9][a-z0-9-]{0,120}$/.test(path)) return path;
  if (/^\/galerie\/[a-z0-9][a-z0-9-]{0,120}$/.test(path)) return path;
  return null;
}

export function normalizeReferrerHost(rawReferrer, ownHostname = "") {
  if (!rawReferrer || typeof rawReferrer !== "string") return "direct";
  const trimmed = rawReferrer.trim();
  if (!trimmed) return "direct";

  let parsed;
  try {
    parsed = new URL(trimmed);
  } catch {
    return "direct";
  }

  if (parsed.protocol !== "http:" && parsed.protocol !== "https:") return "direct";

  let host = (parsed.hostname || "").toLowerCase().replace(/\.$/, "");
  if (!host || !/^[a-z0-9.-]{1,100}$/.test(host)) return "direct";

  const cleanOwn = ownHostname.toLowerCase().replace(/^www\./, "");
  const cleanHost = host.replace(/^www\./, "");
  if (
    cleanHost === "medias.run" ||
    cleanHost === "localhost" ||
    cleanHost === "127.0.0.1" ||
    (cleanOwn && cleanHost === cleanOwn)
  ) {
    return null; // Internal navigation — do not count as external referrer or direct
  }

  // Collapse noisy subdomains for common platforms
  if (cleanHost === "l.facebook.com" || cleanHost === "lm.facebook.com" || cleanHost === "m.facebook.com" || cleanHost.endsWith(".facebook.com")) {
    return "facebook.com";
  }
  if (cleanHost === "l.instagram.com" || cleanHost === "m.instagram.com" || cleanHost.endsWith(".instagram.com")) {
    return "instagram.com";
  }
  if (cleanHost === "t.co" || cleanHost === "twitter.com" || cleanHost === "mobile.twitter.com") {
    return "x.com";
  }
  if (cleanHost === "youtu.be" || cleanHost.endsWith(".youtube.com")) {
    return "youtube.com";
  }
  if (/^(?:[a-z0-9-]+\.)?google\.[a-z.]{2,6}$/.test(cleanHost)) {
    return "google.com";
  }
  if (cleanHost === "bing.com" || cleanHost.endsWith(".bing.com")) {
    return "bing.com";
  }
  if (cleanHost === "duckduckgo.com" || cleanHost.endsWith(".duckduckgo.com")) {
    return "duckduckgo.com";
  }
  if (cleanHost === "strava.com" || cleanHost.endsWith(".strava.com")) {
    return "strava.com";
  }
  return cleanHost;
}

async function parseOptionalJson(request) {
  try {
    const text = await request.text();
    if (!text || text.length > 4096) return {};
    const parsed = JSON.parse(text);
    return parsed && typeof parsed === "object" ? parsed : {};
  } catch {
    return {};
  }
}

async function querySiteStats(env, today) {
  return env.DB.prepare(
    `SELECT
       COALESCE(SUM(views), 0)                              AS total,
       COALESCE(SUM(CASE WHEN day = ?1  THEN views END), 0) AS today,
       COALESCE(SUM(CASE WHEN day >= ?2 THEN views END), 0) AS week,
       COALESCE(SUM(CASE WHEN day >= ?3 THEN views END), 0) AS month,
       COALESCE(SUM(CASE WHEN day >= ?4 THEN views END), 0) AS year
     FROM daily_views`,
  )
    .bind(today, startOfWeek(today), today.slice(0, 7) + "-01", today.slice(0, 4) + "-01-01")
    .first();
}

async function getCachedStats(env, url, today, ctx) {
  const edgeCache = typeof caches !== "undefined" ? caches.default : null;
  const cacheKey = edgeCache
    ? new Request(`${url.origin}/__cache/site-stats?d=${today}`, { method: "GET" })
    : null;

  if (edgeCache && cacheKey) {
    try {
      const cached = await edgeCache.match(cacheKey);
      if (cached) {
        return await cached.json();
      }
    } catch {
      // Ignore cache read failures
    }
  }

  const stats = await querySiteStats(env, today);
  if (edgeCache && cacheKey && stats) {
    const cacheRes = new Response(JSON.stringify(stats), {
      headers: {
        "Content-Type": "application/json",
        "Cache-Control": `public, max-age=${STATS_CACHE_TTL_SEC}`,
      },
    });
    if (ctx?.waitUntil) {
      ctx.waitUntil(edgeCache.put(cacheKey, cacheRes).catch(() => {}));
    } else {
      await edgeCache.put(cacheKey, cacheRes).catch(() => {});
    }
  }
  return stats;
}

function scheduleHourlyPrune(env, ctx, force = false) {
  const nowMs = Date.now();
  if (!force && nowMs - lastPruneMs < 6 * 3600 * 1000) return;
  lastPruneMs = nowMs;

  const cutoff = utcHourDaysAgo(PRUNE_BUFFER_DAYS);
  const run = async () => {
    try {
      await env.DB.batch([
        env.DB.prepare("DELETE FROM hourly_page_views WHERE hour < ?1").bind(cutoff),
        env.DB.prepare("DELETE FROM hourly_events WHERE hour < ?1").bind(cutoff),
      ]);
    } catch {
      // Ignore if migration has not been applied yet
    }
  };

  if (ctx?.waitUntil) {
    ctx.waitUntil(run());
  } else {
    run().catch(() => {});
  }
}

function countMetaRows(res) {
  if (typeof res?.meta?.rows_read === "number") return res.meta.rows_read;
  return Array.isArray(res?.results) ? res.results.length : 0;
}

async function safeAll(stmt) {
  try {
    return await stmt.all();
  } catch (err) {
    if (String(err?.message || "").includes("no such table")) {
      return { results: [], meta: { rows_read: 0 } };
    }
    throw err;
  }
}

export async function handleStats(request, env, url, ctx) {
  const now = new Date();
  const today = todayKey(now);
  const hour = utcHourKey(now);

  // 1) Record page view (+ optional visit & referrer host)
  if (url.pathname === "/api/hit" && request.method === "POST") {
    if (!isSameOrigin(request, url)) {
      return json({ error: "forbidden" }, { status: 403 });
    }
    const ua = request.headers.get("User-Agent") || "";
    if (!ua || BOT_RE.test(ua)) {
      const stats = await getCachedStats(env, url, today, ctx);
      return json(stats, { headers: { "cache-control": "no-store" } });
    }

    const body = await parseOptionalJson(request);
    const trackPath = normalizeTrackPath(body.path || "/");
    const isVisit = body.isVisit !== false;
    const refHost = isVisit ? normalizeReferrerHost(body.referrer || "", url.hostname) : null;

    const stmts = [];
    if (isVisit) {
      stmts.push(
        env.DB.prepare(
          `INSERT INTO daily_views (day, views) VALUES (?1, 1)
           ON CONFLICT(day) DO UPDATE SET views = views + 1`,
        ).bind(today),
      );
    }

    if (trackPath) {
      stmts.push(
        env.DB.prepare(
          `INSERT INTO hourly_page_views (hour, path, views) VALUES (?1, ?2, 1)
           ON CONFLICT(hour, path) DO UPDATE SET views = views + 1`,
        ).bind(hour, trackPath),
        env.DB.prepare(
          `INSERT INTO daily_page_views (day, path, views) VALUES (?1, ?2, 1)
           ON CONFLICT(day, path) DO UPDATE SET views = views + 1`,
        ).bind(today, trackPath),
        env.DB.prepare(
          `INSERT INTO page_totals (path, views, updated_at) VALUES (?1, 1, datetime('now'))
           ON CONFLICT(path) DO UPDATE SET views = views + 1, updated_at = datetime('now')`,
        ).bind(trackPath),
      );
    }

    if (isVisit && refHost) {
      stmts.push(
        env.DB.prepare(
          `INSERT INTO daily_referrers (day, host, visits) VALUES (?1, ?2, 1)
           ON CONFLICT(day, host) DO UPDATE SET visits = visits + 1`,
        ).bind(today, refHost),
      );
    }

    if (stmts.length > 0) {
      try {
        await env.DB.batch(stmts);
      } catch (err) {
        // Fallback if new analytics tables haven't been migrated yet
        if (String(err?.message || "").includes("no such table") && isVisit) {
          await env.DB.prepare(
            `INSERT INTO daily_views (day, views) VALUES (?1, 1)
             ON CONFLICT(day) DO UPDATE SET views = views + 1`,
          )
            .bind(today)
            .run();
        } else {
          throw err;
        }
      }
      scheduleHourlyPrune(env, ctx, false);
    }

    const stats = await getCachedStats(env, url, today, ctx);
    return json(stats, { headers: { "cache-control": "no-store" } });
  }

  // 2) Record tracked button click (sendBeacon / fetch keepalive)
  if (url.pathname === "/api/action" && request.method === "POST") {
    if (!isSameOrigin(request, url)) {
      return json({ error: "forbidden" }, { status: 403 });
    }
    const ua = request.headers.get("User-Agent") || "";
    if (!ua || BOT_RE.test(ua)) {
      return json({ ok: true, ignored: true }, { headers: { "cache-control": "no-store" } });
    }

    const body = await parseOptionalJson(request);
    const event = typeof body.event === "string" ? body.event.trim().toLowerCase() : "";
    if (!ALLOWED_EVENTS.has(event)) {
      return json({ error: "invalid_event" }, { status: 400, headers: { "cache-control": "no-store" } });
    }
    const trackPath = normalizeTrackPath(body.path || "/") || "/";

    try {
      await env.DB.batch([
        env.DB.prepare(
          `INSERT INTO hourly_events (hour, event, path, clicks) VALUES (?1, ?2, ?3, 1)
           ON CONFLICT(hour, event, path) DO UPDATE SET clicks = clicks + 1`,
        ).bind(hour, event, trackPath),
        env.DB.prepare(
          `INSERT INTO daily_events (day, event, path, clicks) VALUES (?1, ?2, ?3, 1)
           ON CONFLICT(day, event, path) DO UPDATE SET clicks = clicks + 1`,
        ).bind(today, event, trackPath),
      ]);
      scheduleHourlyPrune(env, ctx, false);
    } catch (err) {
      if (!String(err?.message || "").includes("no such table")) {
        throw err;
      }
    }

    return json({ ok: true }, { headers: { "cache-control": "no-store" } });
  }

  // 3) Public footer sitewide stats (Edge-cached 60s)
  if (url.pathname === "/api/stats" && request.method === "GET") {
    const stats = await getCachedStats(env, url, today, ctx);
    return json(stats, { headers: { "cache-control": `public, max-age=${STATS_CACHE_TTL_SEC}` } });
  }

  // 4) Admin comprehensive analytics with incremental watermarks
  if (url.pathname === "/api/analytics" && request.method === "GET") {
    if (!(await isAuthorized(request, env))) {
      return json({ error: "unauthorized" }, { status: 401, headers: { "cache-control": "no-store" } });
    }

    const isFull = url.searchParams.get("full") === "1";
    const hourlyMin = utcHourDaysAgo(HOURLY_RETENTION_DAYS, now);

    const reqDailyFrom = url.searchParams.get("dailyFrom") || "";
    const dailyFrom =
      !isFull && /^\d{4}-\d{2}-\d{2}$/.test(reqDailyFrom) && reqDailyFrom > DASHBOARD_START
        ? reqDailyFrom
        : DASHBOARD_START;

    const reqHourlyFrom = url.searchParams.get("hourlyFrom") || "";
    const hourlyFrom =
      !isFull && /^\d{4}-\d{2}-\d{2}T\d{2}$/.test(reqHourlyFrom) && reqHourlyFrom > hourlyMin
        ? reqHourlyFrom
        : hourlyMin;

    scheduleHourlyPrune(env, ctx, isFull);

    const [
      dailyViewsRes,
      dailyPagesRes,
      hourlyPagesRes,
      dailyEventsRes,
      hourlyEventsRes,
      dailyReferrersRes,
      pageTotalsRes,
      articlesRes,
      racesRes,
      albumsRes,
    ] = await Promise.all([
      safeAll(
        env.DB.prepare("SELECT day, views FROM daily_views WHERE day >= ?1 ORDER BY day").bind(dailyFrom),
      ),
      safeAll(
        env.DB.prepare(
          "SELECT day, path, views FROM daily_page_views WHERE day >= ?1 ORDER BY day, path",
        ).bind(dailyFrom),
      ),
      safeAll(
        env.DB.prepare(
          "SELECT hour, path, views FROM hourly_page_views WHERE hour >= ?1 ORDER BY hour, path",
        ).bind(hourlyFrom),
      ),
      safeAll(
        env.DB.prepare(
          "SELECT day, event, path, clicks FROM daily_events WHERE day >= ?1 ORDER BY day, event",
        ).bind(dailyFrom),
      ),
      safeAll(
        env.DB.prepare(
          "SELECT hour, event, path, clicks FROM hourly_events WHERE hour >= ?1 ORDER BY hour, event",
        ).bind(hourlyFrom),
      ),
      safeAll(
        env.DB.prepare(
          "SELECT day, host, visits FROM daily_referrers WHERE day >= ?1 ORDER BY day, host",
        ).bind(dailyFrom),
      ),
      safeAll(env.DB.prepare("SELECT path, views FROM page_totals ORDER BY views DESC")),
      safeAll(env.DB.prepare("SELECT slug, title FROM articles")),
      safeAll(env.DB.prepare("SELECT slug, title FROM races")),
      safeAll(env.DB.prepare("SELECT slug, title FROM gallery_albums")),
    ]);

    const rowsRead =
      countMetaRows(dailyViewsRes) +
      countMetaRows(dailyPagesRes) +
      countMetaRows(hourlyPagesRes) +
      countMetaRows(dailyEventsRes) +
      countMetaRows(hourlyEventsRes) +
      countMetaRows(dailyReferrersRes) +
      countMetaRows(pageTotalsRes) +
      countMetaRows(articlesRes) +
      countMetaRows(racesRes) +
      countMetaRows(albumsRes);

    const titles = {};
    for (const a of articlesRes.results || []) {
      titles[`/articole/${a.slug.toLowerCase()}`] = a.title;
    }
    for (const r of racesRes.results || []) {
      titles[`/concurs/${r.slug.toLowerCase()}`] = r.title;
    }
    for (const alb of albumsRes.results || []) {
      titles[`/galerie/${alb.slug.toLowerCase()}`] = `Album: ${alb.title}`;
    }

    return json(
      {
        start: DASHBOARD_START,
        today,
        currentHour: hour,
        hourlyCutoff: hourlyMin,
        dailyFrom,
        hourlyFrom,
        full: isFull,
        rowsRead,
        dailyViews: dailyViewsRes.results || [],
        dailyPages: dailyPagesRes.results || [],
        hourlyPages: hourlyPagesRes.results || [],
        dailyEvents: dailyEventsRes.results || [],
        hourlyEvents: hourlyEventsRes.results || [],
        dailyReferrers: dailyReferrersRes.results || [],
        pageTotals: pageTotalsRes.results || [],
        titles,
      },
      { headers: { "cache-control": "private, no-store" } },
    );
  }

  // 5) Legacy /api/history endpoint kept for backward compatibility
  if (url.pathname === "/api/history" && request.method === "GET") {
    if (!(await isAuthorized(request, env))) {
      return json({ error: "unauthorized" }, { status: 401, headers: { "cache-control": "no-store" } });
    }
    const from = url.searchParams.get("from");
    const since =
      from && /^\d{4}-\d{2}-\d{2}$/.test(from) && from > DASHBOARD_START ? from : DASHBOARD_START;
    const { results } = await env.DB.prepare(
      "SELECT day, views FROM daily_views WHERE day >= ?1 ORDER BY day",
    )
      .bind(since)
      .all();
    return json(
      { start: DASHBOARD_START, today, from: since, rows: results },
      { headers: { "cache-control": "private, no-store" } },
    );
  }

  return null;
}
