import { json } from "./lib/response.js";
import { handleStats } from "./routes/stats.js";
import { handleAuth } from "./routes/auth.js";
import { handleArticles } from "./routes/articles.js";
import { handleRaces } from "./routes/races.js";
import { handleGallery } from "./routes/gallery.js";
import { handleSettings } from "./routes/settings.js";
import { handleUploads } from "./routes/uploads.js";
import { handleSeo } from "./routes/seo.js";
import { handleEdgeHtml } from "./routes/edgeHtml.js";

const HTML_CSP = [
  "default-src 'self'",
  "script-src 'self' 'unsafe-inline' https://formular230.ro https://*.formular230.ro https://cronohub.ro https://static.cloudflareinsights.com",
  "style-src 'self' 'unsafe-inline' https://formular230.ro https://*.formular230.ro",
  "img-src 'self' data: blob: https:",
  "font-src 'self' data:",
  "connect-src 'self' https://formular230.ro https://*.formular230.ro https://cronohub.ro https://cloudflareinsights.com",
  "frame-src 'self' https://formular230.ro https://*.formular230.ro https://cronohub.ro https://www.youtube-nocookie.com https://www.youtube.com",
  "object-src 'none'",
  "base-uri 'self'",
  "frame-ancestors 'none'",
  "form-action 'self' https://formular230.ro https://*.formular230.ro",
].join("; ");

function withSecurityHeaders(res, url) {
  const headers = new Headers(res.headers);
  const ct = (headers.get("content-type") || "").toLowerCase();

  if (!headers.has("x-content-type-options")) {
    headers.set("x-content-type-options", "nosniff");
  }
  if (!headers.has("referrer-policy")) {
    headers.set("referrer-policy", "strict-origin-when-cross-origin");
  }
  if (!headers.has("permissions-policy")) {
    headers.set("permissions-policy", "camera=(), microphone=(), geolocation=()");
  }
  if (!headers.has("x-frame-options")) {
    headers.set("x-frame-options", "DENY");
  }
  if (url.protocol === "https:" && !headers.has("strict-transport-security")) {
    headers.set("strict-transport-security", "max-age=31536000; includeSubDomains");
  }
  if (!headers.has("content-security-policy")) {
    if (ct.includes("text/html")) {
      headers.set("content-security-policy", HTML_CSP);
    } else if (url.pathname.startsWith("/api/")) {
      headers.set("content-security-policy", "default-src 'none'; frame-ancestors 'none'");
    }
  }

  return new Response(res.body, {
    status: res.status,
    statusText: res.statusText,
    headers,
  });
}

const FORMULAR_230_URL = "https://formular230.ro/asociatia-binderbubi-run-hike";

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);

    if (url.hostname === "www.medias.run") {
      const target = new URL(url.pathname + url.search, "https://medias.run");
      return new Response(null, {
        status: 301,
        headers: {
          Location: target.toString(),
          "Cache-Control": "public, max-age=3600",
        },
      });
    }

    if (url.pathname === "/230" || url.pathname === "/230/") {
      return new Response(null, {
        status: 302,
        headers: {
          Location: FORMULAR_230_URL,
          "Cache-Control": "no-store",
        },
      });
    }

    if (url.pathname === "/doneaza" || url.pathname === "/doneaza/") {
      return new Response(null, {
        status: 302,
        headers: {
          Location: `${url.origin}/bursele-specialistilor`,
          "Cache-Control": "no-store",
        },
      });
    }

    if (url.pathname === "/statistici" || url.pathname === "/statistici/") {
      return new Response(null, {
        status: 302,
        headers: {
          Location: `${url.origin}/admin?tab=stats`,
          "Cache-Control": "no-store",
        },
      });
    }

    if (url.pathname === "/sitemap.xml" || url.pathname === "/robots.txt") {
      const seoRes = await handleSeo(request, env, url);
      if (seoRes) return withSecurityHeaders(seoRes, url);
    }

    if (!url.pathname.startsWith("/api/")) {
      const edgeRes = await handleEdgeHtml(request, env, url);
      if (edgeRes) return withSecurityHeaders(edgeRes, url);
      const assetRes = await env.ASSETS.fetch(request);
      return withSecurityHeaders(assetRes, url);
    }

    try {
      const handlers = [handleAuth, handleStats, handleUploads, handleArticles, handleRaces, handleGallery, handleSettings];
      for (const handler of handlers) {
        const res = await handler(request, env, url, ctx);
        if (res) return withSecurityHeaders(res, url);
      }
      return withSecurityHeaders(json({ error: "not found" }, { status: 404 }), url);
    } catch (err) {
      const status = err?.status && err.status >= 400 && err.status < 600 ? err.status : 500;
      const message =
        status === 500 ? "Eroare internă de server." : err?.message || "Cerere invalidă.";
      return withSecurityHeaders(
        json({ error: message }, { status, headers: { "cache-control": "no-store" } }),
        url,
      );
    }
  },
};
