import { isAuthorized } from "../lib/auth.js";
import { isSameOrigin, json, readJsonBody, slugify } from "../lib/response.js";

function normalizeArticleInput(body) {
  const status = body?.status === "published" ? "published" : "draft";
  const title = String(body?.title || "").trim();
  const content = String(body?.content || "").trim();
  if (!title) throw Object.assign(new Error("Titlul articolului este obligatoriu."), { status: 400 });
  if (status === "published" && !content) {
    throw Object.assign(new Error("Conținutul articolului este obligatoriu pentru publicare."), {
      status: 400,
    });
  }

  const slug = slugify(body?.slug || title);
  if (!slug) throw Object.assign(new Error("Slug invalid."), { status: 400 });

  const excerpt = String(body?.excerpt || "").trim();
  const cover_url = String(body?.cover_url || "").trim();
  const category = String(body?.category || "Noutăți").trim() || "Noutăți";
  const published_at =
    String(body?.published_at || "").trim() || new Date().toISOString().slice(0, 10);

  return { slug, title, excerpt, content, cover_url, category, published_at, status };
}

export async function handleArticles(request, env, url) {
  const { pathname } = url;

  // PUBLIC: List published articles
  if (pathname === "/api/articles" && request.method === "GET") {
    const q = (url.searchParams.get("q") || "").trim();
    const category = (url.searchParams.get("category") || "").trim();

    let sql = `SELECT id, slug, title, excerpt, cover_url, category, published_at, updated_at
               FROM articles WHERE status = 'published'`;
    const binds = [];

    if (category && category !== "Toate") {
      sql += ` AND category = ?`;
      binds.push(category);
    }
    if (q) {
      sql += ` AND (title LIKE ? OR excerpt LIKE ? OR content LIKE ?)`;
      const like = `%${q}%`;
      binds.push(like, like, like);
    }
    sql += ` ORDER BY published_at DESC, id DESC LIMIT 100`;

    const { results } = await env.DB.prepare(sql).bind(...binds).all();
    return json({ items: results }, { headers: { "cache-control": "public, max-age=60" } });
  }

  // PUBLIC: Single published article by slug
  const publicMatch = pathname.match(/^\/api\/articles\/([^/]+)$/);
  if (publicMatch && request.method === "GET") {
    const slug = decodeURIComponent(publicMatch[1]);
    const item = await env.DB.prepare(
      `SELECT id, slug, title, excerpt, content, cover_url, category, published_at, updated_at
       FROM articles WHERE slug = ?1 AND status = 'published'`,
    )
      .bind(slug)
      .first();
    if (!item) return json({ error: "Articolul nu a fost găsit." }, { status: 404 });
    return json({ item }, { headers: { "cache-control": "public, max-age=60" } });
  }

  // ADMIN ROUTES
  if (pathname === "/api/admin/articles" || pathname.startsWith("/api/admin/articles/")) {
    if (!(await isAuthorized(request, env))) {
      return json({ error: "Neautorizat." }, { status: 401, headers: { "cache-control": "no-store" } });
    }
    if (request.method !== "GET" && !isSameOrigin(request, url)) {
      return json({ error: "forbidden" }, { status: 403 });
    }

    if (pathname === "/api/admin/articles" && request.method === "GET") {
      const { results } = await env.DB.prepare(
        `SELECT * FROM articles ORDER BY published_at DESC, id DESC`,
      ).all();
      return json({ items: results }, { headers: { "cache-control": "private, no-store" } });
    }

    if (pathname === "/api/admin/articles" && request.method === "POST") {
      const data = normalizeArticleInput(await readJsonBody(request));
      try {
        const res = await env.DB.prepare(
          `INSERT INTO articles (slug, title, excerpt, content, cover_url, category, published_at, status)
           VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8)
           RETURNING *`,
        )
          .bind(
            data.slug,
            data.title,
            data.excerpt,
            data.content,
            data.cover_url,
            data.category,
            data.published_at,
            data.status,
          )
          .first();
        return json({ item: res }, { status: 201, headers: { "cache-control": "no-store" } });
      } catch (err) {
        if (String(err?.message || "").includes("UNIQUE")) {
          return json({ error: "Există deja un articol cu acest slug." }, { status: 409 });
        }
        throw err;
      }
    }

    const adminIdMatch = pathname.match(/^\/api\/admin\/articles\/(\d+)$/);
    if (adminIdMatch) {
      const id = Number(adminIdMatch[1]);

      if (request.method === "PUT") {
        const data = normalizeArticleInput(await readJsonBody(request));
        try {
          const res = await env.DB.prepare(
            `UPDATE articles
             SET slug = ?1, title = ?2, excerpt = ?3, content = ?4, cover_url = ?5,
                 category = ?6, published_at = ?7, status = ?8, updated_at = datetime('now')
             WHERE id = ?9
             RETURNING *`,
          )
            .bind(
              data.slug,
              data.title,
              data.excerpt,
              data.content,
              data.cover_url,
              data.category,
              data.published_at,
              data.status,
              id,
            )
            .first();
          if (!res) return json({ error: "Articol inexistent." }, { status: 404 });
          return json({ item: res }, { headers: { "cache-control": "no-store" } });
        } catch (err) {
          if (String(err?.message || "").includes("UNIQUE")) {
            return json({ error: "Există deja un articol cu acest slug." }, { status: 409 });
          }
          throw err;
        }
      }

      if (request.method === "DELETE") {
        await env.DB.prepare(`DELETE FROM articles WHERE id = ?1`).bind(id).run();
        return json({ deleted: true }, { headers: { "cache-control": "no-store" } });
      }
    }
  }

  return null;
}
