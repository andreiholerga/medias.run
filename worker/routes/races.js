import { isAuthorized } from "../lib/auth.js";
import { isSameOrigin, json, readJsonBody, sanitizeUrl, slugify } from "../lib/response.js";

function normalizeRaceInput(body) {
  const status = body?.status === "published" ? "published" : "draft";
  const title = String(body?.title || "").trim();
  if (!title) throw Object.assign(new Error("Titlul concursului este obligatoriu."), { status: 400 });

  const slug = slugify(body?.slug || title);
  if (!slug) throw Object.assign(new Error("Slug invalid."), { status: 400 });

  const event_date = String(body?.event_date || "").trim();
  if (status === "published" && !event_date) {
    throw Object.assign(new Error("Data concursului este obligatorie pentru publicare."), {
      status: 400,
    });
  }

  const routes = Array.isArray(body?.routes)
    ? body.routes
        .map((r, idx) => ({
          name: String(r?.name || "").trim(),
          distance_km:
            r?.distance_km === "" || r?.distance_km === null || r?.distance_km === undefined
              ? null
              : Number(r.distance_km),
          elevation_m:
            r?.elevation_m === "" || r?.elevation_m === null || r?.elevation_m === undefined
              ? null
              : Math.round(Number(r.elevation_m)),
          surface: String(r?.surface || "trail").trim() || "trail",
          description: String(r?.description || "").trim(),
          gpx_url: sanitizeUrl(r?.gpx_url, { fieldName: "URL fișier GPX" }),
          sort_order: idx,
        }))
        .filter((r) => r.name && r.gpx_url)
    : [];

  return {
    slug,
    title,
    eyebrow: String(body?.eyebrow || "Mediaș").trim() || "Mediaș",
    event_date,
    date_label: String(body?.date_label || "").trim(),
    location: String(body?.location || "").trim(),
    location_url: sanitizeUrl(body?.location_url, { fieldName: "Link locație" }),
    summary: String(body?.summary || "").trim(),
    description: String(body?.description || "").trim(),
    rules: String(body?.rules || "").trim(),
    rules_pdf_url: sanitizeUrl(body?.rules_pdf_url, { fieldName: "Link regulament PDF" }),
    register_url: sanitizeUrl(body?.register_url, { fieldName: "Link înscriere" }),
    cover_url: sanitizeUrl(body?.cover_url, { fieldName: "Imagine copertă" }),
    accent_color: /^#[0-9a-fA-F]{6}$/.test(body?.accent_color || "")
      ? body.accent_color
      : "#C7361F",
    status,
    routes,
  };
}

async function attachRoutes(env, races) {
  if (!races.length) return [];
  const ids = races.map((r) => r.id);
  const placeholders = ids.map(() => "?").join(",");
  const { results: routeRows } = await env.DB.prepare(
    `SELECT * FROM race_routes WHERE race_id IN (${placeholders}) ORDER BY sort_order ASC, id ASC`,
  )
    .bind(...ids)
    .all();

  const byRace = new Map();
  for (const rt of routeRows) {
    if (!byRace.has(rt.race_id)) byRace.set(rt.race_id, []);
    byRace.get(rt.race_id).push(rt);
  }
  return races.map((r) => ({ ...r, routes: byRace.get(r.id) || [] }));
}

async function replaceRaceRoutes(env, raceId, routes) {
  const stmts = [env.DB.prepare(`DELETE FROM race_routes WHERE race_id = ?1`).bind(raceId)];
  for (const r of routes) {
    stmts.push(
      env.DB.prepare(
        `INSERT INTO race_routes (race_id, name, distance_km, elevation_m, surface, description, gpx_url, sort_order)
         VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8)`,
      ).bind(
        raceId,
        r.name,
        Number.isFinite(r.distance_km) ? r.distance_km : null,
        Number.isFinite(r.elevation_m) ? r.elevation_m : null,
        r.surface,
        r.description,
        r.gpx_url,
        r.sort_order,
      ),
    );
  }
  await env.DB.batch(stmts);
}

export async function handleRaces(request, env, url) {
  const { pathname } = url;

  // PUBLIC: List published races
  if (pathname === "/api/races" && request.method === "GET") {
    const { results } = await env.DB.prepare(
      `SELECT id, slug, title, eyebrow, event_date, date_label, location, summary, cover_url, accent_color, register_url
       FROM races WHERE status = 'published'
       ORDER BY event_date DESC, id DESC LIMIT 50`,
    ).all();
    return json({ items: results }, { headers: { "cache-control": "public, max-age=60" } });
  }

  // PUBLIC: Single published race + routes
  const publicMatch = pathname.match(/^\/api\/races\/([^/]+)$/);
  if (publicMatch && request.method === "GET") {
    const slug = decodeURIComponent(publicMatch[1]);
    const race = await env.DB.prepare(
      `SELECT * FROM races WHERE slug = ?1 AND status = 'published'`,
    )
      .bind(slug)
      .first();
    if (!race) return json({ error: "Concursul nu a fost găsit." }, { status: 404 });
    const [full] = await attachRoutes(env, [race]);
    return json({ item: full }, { headers: { "cache-control": "public, max-age=60" } });
  }

  // ADMIN ROUTES
  if (pathname === "/api/admin/races" || pathname.startsWith("/api/admin/races/")) {
    if (!(await isAuthorized(request, env))) {
      return json({ error: "Neautorizat." }, { status: 401, headers: { "cache-control": "no-store" } });
    }
    if (request.method !== "GET" && !isSameOrigin(request, url, { requireOrigin: true })) {
      return json({ error: "forbidden" }, { status: 403 });
    }

    if (pathname === "/api/admin/races" && request.method === "GET") {
      const { results } = await env.DB.prepare(
        `SELECT * FROM races ORDER BY event_date DESC, id DESC`,
      ).all();
      const items = await attachRoutes(env, results);
      return json({ items }, { headers: { "cache-control": "private, no-store" } });
    }

    if (pathname === "/api/admin/races" && request.method === "POST") {
      const data = normalizeRaceInput(await readJsonBody(request));
      try {
        const created = await env.DB.prepare(
          `INSERT INTO races (
             slug, title, eyebrow, event_date, date_label, location, location_url,
             summary, description, rules, rules_pdf_url, register_url, cover_url, accent_color, status
           ) VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8, ?9, ?10, ?11, ?12, ?13, ?14, ?15)
           RETURNING *`,
        )
          .bind(
            data.slug,
            data.title,
            data.eyebrow,
            data.event_date,
            data.date_label,
            data.location,
            data.location_url,
            data.summary,
            data.description,
            data.rules,
            data.rules_pdf_url,
            data.register_url,
            data.cover_url,
            data.accent_color,
            data.status,
          )
          .first();

        await replaceRaceRoutes(env, created.id, data.routes);
        const [full] = await attachRoutes(env, [created]);
        return json({ item: full }, { status: 201, headers: { "cache-control": "no-store" } });
      } catch (err) {
        if (String(err?.message || "").includes("UNIQUE")) {
          return json({ error: "Există deja un concurs cu acest slug." }, { status: 409 });
        }
        throw err;
      }
    }

    const adminIdMatch = pathname.match(/^\/api\/admin\/races\/(\d+)$/);
    if (adminIdMatch) {
      const id = Number(adminIdMatch[1]);

      if (request.method === "PUT") {
        const data = normalizeRaceInput(await readJsonBody(request));
        try {
          const updated = await env.DB.prepare(
            `UPDATE races
             SET slug = ?1, title = ?2, eyebrow = ?3, event_date = ?4, date_label = ?5,
                 location = ?6, location_url = ?7, summary = ?8, description = ?9,
                 rules = ?10, rules_pdf_url = ?11, register_url = ?12, cover_url = ?13,
                 accent_color = ?14, status = ?15, updated_at = datetime('now')
             WHERE id = ?16
             RETURNING *`,
          )
            .bind(
              data.slug,
              data.title,
              data.eyebrow,
              data.event_date,
              data.date_label,
              data.location,
              data.location_url,
              data.summary,
              data.description,
              data.rules,
              data.rules_pdf_url,
              data.register_url,
              data.cover_url,
              data.accent_color,
              data.status,
              id,
            )
            .first();

          if (!updated) return json({ error: "Concurs inexistent." }, { status: 404 });
          await replaceRaceRoutes(env, id, data.routes);
          const [full] = await attachRoutes(env, [updated]);
          return json({ item: full }, { headers: { "cache-control": "no-store" } });
        } catch (err) {
          if (String(err?.message || "").includes("UNIQUE")) {
            return json({ error: "Există deja un concurs cu acest slug." }, { status: 409 });
          }
          throw err;
        }
      }

      if (request.method === "DELETE") {
        await env.DB.batch([
          env.DB.prepare(`DELETE FROM race_routes WHERE race_id = ?1`).bind(id),
          env.DB.prepare(`DELETE FROM races WHERE id = ?1`).bind(id),
        ]);
        return json({ deleted: true }, { headers: { "cache-control": "no-store" } });
      }
    }
  }

  return null;
}
