const CANONICAL_ORIGIN = "https://medias.run";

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
    `<link rel="preload" as="image" href="/images/hero1-800.webp" imagesrcset="/images/hero1-800.webp 800w, /images/hero1-1000.webp 1000w, /images/hero1.webp 1600w" imagesizes="100vw" fetchpriority="high" />`,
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

const STATIC_META = {
  "/": {
    h1: "Binderbubi Run & Hike",
    title: "Binderbubi Run & Hike | Alergare și Comunitate în Mediaș",
    description:
      "Comunitatea de alergare și drumeție Binderbubi Run & Hike din Mediaș: alergări săptămânale în grup, trasee GPX interactive și evenimente caritabile.",
    image: "/images/hero1.webp",
  },
  "/asociatie": {
    h1: "Asociația Binderbubi Run & Hike",
    title: "Asociația Binderbubi Run & Hike | Misiune și Formular 230",
    description:
      "Descoperă povestea și direcțiile Asociației Binderbubi Run & Hike din Mediaș. Susține proiectele sportive și caritabile prin Formularul 230 sau sponsorizări.",
    image: "/images/hero1.webp",
  },
  "/trasee": {
    h1: "Trasee Recomandate în Mediaș",
    title: "Trasee de Alergare Mediaș cu Hărți GPX Interactive | medias.run",
    description:
      "Șapte trasee de alergare testate în jurul Mediașului, de la șosea la 21 km pe Via Transilvanica, cu hărți interactive, profil de elevație și descărcare GPX.",
    image: "/images/hero1.webp",
  },
  "/articole": {
    h1: "Articole Comunitate",
    title: "Articole & Noutăți Comunitate | Binderbubi Run & Hike Mediaș",
    description:
      "Citește povești de pe poteci, rapoarte de la competiții, anunțuri oficiale și vești despre acțiunile caritabile ale Asociației Binderbubi Run & Hike.",
    image: "/images/hero1.webp",
  },
  "/coffeerun": {
    h1: "Mediaș Coffee Run – 6 Decembrie 2026",
    title: "Mediaș Coffee Run – 6 Decembrie 2026 | Alergare Caritabilă Aterm",
    description:
      "Pe 6 decembrie 2026 la Aterm Mediaș alergăm pentru Bursele Specialiștilor: trasee GPX de 10 km, 5 km și 500 m copii, regulament și detalii de înscriere.",
    image: "/images/evenimente/coffeerun6dec.webp",
  },
  "/coffeerun2": {
    h1: "Mediaș Coffee Run – 1 Iunie",
    title: "Coffee Run 1 Iunie Mediaș | Alergare Comunitară pentru Educație",
    description:
      "Ediția de 1 Iunie a Mediaș Coffee Run: patru trasee în centrul orașului cu hărți GPX interactive, organizată pentru susținerea echipei de robotică The Resistance.",
    image: "/images/evenimente/coffeerun.webp",
  },
  "/coffeerunandwine": {
    h1: "Coffee Run & Wine – Via Medwine",
    title: "Coffee Run & Wine – Via Medwine Mediaș | Trasee GPX și Detalii",
    description:
      "Alergare printre viile Medwine din Mediaș: traseele Wine Run (5 km), Coffee Run (2,25 km) și Kids Run (650 m) cu hărți interactive și fișiere GPX.",
    image: "/images/evenimente/coffeerunandwine2.webp",
  },
  "/summertrails": {
    h1: "Mediaș Summer Trails 2027",
    title: "Mediaș Summer Trails 2027 (MST) | Trail Running 24K, 12K, 6.5K",
    description:
      "Mediaș Summer Trails revine pe 19 iunie 2027 cu 4 probe de trail (24K, 12K, 6.5K, Family Run), hărți GPX interactive și 10% din taxe dedicate cauzelor locale.",
    image: "/images/evenimente/summertrails1.webp",
  },
  "/mst": {
    canonicalPath: "/summertrails",
    h1: "Mediaș Summer Trails 2027",
    title: "Mediaș Summer Trails 2027 (MST) | Trail Running 24K, 12K, 6.5K",
    description:
      "Mediaș Summer Trails revine pe 19 iunie 2027 cu 4 probe de trail (24K, 12K, 6.5K, Family Run), hărți GPX interactive și 10% din taxe dedicate cauzelor locale.",
    image: "/images/evenimente/summertrails1.webp",
  },
  "/autism24h": {
    h1: "Autism 24h Mamaia",
    title: "Autism 24h Mamaia – Echipele din Mediaș | Binderbubi Run & Hike",
    description:
      "24 de alergători din Mediaș, 24 de ore de alergare pe nisip la Autism 24h Mamaia pentru terapia copiilor cu autism. Vezi proiectele și echipele noastre.",
    image: "/images/evenimente/autism24h.webp",
  },
  "/provocare": {
    h1: "Aleargă pe Străzile Mediașului",
    title: "Provocare: Aleargă pe Străzile Mediașului | Mediaș Summer Trails",
    description:
      "Desenează prin alergare cel mai lung traseu valid pe străzile din Mediaș și câștigă o înscriere gratuită la Mediaș Summer Trails. Vezi regulamentul complet.",
    image: "/images/exemplu.webp",
  },
  "/faq": {
    h1: "Întrebări Frecvente",
    title: "Întrebări Frecvente (FAQ) | Alergări, GPX, Sponsorizări & IBAN",
    description:
      "Răspunsuri rapide despre alergările de grup din Mediaș, utilizarea fișierelor GPX și cum poți susține Asociația Binderbubi Run & Hike prin Formularul 230 sau donații.",
    image: "/images/hero1.webp",
  },
  "/politica-confidentialitate": {
    h1: "Politică de Confidențialitate",
    title: "Politică de Confidențialitate | Binderbubi Run & Hike (medias.run)",
    description:
      "Informații privind protecția datelor, politica fără cookie-uri de urmărire și contorizarea anonimă a vizitelor pe site-ul Asociației Binderbubi Run & Hike.",
    image: "/images/hero1.webp",
  },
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
  if (request.method !== "GET" && request.method !== "HEAD") return null;

  const accept = request.headers.get("Accept") || "";
  if (accept && !accept.includes("text/html") && !accept.includes("*/*")) {
    return null;
  }

  const normalizedPath = url.pathname.length > 1 ? url.pathname.replace(/\/+$/, "") : "/";
  const staticMeta = STATIC_META[normalizedPath] || null;
  const staticPreloads = STATIC_PRELOADS[normalizedPath] || null;
  const isDynamic =
    /^\/articole\/[^/]+$/.test(normalizedPath) || /^\/concurs\/[^/]+$/.test(normalizedPath);

  if (!staticMeta && !staticPreloads && !isDynamic) {
    return null;
  }

  const assetReq = new Request(new URL("/", url.origin), {
    method: "GET",
    headers: { Accept: "text/html" },
  });

  const [assetRes, initial] = await Promise.all([
    env.ASSETS.fetch(assetReq),
    isDynamic ? fetchInitialData(normalizedPath, env) : Promise.resolve(null),
  ]);

  if (!assetRes.ok || !(assetRes.headers.get("content-type") || "").includes("text/html")) {
    return null;
  }

  let html = await assetRes.text();
  const headInjections = [];
  const canonicalOrigin =
    url.hostname === "localhost" || url.hostname === "127.0.0.1"
      ? url.origin
      : CANONICAL_ORIGIN;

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
    : staticMeta
      ? {
          h1: staticMeta.h1,
          title: staticMeta.title,
          description: staticMeta.description,
          image: staticMeta.image,
          canonicalPath: staticMeta.canonicalPath || normalizedPath,
          ogType: "website",
        }
      : null;

  if (meta) {
    const canonicalUrl = `${canonicalOrigin}${meta.canonicalPath}`;

    html = html.replace(
      /<title>[^<]*<\/title>/i,
      `<title>${escapeHtml(meta.title)}</title>`,
    );
    html = html.replace(
      /<meta\s+name="description"[^>]*>/i,
      `<meta name="description" content="${escapeAttr(meta.description)}" />`,
    );

    // Server-rendered semantic fallback inside #root so non-JS SEO crawlers (Bing/AI) see a real <h1> & summary immediately; React replaces #root cleanly on mount.
    if (meta.h1) {
      const ssrShell = `<div id="root"><main class="min-h-screen bg-paper text-ink max-w-4xl mx-auto px-6 py-16"><h1 class="font-display text-4xl md:text-6xl font-black uppercase mb-4">${escapeHtml(meta.h1)}</h1><p class="text-ink/75 text-base md:text-lg leading-relaxed">${escapeHtml(meta.description)}</p></main></div>`;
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
  }

  if (initial) {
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
