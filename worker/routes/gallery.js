import { isAuthorized } from "../lib/auth.js";
import { isSameOrigin, json, readJsonBody, sanitizeUrl, slugify } from "../lib/response.js";
import { deleteMediaKeys, saveGalleryImage } from "../lib/storage.js";

const enc = new TextEncoder();

async function verifyAccessCode(given, expected) {
  if (!expected) return true;
  if (!given) return false;
  const [a, b] = await Promise.all([
    crypto.subtle.digest("SHA-256", enc.encode(String(given))),
    crypto.subtle.digest("SHA-256", enc.encode(String(expected))),
  ]);
  return crypto.subtle.timingSafeEqual(a, b);
}

const ALLOWED_POSITIONS = new Set([
  "top-left",
  "top-center",
  "top-right",
  "bottom-left",
  "bottom-center",
  "bottom-right",
]);

function parseLogoIds(raw) {
  let arr = [];
  if (Array.isArray(raw)) {
    arr = raw;
  } else if (typeof raw === "string") {
    try {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) arr = parsed;
    } catch {}
  }
  const seen = new Set();
  const out = [];
  for (const v of arr) {
    const n = Number(v);
    if (Number.isInteger(n) && n > 0 && !seen.has(n)) {
      seen.add(n);
      out.push(n);
    }
  }
  return out;
}

function hydrateAlbum(row) {
  if (!row) return null;
  return {
    ...row,
    category: row.category === "weekly" ? "weekly" : "events",
    is_private: Boolean(row.is_private),
    access_code: row.access_code || "",
    watermark_logo_ids: parseLogoIds(row.watermark_logo_ids),
  };
}

function normalizeAlbumInput(body) {
  const status = body?.status === "published" ? "published" : "draft";
  const category = body?.category === "weekly" ? "weekly" : "events";
  const is_private = body?.is_private ? 1 : 0;
  const access_code = is_private ? String(body?.access_code || "").trim().slice(0, 80) : "";
  const title = String(body?.title || "").trim();
  if (!title) {
    throw Object.assign(new Error("Titlul albumului este obligatoriu."), { status: 400 });
  }
  const slug = slugify(body?.slug || title);
  if (!slug) {
    throw Object.assign(new Error("Slug invalid."), { status: 400 });
  }

  const description = String(body?.description || "").trim().slice(0, 1000);
  const event_date = String(body?.event_date || "").trim().slice(0, 20);
  const cover_url = sanitizeUrl(body?.cover_url, { fieldName: "Copertă album" });
  const cover_r2_key = String(body?.cover_r2_key || "").trim().slice(0, 200);

  const pos = String(body?.watermark_position || "bottom-right").trim();
  const watermark_position = ALLOWED_POSITIONS.has(pos) ? pos : "bottom-right";
  const watermark_logo_ids = JSON.stringify(parseLogoIds(body?.watermark_logo_ids));

  const rawScale = Number(body?.watermark_scale);
  const watermark_scale = Number.isFinite(rawScale)
    ? Math.min(0.22, Math.max(0.04, rawScale))
    : 0.09;

  const rawOpacity = Number(body?.watermark_opacity);
  const watermark_opacity = Number.isFinite(rawOpacity)
    ? Math.min(1, Math.max(0.2, rawOpacity))
    : 0.92;

  return {
    slug,
    title,
    description,
    event_date,
    cover_url,
    cover_r2_key,
    watermark_position,
    watermark_logo_ids,
    watermark_scale,
    watermark_opacity,
    status,
    category,
    is_private,
    access_code,
  };
}

function cleanFilename(raw) {
  const base = String(raw || "foto.jpg")
    .trim()
    .replace(/[\\/:*?"<>|]+/g, "_")
    .slice(0, 120);
  return base || "foto.jpg";
}

export async function handleGallery(request, env, url) {
  const { pathname } = url;

  // =========================================================================
  // PUBLIC ENDPOINTS
  // =========================================================================
  if (pathname === "/api/gallery/albums" && request.method === "GET") {
    try {
      const { results } = await env.DB.prepare(
        `SELECT a.id, a.slug, a.title, a.description, a.event_date, a.cover_url,
                COALESCE(a.category, 'events') AS category, a.created_at, a.updated_at,
                (SELECT COUNT(*) FROM gallery_photos p WHERE p.album_id = a.id) AS photo_count
         FROM gallery_albums a
         WHERE a.status = 'published' AND COALESCE(a.is_private, 0) = 0
         ORDER BY CASE WHEN a.event_date != '' THEN a.event_date ELSE substr(a.created_at, 1, 10) END DESC, a.id DESC
         LIMIT 100`,
      ).all();
      return json({ items: results || [] }, { headers: { "cache-control": "public, max-age=60" } });
    } catch (err) {
      if (String(err?.message || "").includes("no such table")) {
        return json({ items: [] }, { headers: { "cache-control": "public, max-age=30" } });
      }
      throw err;
    }
  }

  const unlockMatch = pathname.match(/^\/api\/gallery\/albums\/([^/]+)\/unlock$/);
  if (unlockMatch && request.method === "POST") {
    if (!isSameOrigin(request, url, { requireOrigin: true })) {
      return json({ error: "forbidden" }, { status: 403, headers: { "cache-control": "no-store" } });
    }
    const slug = decodeURIComponent(unlockMatch[1]).toLowerCase();
    const body = await readJsonBody(request, 2048);
    const album = await env.DB.prepare(
      `SELECT id, slug, title, description, event_date, cover_url, COALESCE(category, 'events') AS category,
              is_private, access_code, created_at, updated_at
       FROM gallery_albums
       WHERE slug = ?1 AND status = 'published'`,
    )
      .bind(slug)
      .first();
    if (!album) {
      return json({ error: "Albumul nu a fost găsit." }, { status: 404, headers: { "cache-control": "no-store" } });
    }
    const expected = album.is_private ? album.access_code || "" : "";
    const ok = await verifyAccessCode(body?.code, expected);
    if (!ok) {
      return json({ error: "Parolă incorectă." }, { status: 401, headers: { "cache-control": "no-store" } });
    }
    const { results: photos } = await env.DB.prepare(
      `SELECT id, filename, webp_url, original_url, width, height, original_size, sort_order
       FROM gallery_photos
       WHERE album_id = ?1
       ORDER BY sort_order ASC, id ASC`,
    )
      .bind(album.id)
      .all();
    const { access_code: _hidden, ...publicAlbum } = album;
    return json(
      {
        locked: false,
        item: {
          ...publicAlbum,
          is_private: Boolean(album.is_private),
          photo_count: (photos || []).length,
          photos: photos || [],
        },
      },
      { headers: { "cache-control": "private, no-store" } },
    );
  }

  const publicAlbumMatch = pathname.match(/^\/api\/gallery\/albums\/([^/]+)$/);
  if (publicAlbumMatch && request.method === "GET") {
    const slug = decodeURIComponent(publicAlbumMatch[1]).toLowerCase();
    try {
      const album = await env.DB.prepare(
        `SELECT id, slug, title, description, event_date, cover_url, COALESCE(category, 'events') AS category,
                is_private, access_code, created_at, updated_at
         FROM gallery_albums
         WHERE slug = ?1 AND status = 'published'`,
      )
        .bind(slug)
        .first();
      if (!album) {
        return json({ error: "Albumul nu a fost găsit." }, { status: 404 });
      }
      const isPrivate = Boolean(album.is_private);
      const expectedCode = isPrivate ? album.access_code || "" : "";
      const { access_code: _hidden, ...safeAlbum } = album;

      if (expectedCode) {
        const countRow = await env.DB.prepare(
          "SELECT COUNT(*) AS c FROM gallery_photos WHERE album_id = ?1",
        )
          .bind(album.id)
          .first();
        return json(
          {
            locked: true,
            item: {
              ...safeAlbum,
              is_private: true,
              photo_count: Number(countRow?.c || 0),
              photos: [],
            },
          },
          { headers: { "cache-control": "private, no-store" } },
        );
      }

      const { results: photos } = await env.DB.prepare(
        `SELECT id, filename, webp_url, original_url, width, height, original_size, sort_order
         FROM gallery_photos
         WHERE album_id = ?1
         ORDER BY sort_order ASC, id ASC`,
      )
        .bind(album.id)
        .all();
      return json(
        {
          locked: false,
          item: {
            ...safeAlbum,
            is_private: isPrivate,
            photo_count: (photos || []).length,
            photos: photos || [],
          },
        },
        { headers: { "cache-control": isPrivate ? "private, no-store" : "public, max-age=60" } },
      );
    } catch (err) {
      if (String(err?.message || "").includes("no such table")) {
        return json({ error: "Albumul nu a fost găsit." }, { status: 404 });
      }
      throw err;
    }
  }

  // =========================================================================
  // ADMIN ENDPOINTS
  // =========================================================================
  if (pathname === "/api/admin/gallery" || pathname.startsWith("/api/admin/gallery/")) {
    if (!(await isAuthorized(request, env))) {
      return json({ error: "Neautorizat." }, { status: 401, headers: { "cache-control": "no-store" } });
    }
    if (request.method !== "GET" && !isSameOrigin(request, url, { requireOrigin: true })) {
      return json({ error: "forbidden" }, { status: 403, headers: { "cache-control": "no-store" } });
    }

    // --- PRESET LOGOS ---
    if (pathname === "/api/admin/gallery/logos" && request.method === "GET") {
      const { results } = await env.DB.prepare(
        `SELECT id, name, image_url, r2_key, width, height, created_at
         FROM gallery_logos ORDER BY id DESC`,
      ).all();
      return json({ items: results || [] }, { headers: { "cache-control": "private, no-store" } });
    }

    if (pathname === "/api/admin/gallery/logos" && request.method === "POST") {
      const form = await request.formData();
      const file = form.get("file");
      const rawName = String(form.get("name") || "").trim();
      const name = rawName || String(file?.name || "Siglă").replace(/\.[^.]+$/, "").slice(0, 80);
      const width = Number(form.get("width")) || null;
      const height = Number(form.get("height")) || null;

      const saved = await saveGalleryImage(env, { file, folder: "gallery/logos" });
      const created = await env.DB.prepare(
        `INSERT INTO gallery_logos (name, image_url, r2_key, width, height)
         VALUES (?1, ?2, ?3, ?4, ?5)
         RETURNING *`,
      )
        .bind(name.slice(0, 80), saved.url, saved.key, width, height)
        .first();
      return json({ item: created }, { status: 201, headers: { "cache-control": "no-store" } });
    }

    const logoIdMatch = pathname.match(/^\/api\/admin\/gallery\/logos\/(\d+)$/);
    if (logoIdMatch && request.method === "DELETE") {
      const id = Number(logoIdMatch[1]);
      const existing = await env.DB.prepare("SELECT r2_key FROM gallery_logos WHERE id = ?1")
        .bind(id)
        .first();
      if (!existing) return json({ error: "Siglă inexistentă." }, { status: 404 });

      await env.DB.prepare("DELETE FROM gallery_logos WHERE id = ?1").bind(id).run();

      // Remove this logo id from any albums referencing it
      const { results: albums } = await env.DB.prepare(
        "SELECT id, watermark_logo_ids FROM gallery_albums",
      ).all();
      for (const a of albums || []) {
        const ids = parseLogoIds(a.watermark_logo_ids);
        if (ids.includes(id)) {
          const next = JSON.stringify(ids.filter((x) => x !== id));
          await env.DB.prepare("UPDATE gallery_albums SET watermark_logo_ids = ?1 WHERE id = ?2")
            .bind(next, a.id)
            .run();
        }
      }

      await deleteMediaKeys(env, [existing.r2_key]);
      return json({ deleted: true }, { headers: { "cache-control": "no-store" } });
    }

    // --- ALBUMS ---
    if (pathname === "/api/admin/gallery/albums" && request.method === "GET") {
      const { results } = await env.DB.prepare(
        `SELECT a.*,
                (SELECT COUNT(*) FROM gallery_photos p WHERE p.album_id = a.id) AS photo_count
         FROM gallery_albums a
         ORDER BY CASE WHEN a.event_date != '' THEN a.event_date ELSE substr(a.created_at, 1, 10) END DESC, a.id DESC`,
      ).all();
      return json(
        { items: (results || []).map(hydrateAlbum) },
        { headers: { "cache-control": "private, no-store" } },
      );
    }

    if (pathname === "/api/admin/gallery/albums" && request.method === "POST") {
      const data = normalizeAlbumInput(await readJsonBody(request));
      try {
        const created = await env.DB.prepare(
          `INSERT INTO gallery_albums (
             slug, title, description, event_date, cover_url, cover_r2_key,
             watermark_position, watermark_logo_ids, watermark_scale, watermark_opacity,
             status, category, is_private, access_code
           ) VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8, ?9, ?10, ?11, ?12, ?13, ?14)
           RETURNING *`,
        )
          .bind(
            data.slug,
            data.title,
            data.description,
            data.event_date,
            data.cover_url,
            data.cover_r2_key,
            data.watermark_position,
            data.watermark_logo_ids,
            data.watermark_scale,
            data.watermark_opacity,
            data.status,
            data.category,
            data.is_private,
            data.access_code,
          )
          .first();
        return json(
          { item: { ...hydrateAlbum(created), photo_count: 0, photos: [] } },
          { status: 201, headers: { "cache-control": "no-store" } },
        );
      } catch (err) {
        if (String(err?.message || "").includes("UNIQUE")) {
          return json({ error: "Există deja un album cu acest slug." }, { status: 409 });
        }
        throw err;
      }
    }

    const albumIdMatch = pathname.match(/^\/api\/admin\/gallery\/albums\/(\d+)$/);
    if (albumIdMatch) {
      const id = Number(albumIdMatch[1]);

      if (request.method === "GET") {
        const album = await env.DB.prepare("SELECT * FROM gallery_albums WHERE id = ?1")
          .bind(id)
          .first();
        if (!album) return json({ error: "Album inexistent." }, { status: 404 });
        const { results: photos } = await env.DB.prepare(
          `SELECT * FROM gallery_photos WHERE album_id = ?1 ORDER BY sort_order ASC, id ASC`,
        )
          .bind(id)
          .all();
        return json(
          { item: { ...hydrateAlbum(album), photo_count: (photos || []).length, photos: photos || [] } },
          { headers: { "cache-control": "private, no-store" } },
        );
      }

      if (request.method === "PUT") {
        const data = normalizeAlbumInput(await readJsonBody(request));
        try {
          const updated = await env.DB.prepare(
            `UPDATE gallery_albums
             SET slug = ?1, title = ?2, description = ?3, event_date = ?4,
                 cover_url = ?5, cover_r2_key = ?6,
                 watermark_position = ?7, watermark_logo_ids = ?8,
                 watermark_scale = ?9, watermark_opacity = ?10,
                 status = ?11, category = ?12, is_private = ?13, access_code = ?14, updated_at = datetime('now')
             WHERE id = ?15
             RETURNING *`,
          )
            .bind(
              data.slug,
              data.title,
              data.description,
              data.event_date,
              data.cover_url,
              data.cover_r2_key,
              data.watermark_position,
              data.watermark_logo_ids,
              data.watermark_scale,
              data.watermark_opacity,
              data.status,
              data.category,
              data.is_private,
              data.access_code,
              id,
            )
            .first();
          if (!updated) return json({ error: "Album inexistent." }, { status: 404 });
          return json({ item: hydrateAlbum(updated) }, { headers: { "cache-control": "no-store" } });
        } catch (err) {
          if (String(err?.message || "").includes("UNIQUE")) {
            return json({ error: "Există deja un album cu acest slug." }, { status: 409 });
          }
          throw err;
        }
      }

      if (request.method === "DELETE") {
        const album = await env.DB.prepare("SELECT cover_r2_key FROM gallery_albums WHERE id = ?1")
          .bind(id)
          .first();
        if (!album) return json({ error: "Album inexistent." }, { status: 404 });

        const { results: photos } = await env.DB.prepare(
          "SELECT webp_r2_key, original_r2_key FROM gallery_photos WHERE album_id = ?1",
        )
          .bind(id)
          .all();

        const keysToDelete = [];
        if (album.cover_r2_key) keysToDelete.push(album.cover_r2_key);
        for (const p of photos || []) {
          if (p.webp_r2_key) keysToDelete.push(p.webp_r2_key);
          if (p.original_r2_key) keysToDelete.push(p.original_r2_key);
        }

        await env.DB.batch([
          env.DB.prepare("DELETE FROM gallery_photos WHERE album_id = ?1").bind(id),
          env.DB.prepare("DELETE FROM gallery_albums WHERE id = ?1").bind(id),
        ]);
        await deleteMediaKeys(env, keysToDelete);
        return json({ deleted: true }, { headers: { "cache-control": "no-store" } });
      }
    }

    // --- UPLOAD PHOTO PAIR (WEBP + 4K ORIGINAL) TO ALBUM ---
    const albumPhotosMatch = pathname.match(/^\/api\/admin\/gallery\/albums\/(\d+)\/photos$/);
    if (albumPhotosMatch && request.method === "POST") {
      const albumId = Number(albumPhotosMatch[1]);
      const album = await env.DB.prepare("SELECT id, cover_url FROM gallery_albums WHERE id = ?1")
        .bind(albumId)
        .first();
      if (!album) return json({ error: "Album inexistent." }, { status: 404 });

      const form = await request.formData();
      const webpFile = form.get("webp");
      const originalFile = form.get("original");
      const filename = cleanFilename(form.get("filename") || originalFile?.name || "foto.jpg");
      const width = Number(form.get("width")) || null;
      const height = Number(form.get("height")) || null;

      if (!webpFile || !originalFile) {
        return json(
          { error: "Lipsesc fișierele webp sau original pentru încărcare." },
          { status: 400, headers: { "cache-control": "no-store" } },
        );
      }

      const [savedWebp, savedOriginal] = await Promise.all([
        saveGalleryImage(env, { file: webpFile, folder: `gallery/a${albumId}/webp` }),
        saveGalleryImage(env, { file: originalFile, folder: `gallery/a${albumId}/orig` }),
      ]);

      try {
        const maxRow = await env.DB.prepare(
          "SELECT COALESCE(MAX(sort_order), -1) AS m FROM gallery_photos WHERE album_id = ?1",
        )
          .bind(albumId)
          .first();
        const sortOrder = Number(maxRow?.m ?? -1) + 1;

        const created = await env.DB.prepare(
          `INSERT INTO gallery_photos (
             album_id, filename, webp_url, webp_r2_key, original_url, original_r2_key,
             width, height, original_size, sort_order
           ) VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8, ?9, ?10)
           RETURNING *`,
        )
          .bind(
            albumId,
            filename,
            savedWebp.url,
            savedWebp.key,
            savedOriginal.url,
            savedOriginal.key,
            width,
            height,
            savedOriginal.size,
            sortOrder,
          )
          .first();

        // Auto-set album cover to the first uploaded photo if cover is empty
        if (!album.cover_url) {
          await env.DB.prepare(
            "UPDATE gallery_albums SET cover_url = ?1, updated_at = datetime('now') WHERE id = ?2",
          )
            .bind(savedWebp.url, albumId)
            .run();
        }

        return json({ item: created }, { status: 201, headers: { "cache-control": "no-store" } });
      } catch (err) {
        await deleteMediaKeys(env, [savedWebp.key, savedOriginal.key]);
        throw err;
      }
    }

    // --- BULK DELETE PHOTOS ---
    if (pathname === "/api/admin/gallery/photos/bulk-delete" && request.method === "POST") {
      const body = await readJsonBody(request);
      const ids = parseLogoIds(body?.ids);
      if (!ids.length) {
        return json({ deleted: 0 }, { headers: { "cache-control": "no-store" } });
      }
      const placeholders = ids.map(() => "?").join(",");
      const { results: photos } = await env.DB.prepare(
        `SELECT id, webp_r2_key, original_r2_key FROM gallery_photos WHERE id IN (${placeholders})`,
      )
        .bind(...ids)
        .all();

      const keys = [];
      for (const p of photos || []) {
        if (p.webp_r2_key) keys.push(p.webp_r2_key);
        if (p.original_r2_key) keys.push(p.original_r2_key);
      }

      await env.DB.prepare(`DELETE FROM gallery_photos WHERE id IN (${placeholders})`)
        .bind(...ids)
        .run();
      await deleteMediaKeys(env, keys);
      return json({ deleted: (photos || []).length }, { headers: { "cache-control": "no-store" } });
    }

    // --- DELETE SINGLE PHOTO ---
    const photoIdMatch = pathname.match(/^\/api\/admin\/gallery\/photos\/(\d+)$/);
    if (photoIdMatch && request.method === "DELETE") {
      const id = Number(photoIdMatch[1]);
      const photo = await env.DB.prepare(
        "SELECT webp_r2_key, original_r2_key FROM gallery_photos WHERE id = ?1",
      )
        .bind(id)
        .first();
      if (!photo) return json({ error: "Poză inexistentă." }, { status: 404 });

      await env.DB.prepare("DELETE FROM gallery_photos WHERE id = ?1").bind(id).run();
      await deleteMediaKeys(env, [photo.webp_r2_key, photo.original_r2_key]);
      return json({ deleted: true }, { headers: { "cache-control": "no-store" } });
    }
  }

  return null;
}
