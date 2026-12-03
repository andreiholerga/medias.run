function escapeAttr(str = "") {
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/"/g, "&quot;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

function escapeHtml(str = "") {
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

function safeInlineJson(obj) {
  return JSON.stringify(obj)
    .replace(/</g, "\\u003c")
    .replace(/>/g, "\\u003e")
    .replace(/&/g, "\\u0026")
    .replace(/\u2028/g, "\\u2028")
    .replace(/\u2029/g, "\\u2029");
}

function toAbsoluteUrl(maybePath, origin) {
  if (!maybePath) return "";
  if (/^https?:\/\//i.test(maybePath)) return maybePath;
  return `${origin}${maybePath.startsWith("/") ? "" : "/"}${maybePath}`;
}

const STATIC_PRELOADS = {
  "/": [
    `<link rel="preload" as="image" href="/images/hero1-800.webp" imagesrcset="/images/hero1-800.webp 800w, /images/hero1.webp 1600w" imagesizes="100vw" fetchpriority="high" />`,
    `<link rel="preload" as="image" href="/images/evenimente/summertrails1-800.webp" imagesrcset="/images/evenimente/summertrails1-800.webp 800w, /images/evenimente/summertrails1.webp 1600w" imagesizes="(max-width: 768px) 300px, 480px" fetchpriority="high" />`,
  ],
  "/coffeerun": [
    `<link rel="preload" as="image" href="/images/evenimente/coffeerun6dec-800.webp" imagesrcset="/images/evenimente/coffeerun6dec-800.webp 800w, /images/evenimente/coffeerun6dec.webp 1600w" imagesizes="100vw" fetchpriority="high" />`,
  ],
  "/summertrails": [
    `<link rel="preload" as="image" href="/images/evenimente/summertrails1-800.webp" imagesrcset="/images/evenimente/summertrails1-800.webp 800w, /images/evenimente/summertrails1.webp 1600w" imagesizes="(max-width: 768px) 100vw, 66vw" fetchpriority="high" />`,
  ],
  "/mst": [
    `<link rel="preload" as="image" href="/images/evenimente/summertrails1-800.webp" imagesrcset="/images/evenimente/summertrails1-800.webp 800w, /images/evenimente/summertrails1.webp 1600w" imagesizes="(max-width: 768px) 100vw, 66vw" fetchpriority="high" />`,
  ],
};

async function fetchInitialData(pathname, env) {
  if (!env.DB) return null;

  const articleMatch = pathname.match(/^\/articole\/([^/]+)$/);
  if (articleMatch) {
    const slug = decodeURIComponent(articleMatch[1]);
    try {
      const item = await env.DB.prepare(
        `SELECT id, slug, title, excerpt, content, cover_url, category, published_at, updated_at
         FROM articles WHERE slug = ?1 AND status = 'published'`,
      )
        .bind(slug)
        .first();
      if (!item) return null;
      return {
        type: "article",
        slug,
        item,
        title: `${item.title} | Binderbubi Run & Hike`,
        description: item.excerpt || item.title,
        coverUrl: item.cover_url || "",
      };
    } catch {
      return null;
    }
  }

  const raceMatch = pathname.match(/^\/concurs\/([^/]+)$/);
  if (raceMatch) {
    const slug = decodeURIComponent(raceMatch[1]);
    try {
      const race = await env.DB.prepare(
        `SELECT * FROM races WHERE slug = ?1 AND status = 'published'`,
      )
        .bind(slug)
        .first();
      if (!race) return null;
      const { results: routes } = await env.DB.prepare(
        `SELECT * FROM race_routes WHERE race_id = ?1 ORDER BY sort_order ASC, id ASC`,
      )
        .bind(race.id)
        .all();
      const item = { ...race, routes: routes || [] };
      return {
        type: "race",
        slug,
        item,
        title: `${race.title} | Binderbubi Run & Hike`,
        description: race.summary || race.title,
        coverUrl: race.cover_url || "",
      };
    } catch {
      return null;
    }
  }

  return null;
}

export async function handleEdgeHtml(request, env, url) {
  if (request.method !== "GET") return null;

  const accept = request.headers.get("Accept") || "";
  if (!accept.includes("text/html") && accept !== "*/*") {
    return null;
  }

  const { pathname } = url;
  const staticPreloads = STATIC_PRELOADS[pathname] || null;
  const isDynamic =
    /^\/articole\/[^/]+$/.test(pathname) || /^\/concurs\/[^/]+$/.test(pathname);

  if (!staticPreloads && !isDynamic) {
    return null;
  }

  const assetReq = new Request(new URL("/", url.origin), {
    method: "GET",
    headers: { Accept: "text/html" },
  });

  const [assetRes, initial] = await Promise.all([
    env.ASSETS.fetch(assetReq),
    isDynamic ? fetchInitialData(pathname, env) : Promise.resolve(null),
  ]);

  if (!assetRes.ok || !(assetRes.headers.get("content-type") || "").includes("text/html")) {
    return null;
  }

  let html = await assetRes.text();
  const headInjections = [];

  if (staticPreloads) {
    headInjections.push(...staticPreloads);
  }

  if (initial) {
    const canonicalOrigin =
      url.hostname === "localhost" || url.hostname === "127.0.0.1"
        ? url.origin
        : "https://medias.run";
    const pageUrl = `${canonicalOrigin}${pathname}`;

    html = html.replace(
      /<title>[^<]*<\/title>/i,
      `<title>${escapeHtml(initial.title)}</title>`,
    );
    if (initial.description) {
      html = html.replace(
        /<meta\s+name="description"[^>]*>/i,
        `<meta name="description" content="${escapeAttr(initial.description)}" />`,
      );
    }

    headInjections.push(
      `<meta property="og:type" content="${initial.type === "article" ? "article" : "website"}" />`,
      `<meta property="og:title" content="${escapeAttr(initial.title)}" />`,
      `<meta property="og:description" content="${escapeAttr(initial.description)}" />`,
      `<meta property="og:url" content="${escapeAttr(pageUrl)}" />`,
    );

    if (initial.coverUrl) {
      const absCover = toAbsoluteUrl(initial.coverUrl, canonicalOrigin);
      headInjections.push(
        `<meta property="og:image" content="${escapeAttr(absCover)}" />`,
        `<link rel="preload" as="image" href="${escapeAttr(initial.coverUrl)}" fetchpriority="high" />`,
      );
    }

    headInjections.push(
      `<script>window.__INITIAL_DATA__=${safeInlineJson({
        type: initial.type,
        slug: initial.slug,
        item: initial.item,
      })};</script>`,
    );
  }

  if (headInjections.length) {
    html = html.replace("</head>", `  ${headInjections.join("\n  ")}\n  </head>`);
  }

  const headers = new Headers(assetRes.headers);
  headers.set("content-type", "text/html; charset=utf-8");
  headers.set(
    "cache-control",
    isDynamic ? "public, max-age=60, stale-while-revalidate=300" : "public, max-age=300",
  );
  headers.delete("content-length");

  return new Response(html, { status: 200, headers });
}
