import { isAuthorized } from "../lib/auth.js";
import { isSameOrigin, json } from "../lib/response.js";
import { getMediaResponse, saveMedia } from "../lib/storage.js";

export async function handleUploads(request, env, url, ctx) {
  // PUBLIC: Serve uploaded image / GPX / PDF with Cloudflare Edge Cache (caches.default)
  if (url.pathname.startsWith("/api/media/") && (request.method === "GET" || request.method === "HEAD")) {
    const key = decodeURIComponent(url.pathname.slice("/api/media/".length));
    const download = url.searchParams.get("download") === "1";

    const cache = typeof caches !== "undefined" ? caches.default : null;
    const cacheKey = new Request(url.toString(), { method: "GET" });

    if (cache) {
      const cached = await cache.match(cacheKey);
      if (cached) return cached;
    }

    const res = await getMediaResponse(env, key, { download });
    if (cache && res.ok) {
      const putPromise = cache.put(cacheKey, res.clone());
      if (ctx?.waitUntil) ctx.waitUntil(putPromise);
    }
    return res;
  }

  // ADMIN: Upload image / GPX / PDF
  if (url.pathname === "/api/admin/upload" && request.method === "POST") {
    if (!(await isAuthorized(request, env))) {
      return json({ error: "Neautorizat." }, { status: 401, headers: { "cache-control": "no-store" } });
    }
    if (!isSameOrigin(request, url, { requireOrigin: true })) {
      return json({ error: "forbidden" }, { status: 403 });
    }

    const form = await request.formData();
    const file = form.get("file");
    const kind = String(form.get("kind") || "image");
    const saved = await saveMedia(env, { file, kind });

    return json(saved, { status: 201, headers: { "cache-control": "no-store" } });
  }

  return null;
}
