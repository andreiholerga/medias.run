const CANONICAL_ORIGIN = "https://medias.run";

const STATIC_ROUTES = [
  { path: "/", changefreq: "weekly", priority: "1.0" },
  { path: "/alergari", changefreq: "monthly", priority: "0.9" },
  { path: "/summertrails", changefreq: "weekly", priority: "0.9" },
  { path: "/galerie", changefreq: "weekly", priority: "0.9" },
  { path: "/bursele-specialistilor", changefreq: "monthly", priority: "0.9" },
  { path: "/parteneriat", changefreq: "monthly", priority: "0.9" },
  { path: "/articole", changefreq: "weekly", priority: "0.9" },
  { path: "/coffeerun", changefreq: "monthly", priority: "0.8" },
  { path: "/autism24h", changefreq: "monthly", priority: "0.8" },
  { path: "/provocare", changefreq: "monthly", priority: "0.7" },
  { path: "/faq", changefreq: "monthly", priority: "0.7" },
  { path: "/coffeerun2", changefreq: "yearly", priority: "0.6" },
  { path: "/coffeerunandwine", changefreq: "yearly", priority: "0.6" },
  { path: "/politica-confidentialitate", changefreq: "yearly", priority: "0.3" },
];

function escapeXml(str) {
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

function toIsoDate(value) {
  if (!value) return null;
  const s = String(value).trim();
  const match = s.match(/^(\d{4}-\d{2}-\d{2})/);
  return match ? match[1] : null;
}

function isPreviewHost(hostname) {
  return hostname.endsWith(".workers.dev") || hostname.endsWith(".pages.dev");
}

function buildUrlEntry({ loc, lastmod, changefreq, priority }) {
  const lines = [`  <url>`, `    <loc>${escapeXml(loc)}</loc>`];
  if (lastmod) lines.push(`    <lastmod>${escapeXml(lastmod)}</lastmod>`);
  if (changefreq) lines.push(`    <changefreq>${escapeXml(changefreq)}</changefreq>`);
  if (priority) lines.push(`    <priority>${escapeXml(priority)}</priority>`);
  lines.push(`  </url>`);
  return lines.join("\n");
}

export async function handleSeo(request, env, url) {
  if (request.method !== "GET" && request.method !== "HEAD") {
    return null;
  }

  if (url.pathname === "/robots.txt") {
    const body = isPreviewHost(url.hostname)
      ? "User-agent: *\nDisallow: /\n"
      : [
          "User-agent: *",
          "Allow: /",
          "Disallow: /admin",
          "Disallow: /statistici",
          "Disallow: /api/",
          "",
          `Sitemap: ${CANONICAL_ORIGIN}/sitemap.xml`,
          "",
        ].join("\n");

    return new Response(body, {
      headers: {
        "content-type": "text/plain; charset=utf-8",
        "cache-control": "public, max-age=3600",
      },
    });
  }

  if (url.pathname === "/sitemap.xml") {
    const origin =
      url.hostname === "localhost" || url.hostname === "127.0.0.1"
        ? url.origin
        : CANONICAL_ORIGIN;

    let articleRows = [];
    let raceRows = [];
    let albumRows = [];

    if (env.DB) {
      try {
        const [articlesRes, racesRes] = await Promise.all([
          env.DB.prepare(
            `SELECT slug, published_at, updated_at
             FROM articles
             WHERE status = 'published'
             ORDER BY published_at DESC, id DESC`,
          ).all(),
          env.DB.prepare(
            `SELECT slug, event_date, updated_at
             FROM races
             WHERE status = 'published'
             ORDER BY event_date DESC, id DESC`,
          ).all(),
        ]);
        articleRows = articlesRes?.results || [];
        raceRows = racesRes?.results || [];
      } catch {
        // Fallback gracefully to static routes if tables aren't initialized yet
      }

      try {
        const albumsRes = await env.DB.prepare(
          `SELECT slug, event_date, updated_at
           FROM gallery_albums
           WHERE status = 'published' AND COALESCE(is_private, 0) = 0
           ORDER BY event_date DESC, id DESC`,
        ).all();
        albumRows = albumsRes?.results || [];
      } catch {
        // Gallery table may not be migrated yet
      }
    }

    const latestArticleDate = toIsoDate(articleRows[0]?.updated_at || articleRows[0]?.published_at);
    const latestRaceDate = toIsoDate(raceRows[0]?.updated_at);
    const latestAlbumDate = toIsoDate(albumRows[0]?.updated_at || albumRows[0]?.event_date);
    const latestContentDate =
      [latestArticleDate, latestRaceDate, latestAlbumDate].filter(Boolean).sort().pop() || null;

    const entries = STATIC_ROUTES.map((r) => {
      let lastmod = null;
      if (r.path === "/") lastmod = latestContentDate;
      if (r.path === "/articole") lastmod = latestArticleDate;
      if (r.path === "/galerie") lastmod = latestAlbumDate;
      return buildUrlEntry({
        loc: `${origin}${r.path}`,
        lastmod,
        changefreq: r.changefreq,
        priority: r.priority,
      });
    });

    for (const a of articleRows) {
      entries.push(
        buildUrlEntry({
          loc: `${origin}/articole/${encodeURIComponent(a.slug)}`,
          lastmod: toIsoDate(a.updated_at) || toIsoDate(a.published_at),
          changefreq: "monthly",
          priority: "0.7",
        }),
      );
    }

    for (const r of raceRows) {
      entries.push(
        buildUrlEntry({
          loc: `${origin}/concurs/${encodeURIComponent(r.slug)}`,
          lastmod: toIsoDate(r.updated_at),
          changefreq: "weekly",
          priority: "0.8",
        }),
      );
    }

    for (const alb of albumRows) {
      entries.push(
        buildUrlEntry({
          loc: `${origin}/galerie/${encodeURIComponent(alb.slug)}`,
          lastmod: toIsoDate(alb.updated_at) || toIsoDate(alb.event_date),
          changefreq: "monthly",
          priority: "0.7",
        }),
      );
    }

    const xml = [
      '<?xml version="1.0" encoding="UTF-8"?>',
      '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
      ...entries,
      "</urlset>",
      "",
    ].join("\n");

    return new Response(xml, {
      headers: {
        "content-type": "application/xml; charset=utf-8",
        "cache-control": "public, max-age=3600",
      },
    });
  }

  return null;
}
