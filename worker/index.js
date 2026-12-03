import { json } from "./lib/response.js";
import { handleStats } from "./routes/stats.js";
import { handleAuth } from "./routes/auth.js";
import { handleArticles } from "./routes/articles.js";
import { handleRaces } from "./routes/races.js";
import { handleUploads } from "./routes/uploads.js";
import { handleSeo } from "./routes/seo.js";
import { handleEdgeHtml } from "./routes/edgeHtml.js";

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);

    // Canonical redirect: www.medias.run -> medias.run
    if (url.hostname === "www.medias.run") {
      url.hostname = "medias.run";
      return Response.redirect(url.toString(), 301);
    }

    if (url.pathname === "/sitemap.xml" || url.pathname === "/robots.txt") {
      const seoRes = await handleSeo(request, env, url);
      if (seoRes) return seoRes;
    }

    if (!url.pathname.startsWith("/api/")) {
      const edgeRes = await handleEdgeHtml(request, env, url);
      if (edgeRes) return edgeRes;
      return env.ASSETS.fetch(request);
    }

    try {
      const handlers = [handleAuth, handleStats, handleUploads, handleArticles, handleRaces];
      for (const handler of handlers) {
        const res = await handler(request, env, url, ctx);
        if (res) return res;
      }
      return json({ error: "not found" }, { status: 404 });
    } catch (err) {
      const status = err?.status && err.status >= 400 && err.status < 600 ? err.status : 500;
      const message =
        status === 500 ? "Eroare internă de server." : err?.message || "Cerere invalidă.";
      return json({ error: message }, { status, headers: { "cache-control": "no-store" } });
    }
  },
};
