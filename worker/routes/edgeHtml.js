import {
  BURSE_IBAN,
  CANONICAL_ORIGIN,
  GENERAL_FAQ_ITEMS,
  MST_FAQ_ITEMS,
  MST_REGISTER_URL,
  ORG_BANK,
  ORG_CIF,
  ORG_EMAIL,
  ORG_IBAN,
  ORG_NAME,
  ORG_PHONE,
  ORG_PRESIDENT,
  STATIC_META,
} from "../../src/shared/routeMeta.js";
import { routes as weeklyRoutes, summerTrailsRoutes } from "../../src/features/routes/data/routes.js";

const ASSET_EXTENSION_RE = /\.(?!html?$)([a-z0-9]{2,6})$/i;

const PERMANENT_REDIRECTS = {
  "/asociatie": "/",
  "/mst": "/summertrails",
  "/trasee": "/alergari#trasee",
  "/parteneri": "/parteneriat",
  "/sponsori": "/parteneriat",
  "/parteneriat.html": "/parteneriat",
  "/index.html": "/",
  "/asociatie.html": "/",
  "/alergari.html": "/alergari",
  "/trasee.html": "/alergari#trasee",
  "/summertrails.html": "/summertrails",
  "/mst.html": "/summertrails",
  "/coffeerun.html": "/coffeerun",
  "/coffeerun2.html": "/coffeerun2",
  "/coffeerunandwine.html": "/coffeerunandwine",
  "/autism24h.html": "/autism24h",
  "/bursele-specialistilor.html": "/bursele-specialistilor",
  "/articole.html": "/articole",
  "/galerie.html": "/galerie",
  "/provocare.html": "/provocare",
  "/faq.html": "/faq",
  "/politica-confidentialitate.html": "/politica-confidentialitate",
};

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

function toIsoDateTime(value, { localBucharest = false } = {}) {
  if (!value) return undefined;
  const s = String(value).trim();
  if (!s) return undefined;

  // Already ISO-8601 with timezone offset or Z
  if (/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(:\d{2})?(Z|[+-]\d{2}:\d{2})$/.test(s)) {
    return s;
  }

  // SQLite datetime('now') format: "YYYY-MM-DD HH:MM:SS" (UTC)
  const sqliteMatch = s.match(/^(\d{4}-\d{2}-\d{2}) (\d{2}:\d{2}:\d{2})$/);
  if (sqliteMatch) {
    return `${sqliteMatch[1]}T${sqliteMatch[2]}Z`;
  }

  // Local datetime without timezone: "YYYY-MM-DDTHH:mm" or "YYYY-MM-DDTHH:mm:ss"
  const localMatch = s.match(/^(\d{4})-(\d{2})-(\d{2})T(\d{2}:\d{2})(?::(\d{2}))?$/);
  if (localMatch) {
    const [, y, m, d, hm, sec = "00"] = localMatch;
    if (localBucharest) {
      const month = Number(m);
      // Approximate Romania DST (EEST +03:00 Apr-Oct, EET +02:00 Nov-Mar)
      const offset = month >= 4 && month <= 10 ? "+03:00" : "+02:00";
      return `${y}-${m}-${d}T${hm}:${sec}${offset}`;
    }
    return `${y}-${m}-${d}T${hm}:${sec}Z`;
  }

  // Plain date: "YYYY-MM-DD"
  if (/^\d{4}-\d{2}-\d{2}$/.test(s)) {
    return s;
  }

  return undefined;
}

// XSS-safe markdown-to-HTML subset for crawler SSR fallback inside #root
function renderMarkdownToSafeHtml(markdown = "") {
  const lines = String(markdown || "").replace(/\r\n/g, "\n").split("\n");
  const blocks = [];
  let paragraphLines = [];
  let listItems = [];

  const formatInline = (text) =>
    escapeHtml(text)
      .replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>")
      .replace(/\[([^\]]+)\]\((https?:\/\/[^)\s]+|\/[^)\s]+)\)/g, (_, label, href) => {
        return `<a href="${escapeAttr(href)}">${label}</a>`;
      });

  const flushParagraph = () => {
    if (!paragraphLines.length) return;
    blocks.push(`<p>${formatInline(paragraphLines.join(" "))}</p>`);
    paragraphLines = [];
  };

  const flushList = () => {
    if (!listItems.length) return;
    blocks.push(`<ul>${listItems.map((item) => `<li>${formatInline(item)}</li>`).join("")}</ul>`);
    listItems = [];
  };

  for (const rawLine of lines) {
    const line = rawLine.trim();
    if (!line) {
      flushParagraph();
      flushList();
      continue;
    }

    const headingMatch = line.match(/^(#{1,4})\s+(.+)$/);
    if (headingMatch) {
      flushParagraph();
      flushList();
      const level = Math.min(4, Math.max(2, headingMatch[1].length + (headingMatch[1].length === 1 ? 1 : 0)));
      blocks.push(`<h${level}>${formatInline(headingMatch[2])}</h${level}>`);
      continue;
    }

    const listMatch = line.match(/^[-*•]\s+(.+)$/);
    if (listMatch) {
      flushParagraph();
      listItems.push(listMatch[1]);
      continue;
    }

    flushList();
    paragraphLines.push(line);
  }

  flushParagraph();
  flushList();
  return blocks.join("");
}

const HERO_PRELOAD = [
  `<link rel="preload" as="image" href="/images/hero1-800.webp" imagesrcset="/images/hero1-800.webp 800w, /images/hero1-1000.webp 1000w, /images/hero1.webp 1600w" imagesizes="100vw" fetchpriority="high" />`,
];

const STATIC_PRELOADS = {
  "/": HERO_PRELOAD,
  "/alergari": HERO_PRELOAD,
  "/coffeerun": [
    `<link rel="preload" as="image" href="/images/evenimente/coffeerun6dec-800.webp" imagesrcset="/images/evenimente/coffeerun6dec-800.webp 800w, /images/evenimente/coffeerun6dec.webp 1600w" imagesizes="100vw" fetchpriority="high" />`,
  ],
  "/summertrails": [
    `<link rel="preload" as="image" href="/images/evenimente/summertrails1-800.webp" imagesrcset="/images/evenimente/summertrails1-800.webp 800w, /images/evenimente/summertrails1.webp 1600w" imagesizes="(max-width: 768px) 100vw, 66vw" fetchpriority="high" />`,
  ],
  "/parteneriat": [
    `<link rel="preload" as="image" href="/images/parteneriat-video-poster-800.webp" imagesrcset="/images/parteneriat-video-poster-800.webp 800w, /images/parteneriat-video-poster.webp 1600w" imagesizes="(max-width: 1024px) 100vw, 1024px" fetchpriority="high" />`,
  ],
};

function buildOrgRef(origin) {
  return {
    "@type": "Organization",
    "@id": `${origin}/#organization`,
    name: ORG_NAME,
    url: origin,
  };
}

function buildWebSiteJsonLd(origin) {
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "@id": `${origin}/#website`,
    url: origin,
    name: ORG_NAME,
    alternateName: "medias.run",
    inLanguage: "ro-RO",
    publisher: buildOrgRef(origin),
  };
}

function buildFaqJsonLd(items) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: items.map((item) => ({
      "@type": "Question",
      name: item.q,
      acceptedAnswer: {
        "@type": "Answer",
        text: item.a,
      },
    })),
  };
}

function buildBreadcrumbJsonLd(origin, trail) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: trail.map((crumb, idx) => ({
      "@type": "ListItem",
      position: idx + 1,
      name: crumb.name,
      item: `${origin}${crumb.path}`,
    })),
  };
}

function buildMstEventJsonLd(origin) {
  return {
    "@context": "https://schema.org",
    "@type": "SportsEvent",
    name: "Mediaș Summer Trails 2027 (MST)",
    alternateName: ["MST 2027", "MST", "Summer Trails", "Summer Trails Mediaș"],
    description:
      "Concurs de alergare trail în Mediaș, județul Sibiu, pe 19 iunie 2027, cu 4 probe: 24K (+684 m), 12K (+348 m), 6.5K (+155 m) și Family Run (1.4K). 10% din taxe susțin Bursele Specialiștilor.",
    url: `${origin}/summertrails`,
    image: [
      `${origin}/images/evenimente/summertrails1.webp`,
      `${origin}/logo/mst/logo-512.png`,
    ],
    startDate: "2027-06-19T09:30:00+03:00",
    eventStatus: "https://schema.org/EventScheduled",
    eventAttendanceMode: "https://schema.org/OfflineEventAttendanceMode",
    sport: "Trail running",
    location: {
      "@type": "Place",
      name: "Mediaș",
      address: {
        "@type": "PostalAddress",
        addressLocality: "Mediaș",
        addressRegion: "Sibiu",
        addressCountry: "RO",
      },
      geo: {
        "@type": "GeoCoordinates",
        latitude: 46.1667,
        longitude: 24.35,
      },
    },
    organizer: buildOrgRef(origin),
    offers: {
      "@type": "Offer",
      url: MST_REGISTER_URL,
      availability: "https://schema.org/InStock",
    },
  };
}

async function fetchListingLinks(pathname, env) {
  if (!env.DB) return null;

  try {
    if (pathname === "/") {
      const [articlesRes, racesRes] = await Promise.all([
        env.DB.prepare(
          `SELECT slug, title, excerpt FROM articles WHERE status = 'published' ORDER BY published_at DESC, id DESC LIMIT 6`,
        ).all(),
        env.DB.prepare(
          `SELECT slug, title, date_label FROM races WHERE status = 'published' ORDER BY event_date DESC, id DESC LIMIT 10`,
        ).all(),
      ]);
      return {
        articles: articlesRes?.results || [],
        races: racesRes?.results || [],
      };
    }

    if (pathname === "/articole") {
      const res = await env.DB.prepare(
        `SELECT slug, title, excerpt, published_at FROM articles WHERE status = 'published' ORDER BY published_at DESC, id DESC LIMIT 50`,
      ).all();
      return { articles: res?.results || [] };
    }

    if (pathname === "/galerie") {
      const res = await env.DB.prepare(
        `SELECT slug, title, description, event_date FROM gallery_albums WHERE status = 'published' AND COALESCE(is_private, 0) = 0 ORDER BY event_date DESC, id DESC LIMIT 50`,
      ).all();
      return { albums: res?.results || [] };
    }
  } catch {
    return null;
  }

  return null;
}

async function fetchInitialData(pathname, env) {
  if (!env.DB) return null;

  const articleMatch = pathname.match(/^\/articole\/([^/]+)$/);
  if (articleMatch) {
    const slug = decodeURIComponent(articleMatch[1]);
    try {
      let item;
      try {
        item = await env.DB.prepare(
          `SELECT a.id, a.slug, a.title, a.excerpt, a.content, a.cover_url, a.category, a.published_at, a.updated_at,
                  COALESCE(pt.views, 0) AS views
           FROM articles a
           LEFT JOIN page_totals pt ON pt.path = '/articole/' || lower(a.slug)
           WHERE a.slug = ?1 AND a.status = 'published'`,
        )
          .bind(slug)
          .first();
      } catch (err) {
        if (!String(err?.message || "").includes("no such table")) throw err;
        item = await env.DB.prepare(
          `SELECT id, slug, title, excerpt, content, cover_url, category, published_at, updated_at, 0 AS views
           FROM articles WHERE slug = ?1 AND status = 'published'`,
        )
          .bind(slug)
          .first();
      }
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

  const galleryMatch = pathname.match(/^\/galerie\/([^/]+)$/);
  if (galleryMatch) {
    const slug = decodeURIComponent(galleryMatch[1]).toLowerCase();
    try {
      const album = await env.DB.prepare(
        `SELECT id, slug, title, description, event_date, cover_url, COALESCE(category, 'events') AS category,
                is_private, access_code, created_at, updated_at
         FROM gallery_albums WHERE slug = ?1 AND status = 'published'`,
      )
        .bind(slug)
        .first();
      if (!album) return null;
      const isPrivate = Boolean(album.is_private);
      const isLocked = isPrivate && Boolean(album.access_code);
      const { access_code: _hidden, ...safeAlbum } = album;

      let photos = [];
      let photoCount = 0;
      if (isLocked) {
        const c = await env.DB.prepare("SELECT COUNT(*) AS c FROM gallery_photos WHERE album_id = ?1")
          .bind(album.id)
          .first();
        photoCount = Number(c?.c || 0);
      } else {
        const res = await env.DB.prepare(
          `SELECT id, filename, webp_url, original_url, width, height, original_size, sort_order
           FROM gallery_photos WHERE album_id = ?1 ORDER BY sort_order ASC, id ASC`,
        )
          .bind(album.id)
          .all();
        photos = res?.results || [];
        photoCount = photos.length;
      }

      const item = {
        ...safeAlbum,
        is_private: isPrivate,
        locked: isLocked,
        photo_count: photoCount,
        photos,
      };
      return {
        type: "album",
        slug,
        item,
        noindex: isPrivate,
        title: `${album.title} | Galerie Foto Binderbubi Run & Hike`,
        description:
          album.description ||
          `Album foto ${album.title} (${photoCount} fotografii) al Asociației Binderbubi Run & Hike Mediaș.`,
        coverUrl: album.cover_url || photos?.[0]?.webp_url || "",
      };
    } catch {
      return null;
    }
  }

  return null;
}

function buildSsrBodyHtml(normalizedPath, initial, listing) {
  if (initial?.type === "article" && initial.item) {
    const bodyHtml = renderMarkdownToSafeHtml(initial.item.content);
    return `<article class="mt-8 space-y-4"><p class="text-xs font-mono uppercase text-ink/60">${escapeHtml(initial.item.published_at || "")}</p>${bodyHtml}<p class="pt-4"><a href="/articole">Toate articolele</a></p></article>`;
  }

  if (initial?.type === "race" && initial.item) {
    const descHtml = renderMarkdownToSafeHtml(initial.item.description);
    const routesHtml = (initial.item.routes || []).length
      ? `<section class="mt-6"><h2>Trasee și fișiere GPX</h2><ul>${initial.item.routes
          .map(
            (r) =>
              `<li><strong>${escapeHtml(r.name)}</strong>${r.distance_km ? ` (${escapeHtml(r.distance_km)} km)` : ""}${r.elevation_m ? ` +${escapeHtml(r.elevation_m)} m D+` : ""}${r.gpx_url ? ` <a href="${escapeAttr(r.gpx_url)}">Descarcă GPX</a>` : ""}</li>`,
          )
          .join("")}</ul></section>`
      : "";
    return `<article class="mt-8 space-y-4">${descHtml}${routesHtml}</article>`;
  }

  if (initial?.type === "album" && initial.item && !initial.noindex) {
    return `<section class="mt-8 space-y-3"><p>${escapeHtml(initial.item.photo_count)} fotografii${initial.item.event_date ? ` (${escapeHtml(initial.item.event_date)})` : ""}.</p><p><a href="/galerie">Înapoi la toate albumele foto</a></p></section>`;
  }

  if (normalizedPath === "/") {
    const dynamicRaceLinks = (listing?.races || [])
      .map((r) => `<li><a href="/concurs/${encodeURIComponent(r.slug)}">${escapeHtml(r.title)}</a></li>`)
      .join("");
    const articleLinks = (listing?.articles || [])
      .map(
        (a) =>
          `<li><a href="/articole/${encodeURIComponent(a.slug)}">${escapeHtml(a.title)}</a>${a.excerpt ? ` - ${escapeHtml(a.excerpt)}` : ""}</li>`,
      )
      .join("");

    return [
      `<section class="mt-8 space-y-4">`,
      `<h2>Direcțiile asociației în Mediaș</h2>`,
      `<ul>`,
      `<li><a href="/alergari">Alergări săptămânale marți și joi și 7 trasee GPX în Mediaș</a></li>`,
      `<li><a href="/summertrails">Mediaș Summer Trails 2027 (MST), concurs de alergare trail pe 19 iunie 2027</a></li>`,
      `<li><a href="/bursele-specialistilor">Bursele Specialiștilor, proiect caritabil pentru copiii cu dizabilități din Mediaș</a></li>`,
      `</ul>`,
      `<h2>Evenimente în Mediaș și în zonă</h2>`,
      `<ul>${dynamicRaceLinks}<li><a href="/summertrails">Mediaș Summer Trails 2027</a></li><li><a href="/coffeerun">Mediaș Coffee Run, 6 decembrie 2026</a></li><li><a href="/coffeerunandwine">Coffee Run &amp; Wine, Via Medwine Mediaș</a></li><li><a href="/autism24h">Autism 24h Mamaia, echipele din Mediaș</a></li><li><a href="/coffeerun2">Coffee Run 1 Iunie Mediaș</a></li></ul>`,
      articleLinks ? `<h2>Ultimele articole</h2><ul>${articleLinks}</ul>` : "",
      `</section>`,
    ].join("");
  }

  if (normalizedPath === "/articole" && listing?.articles?.length) {
    const items = listing.articles
      .map(
        (a) =>
          `<li><a href="/articole/${encodeURIComponent(a.slug)}">${escapeHtml(a.title)}</a>${a.excerpt ? `<p>${escapeHtml(a.excerpt)}</p>` : ""}</li>`,
      )
      .join("");
    return `<section class="mt-8"><h2>Articole publicate</h2><ul>${items}</ul></section>`;
  }

  if (normalizedPath === "/galerie" && listing?.albums?.length) {
    const items = listing.albums
      .map(
        (alb) =>
          `<li><a href="/galerie/${encodeURIComponent(alb.slug)}">${escapeHtml(alb.title)}</a>${alb.description ? `<p>${escapeHtml(alb.description)}</p>` : ""}</li>`,
      )
      .join("");
    return `<section class="mt-8"><h2>Albume foto</h2><ul>${items}</ul></section>`;
  }

  if (normalizedPath === "/alergari") {
    const items = weeklyRoutes
      .map(
        (r) =>
          `<li><h3>${escapeHtml(r.name)} (${escapeHtml(r.km)} km, +${escapeHtml(r.elevation)} m D+)</h3><p>${escapeHtml(r.description.split("\n")[0])}</p><a href="${escapeAttr(r.gpx)}">Descarcă GPX ${escapeHtml(r.name)}</a></li>`,
      )
      .join("");
    return `<section class="mt-8 space-y-4"><h2>7 trasee de alergare GPX recomandate în Mediaș</h2><ul>${items}</ul><p><a href="/summertrails">Vezi concursul Mediaș Summer Trails 2027</a> · <a href="/faq">Întrebări frecvente</a></p></section>`;
  }

  if (normalizedPath === "/summertrails") {
    const probes = summerTrailsRoutes
      .map(
        (r) =>
          `<li><h3>${escapeHtml(r.name)} (${escapeHtml(r.km)} km, +${escapeHtml(r.elevation)} m D+)</h3><a href="${escapeAttr(r.gpx)}">Descarcă GPX ${escapeHtml(r.name)}</a></li>`,
      )
      .join("");
    const faqs = MST_FAQ_ITEMS.map(
      (f) => `<div><h3>${escapeHtml(f.q)}</h3><p>${escapeHtml(f.a)}</p></div>`,
    ).join("");
    return `<section class="mt-8 space-y-6"><h2>Probe și trasee GPX Mediaș Summer Trails 2027</h2><ul>${probes}</ul><p>10% din fiecare taxă de înscriere susține <a href="/bursele-specialistilor">Bursele Specialiștilor</a>.</p><h2>Întrebări frecvente MST 2027</h2>${faqs}</section>`;
  }

  if (normalizedPath === "/bursele-specialistilor") {
    return `<section class="mt-8 space-y-4"><h2>Beneficiari și donații</h2><p>Sprijinim terapeuții de la Centrul Terapeutic Pruncul Isus Mediaș și Asociația Sfântul Casian. Obiectiv campanie: 30.000 lei. Donații directe în contul ${escapeHtml(ORG_BANK)}: ${escapeHtml(BURSE_IBAN)}.</p><p><a href="/summertrails">Înscrie-te la Mediaș Summer Trails 2027 (10% spre proiect)</a> · <a href="/coffeerun">Detalii Mediaș Coffee Run</a></p></section>`;
  }

  if (normalizedPath === "/parteneriat") {
    return `<section class="mt-8 space-y-4"><h2>Parteneriat companii - Asociația Binderbubi Run &amp; Hike</h2><p>Susține cele 4 proiecte din Mediaș (Alergările de grup, Autism 24h, Bursele Specialiștilor și prima ediție Mediaș Summer Trails 2027 - țintă 500 de alergători) cu cost net zero prin credit fiscal (20% din impozitul pe profit în limita a 0,75% din cifra de afaceri, direct sau prin Formularul 177).</p><p>Pachete orientative: Partener Principal UNIC (15.000+ LEI - exclusiv pe industrie, dă denumirea cursei de 24 km), Partener Oficial (7.500 LEI), Partener Comunitate (3.500 LEI) și În Natură / Custom.</p><p>Date juridice: CIF ${escapeHtml(ORG_CIF)}, înscrisă în Registrul entităților/unităților de cult ANAF · Cont ${escapeHtml(ORG_BANK)}: ${escapeHtml(ORG_IBAN)} · Contact: ${escapeHtml(ORG_PRESIDENT)} (Președinte), ${escapeHtml(ORG_EMAIL)}, ${escapeHtml(ORG_PHONE)}.</p><p><a href="/documente/Prezentare_Companii_Binderbubi.pdf">Descarcă prezentarea PDF pentru companii</a></p></section>`;
  }

  if (normalizedPath === "/faq") {
    const faqs = GENERAL_FAQ_ITEMS.map(
      (f) => `<div><h2>${escapeHtml(f.q)}</h2><p>${escapeHtml(f.a)}</p></div>`,
    ).join("");
    return `<section class="mt-8 space-y-4">${faqs}<p><a href="/alergari#trasee">Explorează traseele GPX din Mediaș</a> · <a href="/">Pagina principală a asociației</a></p></section>`;
  }

  return "";
}

function buildNotFoundResponse(htmlTemplate, requestMethod) {
  let html = htmlTemplate;
  html = html.replace(
    /<title>[^<]*<\/title>/i,
    "<title>404 - Pagina nu există | Binderbubi Run &amp; Hike</title>",
  );
  html = html.replace(
    /<meta\s+name="description"[^>]*>/i,
    '<meta name="description" content="Această pagină nu există pe medias.run." />',
  );
  html = html.replace(
    "</head>",
    '  <meta name="robots" content="noindex, nofollow" />\n  </head>',
  );
  const ssr404 =
    '<div id="root"><main class="min-h-screen bg-paper text-ink max-w-2xl mx-auto px-6 py-24 text-center"><h1>404 - Pagina nu există</h1><p>Ai ieșit de pe traseu. Pagina căutată nu a fost găsită.</p><p><a href="/">Înapoi la pagina principală</a></p></main></div>';
  html = html.replace('<div id="root"></div>', ssr404);

  return new Response(requestMethod === "HEAD" ? null : html, {
    status: 404,
    headers: {
      "content-type": "text/html; charset=utf-8",
      "cache-control": "no-store",
    },
  });
}

export async function handleEdgeHtml(request, env, url) {
  if (request.method !== "GET" && request.method !== "HEAD") return null;

  // Let static asset requests fall through directly to env.ASSETS
  if (ASSET_EXTENSION_RE.test(url.pathname)) {
    return null;
  }

  const accept = request.headers.get("Accept") || "";
  if (accept && !accept.includes("text/html") && !accept.includes("*/*")) {
    return null;
  }

  const canonicalOrigin =
    url.hostname === "localhost" || url.hostname === "127.0.0.1"
      ? url.origin
      : CANONICAL_ORIGIN;

  // 301 redirect trailing-slash URLs to canonical non-trailing-slash URLs
  if (url.pathname.length > 1 && url.pathname.endsWith("/")) {
    const cleanPath = url.pathname.replace(/\/+$/, "") || "/";
    const redirectTarget = PERMANENT_REDIRECTS[cleanPath.toLowerCase()] || cleanPath;
    const targetUrl = redirectTarget.includes("#")
      ? `${canonicalOrigin}${redirectTarget}`
      : `${canonicalOrigin}${redirectTarget}${url.search}`;
    return new Response(null, {
      status: 301,
      headers: {
        Location: targetUrl,
        "Cache-Control": "public, max-age=3600",
      },
    });
  }

  const normalizedPath = url.pathname;

  // 301 permanent redirects for legacy / alias / .html routes
  const permanentTarget = PERMANENT_REDIRECTS[normalizedPath.toLowerCase()];
  if (permanentTarget) {
    const targetUrl = permanentTarget.includes("#")
      ? `${canonicalOrigin}${permanentTarget}`
      : `${canonicalOrigin}${permanentTarget}${url.search}`;
    return new Response(null, {
      status: 301,
      headers: {
        Location: targetUrl,
        "Cache-Control": "public, max-age=3600",
      },
    });
  }

  const assetReq = new Request(new URL("/", url.origin), {
    method: "GET",
    headers: { Accept: "text/html" },
  });

  // Private admin route: serve SPA shell with strict noindex + no-store
  if (normalizedPath === "/admin") {
    const assetRes = await env.ASSETS.fetch(assetReq);
    if (!assetRes.ok) return null;
    let html = await assetRes.text();
    html = html.replace(
      /<title>[^<]*<\/title>/i,
      "<title>Admin | Binderbubi Run &amp; Hike</title>",
    );
    html = html.replace(
      "</head>",
      '  <meta name="robots" content="noindex, nofollow" />\n  </head>',
    );
    return new Response(request.method === "HEAD" ? null : html, {
      status: 200,
      headers: {
        "content-type": "text/html; charset=utf-8",
        "cache-control": "private, no-store",
      },
    });
  }

  const staticMeta = STATIC_META[normalizedPath] || null;
  const staticPreloads = STATIC_PRELOADS[normalizedPath] || null;
  const isDynamic =
    /^\/articole\/[^/]+$/.test(normalizedPath) ||
    /^\/concurs\/[^/]+$/.test(normalizedPath) ||
    /^\/galerie\/[^/]+$/.test(normalizedPath);
  const needsListing =
    normalizedPath === "/" || normalizedPath === "/articole" || normalizedPath === "/galerie";

  const [assetRes, initial, listing] = await Promise.all([
    env.ASSETS.fetch(assetReq),
    isDynamic ? fetchInitialData(normalizedPath, env) : Promise.resolve(null),
    needsListing ? fetchListingLinks(normalizedPath, env) : Promise.resolve(null),
  ]);

  if (!assetRes.ok || !(assetRes.headers.get("content-type") || "").includes("text/html")) {
    return null;
  }

  let html = await assetRes.text();

  // Unknown route or missing dynamic slug -> real HTTP 404 + noindex
  if (!staticMeta && !initial) {
    return buildNotFoundResponse(html, request.method);
  }

  const headInjections = [];
  const jsonLdBlocks = [];

  if (staticPreloads) {
    headInjections.push(...staticPreloads);
  }

  const meta = initial
    ? {
        h1: initial.item?.title || initial.title,
        title: initial.title,
        description: initial.description,
        image: initial.coverUrl,
        canonicalPath: normalizedPath,
        ogType: initial.type === "article" ? "article" : "website",
      }
    : {
        h1: staticMeta.h1,
        title: staticMeta.title,
        description: staticMeta.description,
        image: staticMeta.image,
        canonicalPath: staticMeta.canonicalPath || normalizedPath,
        ogType: "website",
      };

  const canonicalUrl = `${canonicalOrigin}${meta.canonicalPath}`;

  html = html.replace(
    /<title>[^<]*<\/title>/i,
    `<title>${escapeHtml(meta.title)}</title>`,
  );
  html = html.replace(
    /<meta\s+name="description"[^>]*>/i,
    `<meta name="description" content="${escapeAttr(meta.description)}" />`,
  );

  // Semantic SSR fallback inside #root with full content and crawlable links for non-JS crawlers
  if (meta.h1) {
    const navHtml = `<nav aria-label="Navigație" class="flex flex-wrap gap-4 text-xs font-mono uppercase mb-8 text-ink/70"><a href="/">Asociație</a><a href="/alergari">Alergări săptămânale</a><a href="/summertrails">Summer Trails 2027</a><a href="/galerie">Galerie</a><a href="/bursele-specialistilor">Bursele Specialiștilor</a><a href="/parteneriat">Parteneriat</a><a href="/articole">Articole</a><a href="/faq">FAQ</a></nav>`;
    const bodyHtml = buildSsrBodyHtml(normalizedPath, initial, listing);
    const ssrShell = `<div id="root"><main class="min-h-screen bg-paper text-ink max-w-4xl mx-auto px-6 py-16">${navHtml}<h1 class="font-display text-4xl md:text-6xl font-black uppercase mb-4">${escapeHtml(meta.h1)}</h1><p class="text-ink/75 text-base md:text-lg leading-relaxed">${escapeHtml(meta.description)}</p>${bodyHtml}</main></div>`;
    html = html.replace('<div id="root"></div>', ssrShell);
  }

  headInjections.push(
    `<link rel="canonical" href="${escapeAttr(canonicalUrl)}" />`,
    `<meta property="og:type" content="${meta.ogType}" />`,
    `<meta property="og:title" content="${escapeAttr(meta.title)}" />`,
    `<meta property="og:description" content="${escapeAttr(meta.description)}" />`,
    `<meta property="og:url" content="${escapeAttr(canonicalUrl)}" />`,
  );

  if (meta.image) {
    headInjections.push(
      `<meta property="og:image" content="${escapeAttr(toAbsoluteUrl(meta.image, canonicalOrigin))}" />`,
    );
  }

  if (normalizedPath === "/") {
    jsonLdBlocks.push(buildWebSiteJsonLd(canonicalOrigin));
  } else if (normalizedPath === "/summertrails") {
    html = html.replace(
      /<meta\s+name="theme-color"[^>]*>/i,
      `<meta name="theme-color" content="#ff751f" />`,
    );
    html = html.replace(
      /<link\s+rel="(?:apple-touch-icon|manifest)"[^>]*>\s*/gi,
      "",
    );
    headInjections.push(
      `<link rel="apple-touch-icon" sizes="180x180" href="/logo/mst/apple-touch-icon.png?v=mst2" />`,
      `<link rel="manifest" href="/logo/mst/site.webmanifest?v=mst2" />`,
    );
    jsonLdBlocks.push(buildMstEventJsonLd(canonicalOrigin));
    jsonLdBlocks.push(buildFaqJsonLd(MST_FAQ_ITEMS));
  } else if (normalizedPath === "/faq") {
    jsonLdBlocks.push(buildFaqJsonLd(GENERAL_FAQ_ITEMS));
  }

  if (initial?.type === "article" && initial.item) {
    const datePublished = toIsoDateTime(initial.item.published_at);
    const dateModified = toIsoDateTime(initial.item.updated_at) || datePublished;
    jsonLdBlocks.push({
      "@context": "https://schema.org",
      "@type": "BlogPosting",
      headline: initial.item.title,
      description: initial.description,
      url: canonicalUrl,
      ...(datePublished ? { datePublished } : {}),
      ...(dateModified ? { dateModified } : {}),
      ...(initial.coverUrl
        ? { image: [toAbsoluteUrl(initial.coverUrl, canonicalOrigin)] }
        : {}),
      author: buildOrgRef(canonicalOrigin),
      publisher: {
        ...buildOrgRef(canonicalOrigin),
        logo: {
          "@type": "ImageObject",
          url: `${canonicalOrigin}/logo/logo-512.png`,
          width: 512,
          height: 512,
        },
      },
      mainEntityOfPage: { "@type": "WebPage", "@id": canonicalUrl },
    });
    jsonLdBlocks.push(
      buildBreadcrumbJsonLd(canonicalOrigin, [
        { name: "Acasă", path: "/" },
        { name: "Articole", path: "/articole" },
        { name: initial.item.title, path: normalizedPath },
      ]),
    );
  } else if (initial?.type === "race" && initial.item) {
    const startDate = toIsoDateTime(initial.item.event_date, { localBucharest: true });
    jsonLdBlocks.push({
      "@context": "https://schema.org",
      "@type": "SportsEvent",
      name: initial.item.title,
      description: initial.description,
      url: canonicalUrl,
      ...(startDate ? { startDate } : {}),
      ...(initial.coverUrl
        ? { image: [toAbsoluteUrl(initial.coverUrl, canonicalOrigin)] }
        : {}),
      eventStatus: "https://schema.org/EventScheduled",
      eventAttendanceMode: "https://schema.org/OfflineEventAttendanceMode",
      sport: "Running",
      location: {
        "@type": "Place",
        name: initial.item.location || "Mediaș",
        address: {
          "@type": "PostalAddress",
          addressLocality: "Mediaș",
          addressRegion: "Sibiu",
          addressCountry: "RO",
        },
      },
      organizer: buildOrgRef(canonicalOrigin),
      ...(initial.item.register_url
        ? {
            offers: {
              "@type": "Offer",
              url: initial.item.register_url,
              availability: "https://schema.org/InStock",
            },
          }
        : {}),
    });
    jsonLdBlocks.push(
      buildBreadcrumbJsonLd(canonicalOrigin, [
        { name: "Acasă", path: "/" },
        { name: initial.item.title, path: normalizedPath },
      ]),
    );
  } else if (initial?.type === "album" && initial.item) {
    jsonLdBlocks.push({
      "@context": "https://schema.org",
      "@type": "ImageGallery",
      name: initial.item.title,
      description: initial.description,
      url: canonicalUrl,
      ...(initial.coverUrl
        ? { image: [toAbsoluteUrl(initial.coverUrl, canonicalOrigin)] }
        : {}),
      author: buildOrgRef(canonicalOrigin),
    });
    jsonLdBlocks.push(
      buildBreadcrumbJsonLd(canonicalOrigin, [
        { name: "Acasă", path: "/" },
        { name: "Galerie Foto", path: "/galerie" },
        { name: initial.item.title, path: normalizedPath },
      ]),
    );
  } else if (staticMeta?.crumb) {
    jsonLdBlocks.push(
      buildBreadcrumbJsonLd(canonicalOrigin, [
        { name: "Acasă", path: "/" },
        { name: staticMeta.crumb, path: meta.canonicalPath },
      ]),
    );
  }

  for (const block of jsonLdBlocks) {
    headInjections.push(
      `<script type="application/ld+json">${safeInlineJson(block)}</script>`,
    );
  }

  if (initial) {
    if (initial.noindex) {
      headInjections.push('<meta name="robots" content="noindex, nofollow" />');
    }
    if (initial.coverUrl) {
      headInjections.push(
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

  return new Response(request.method === "HEAD" ? null : html, { status: 200, headers });
}
