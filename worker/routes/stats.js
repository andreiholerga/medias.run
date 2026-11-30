import { isAuthorized } from "../lib/auth.js";
import { isSameOrigin, json } from "../lib/response.js";

const TZ = "Europe/Bucharest";
const DASHBOARD_START = "2026-05-15";
const BOT_RE = /bot|crawler|spider|crawling|headless|preview|facebookexternalhit|slurp/i;

function todayKey() {
  return new Intl.DateTimeFormat("en-CA", { timeZone: TZ }).format(new Date());
}

function startOfWeek(dayStr) {
  const d = new Date(dayStr + "T00:00:00Z");
  const back = (d.getUTCDay() + 6) % 7;
  d.setUTCDate(d.getUTCDate() - back);
  return d.toISOString().slice(0, 10);
}

async function getStats(env, today) {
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

export async function handleStats(request, env, url) {
  const today = todayKey();

  if (url.pathname === "/api/hit" && request.method === "POST") {
    if (!isSameOrigin(request, url)) {
      return json({ error: "forbidden" }, { status: 403 });
    }
    const ua = request.headers.get("User-Agent") || "";
    if (!ua || BOT_RE.test(ua)) {
      return json(await getStats(env, today), { headers: { "cache-control": "no-store" } });
    }
    await env.DB.prepare(
      `INSERT INTO daily_views (day, views) VALUES (?1, 1)
       ON CONFLICT(day) DO UPDATE SET views = views + 1`,
    )
      .bind(today)
      .run();
    return json(await getStats(env, today), { headers: { "cache-control": "no-store" } });
  }

  if (url.pathname === "/api/stats" && request.method === "GET") {
    return json(await getStats(env, today), { headers: { "cache-control": "public, max-age=60" } });
  }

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
