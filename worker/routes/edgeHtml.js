const CANONICAL_ORIGIN = "https://medias.run";
const ORG_NAME = "Asociația Binderbubi Run & Hike";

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

const HERO_PRELOAD = [
  `<link rel="preload" as="image" href="/images/hero1-800.webp" imagesrcset="/images/hero1-800.webp 800w, /images/hero1-1000.webp 1000w, /images/hero1.webp 1600w" imagesizes="100vw" fetchpriority="high" />`,
];

const STATIC_PRELOADS = {
  "/": HERO_PRELOAD,
  "/asociatie": HERO_PRELOAD,
  "/alergari": HERO_PRELOAD,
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

const MST_FAQ_SCHEMA = [
  {
    q: "Când și unde are loc Mediaș Summer Trails 2027 (MST)?",
    a: "Mediaș Summer Trails 2027 (MST 2027) are loc sâmbătă, 19 iunie 2027, în Mediaș, județul Sibiu, pe dealurile și potecile din jurul orașului.",
  },
  {
    q: "Ce probe include concursul de alergare trail MST 2027?",
    a: "Concursul include patru probe pentru toate nivelurile: Cursa Regină (24 km, +684 m D+), Cursa Celor Ambițioși (12 km, +348 m D+), Cursa Scurtă (6,5 km, +155 m D+) și Family Run (1,4 km).",
  },
  {
    q: "Cum mă înscriu la Mediaș Summer Trails 2027?",
    a: "Înscrierile online pentru MST 2027 se fac prin platforma CronoHub, accesând butonul «Înscrie-te acum» de pe pagina oficială medias.run/summertrails.",
  },
  {
    q: "Pot descărca traseele GPX înainte de cursă?",
    a: "Da! Pe pagina oficială găsești hărțile interactive cu profil de elevație și buton de descărcare .gpx pentru toate cele 4 probe, compatibile cu Garmin, Strava, Coros, Suunto și telefon.",
  },
  {
    q: "Ce cauză caritabilă susține Mediaș Summer Trails?",
    a: "10% din fiecare taxă de înscriere la MST 2027 merge către proiectul «Bursele Specialiștilor», sprijinind terapeuții de la Centrul Terapeutic Pruncul Isus Mediaș și Asociația Sfântul Casian.",
  },
];

const GENERAL_FAQ_SCHEMA = [
  {
    q: "Pot să vin dacă nu am experiență?",
    a: "Da! Grupul nostru este deschis oricui. Alergăm în ritm confortabil și nimeni nu rămâne singur pe traseu.",
  },
  {
    q: "Când au loc alergările?",
    a: "De obicei ne întâlnim marți și joi. Ora și ziua exactă sunt anunțate pe pagina noastră de Facebook Binderbubi Backyard Running.",
  },
  {
    q: "Cum pot descărca și folosi un fișier GPX?",
    a: "Pe pagina Trasee sau în paginile concursurilor poți explora traseul direct pe harta interactivă și poți apăsa «Descarcă GPX» pentru a-l încărca în Garmin Connect, Strava, Coros, Suunto sau aplicații de navigație.",
  },
  {
    q: "Cum pot susține Asociația Binderbubi Run & Hike?",
    a: "Poți redirecționa gratuit 3,5% din impozitul pe venit prin Formularul 230 de pe pagina Asociației, poți solicita un contract de sponsorizare pentru firme la medias.run@gmail.com sau poți dona în contul UniCredit Bank Mediaș RO41BACX0000004241256000.",
  },
];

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
    endDate: "2027-06-19T17:00:00+03:00",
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
    organizer: {
      "@type": "Organization",
      name: ORG_NAME,
      url: origin,
    },
    offers: {
      "@type": "Offer",
      url: "https://cronohub.ro/events/medias-summer-trails-2027/registration",
      availability: "https://schema.org/InStock",
      priceCurrency: "RON",
    },
  };
}

const STATIC_META = {
  "/": {
    h1: "Asociația Binderbubi Run & Hike",
    title: "Asociația Binderbubi Run & Hike | Alergare Mediaș, Concursuri Trail 2027 & Proiecte Caritabile",
    description:
      "Asociația Binderbubi Run & Hike Mediaș: alergări săptămânale, trasee GPX, competiții de trail precum Mediaș Summer Trails 2027 (MST) și proiectul caritabil Bursele Specialiștilor.",
    image: "/images/hero1.webp",
  },
  "/asociatie": {
    h1: "Asociația Binderbubi Run & Hike",
    canonicalPath: "/",
    title: "Asociația Binderbubi Run & Hike | Alergare Mediaș, Concursuri Trail 2027 & Proiecte Caritabile",
    description:
      "Asociația Binderbubi Run & Hike Mediaș: alergări săptămânale, trasee GPX, competiții de trail precum Mediaș Summer Trails 2027 (MST) și proiectul caritabil Bursele Specialiștilor.",
    image: "/images/hero1.webp",
  },
  "/alergari": {
    h1: "Binderbubi Backyard Running — Alergări Săptămânale & Trasee GPX",
    crumb: "Alergări săptămânale",
    title: "Alergări Săptămânale Mediaș — Binderbubi Backyard Running & Trasee GPX",
    description:
      "Alergările săptămânale de grup Binderbubi Backyard Running din Mediaș (marți și joi) și șapte trasee de alergare trail și șosea cu hărți interactive și descărcare GPX.",
    image: "/images/hero1.webp",
  },
  "/bursele-specialistilor": {
    h1: "Bursele Specialiștilor — Împreună putem face mai mult!",
    crumb: "Bursele Specialiștilor",
    title: "Bursele Specialiștilor — Proiect Caritabil Mediaș | Binderbubi Run & Hike",
    description:
      "Proiectul caritabil Bursele Specialiștilor (obiectiv 30.000 lei) al Asociației Binderbubi Run & Hike: sprijinim terapeuții de la Centrul Terapeutic Pruncul Isus și Asociația Sfântul Casian din Mediaș.",
    image: "/images/hero1.webp",
  },
  "/trasee": {
    h1: "Trasee de Alergare Recomandate în Mediaș",
    crumb: "Trasee GPX",
    title: "Trasee de Alergare Mediaș cu Hărți GPX Interactive | medias.run",
    description:
      "Șapte trasee de alergare trail și șosea testate în jurul Mediașului, de la 4 km la 21 km pe Via Transilvanica, cu hărți interactive, profil de elevație și descărcare GPX.",
    image: "/images/hero1.webp",
  },
  "/articole": {
    h1: "Articole Comunitate",
    crumb: "Articole",
    title: "Articole & Noutăți Comunitate | Binderbubi Run & Hike Mediaș",
    description:
      "Citește povești de pe poteci, rapoarte de la competiții, anunțuri oficiale și vești despre acțiunile caritabile ale Asociației Binderbubi Run & Hike.",
    image: "/images/hero1.webp",
  },
  "/galerie": {
    h1: "Galerie Foto — Binderbubi Run & Hike",
    crumb: "Galerie Foto",
    title: "Galerie Foto Albume Alergare & Evenimente Mediaș | medias.run",
    description:
      "Albume foto din alergările de grup, concursurile și evenimentele organizate de Asociația Binderbubi Run & Hike în Mediaș. Răsfoiește și descarcă pozele la calitate HD.",
    image: "/images/hero1.webp",
  },
  "/coffeerun": {
    h1: "Mediaș Coffee Run – 6 Decembrie 2026",
    crumb: "Mediaș Coffee Run",
    title: "Mediaș Coffee Run – 6 Decembrie 2026 | Alergare Caritabilă Aterm",
    description:
      "Pe 6 decembrie 2026 la Aterm Mediaș alergăm pentru Bursele Specialiștilor: trasee GPX de 10 km, 5 km și 500 m copii, regulament și detalii de înscriere.",
    image: "/images/evenimente/coffeerun6dec.webp",
  },
  "/coffeerun2": {
    h1: "Mediaș Coffee Run – 1 Iunie",
    crumb: "Coffee Run 1 Iunie",
    title: "Coffee Run 1 Iunie Mediaș | Alergare Comunitară pentru Educație",
    description:
      "Ediția de 1 Iunie a Mediaș Coffee Run: patru trasee în centrul orașului cu hărți GPX interactive, organizată pentru susținerea echipei de robotică The Resistance.",
    image: "/images/evenimente/coffeerun.webp",
  },
  "/coffeerunandwine": {
    h1: "Coffee Run & Wine – Via Medwine",
    crumb: "Coffee Run & Wine",
    title: "Coffee Run & Wine – Via Medwine Mediaș | Trasee GPX și Detalii",
    description:
      "Alergare printre viile Medwine din Mediaș: traseele Wine Run (5 km), Coffee Run (2,25 km) și Kids Run (650 m) cu hărți interactive și fișiere GPX.",
    image: "/images/evenimente/coffeerunandwine2.webp",
  },
  "/summertrails": {
    h1: "Mediaș Summer Trails 2027 (MST)",
    crumb: "Mediaș Summer Trails 2027",
    title: "Mediaș Summer Trails 2027 (MST) — Concurs de Alergare Trail în Mediaș, Sibiu",
    description:
      "Înscrie-te la Mediaș Summer Trails (MST 2027), concurs de alergare trail pe 19 iunie 2027 în Mediaș, jud. Sibiu: probe 24K, 12K, 6.5K și Family Run cu trasee GPX.",
    image: "/images/evenimente/summertrails1.webp",
  },
  "/mst": {
    canonicalPath: "/summertrails",
    h1: "Mediaș Summer Trails 2027 (MST)",
    crumb: "Mediaș Summer Trails 2027",
    title: "Mediaș Summer Trails 2027 (MST) — Concurs de Alergare Trail în Mediaș, Sibiu",
    description:
      "Înscrie-te la Mediaș Summer Trails (MST 2027), concurs de alergare trail pe 19 iunie 2027 în Mediaș, jud. Sibiu: probe 24K, 12K, 6.5K și Family Run cu trasee GPX.",
    image: "/images/evenimente/summertrails1.webp",
  },
  "/autism24h": {
    h1: "Autism 24h Mamaia",
    crumb: "Autism 24h",
    title: "Autism 24h Mamaia – Echipele din Mediaș | Binderbubi Run & Hike",
    description:
      "24 de alergători din Mediaș, 24 de ore de alergare pe nisip la Autism 24h Mamaia pentru terapia copiilor cu autism. Vezi proiectele și echipele noastre.",
    image: "/images/evenimente/autism24h.webp",
  },
  "/provocare": {
    h1: "Aleargă pe Străzile Mediașului",
    crumb: "Provocare MST",
    title: "Provocare: Aleargă pe Străzile Mediașului | Mediaș Summer Trails",
    description:
      "Desenează prin alergare cel mai lung traseu valid pe străzile din Mediaș și câștigă o înscriere gratuită la Mediaș Summer Trails. Vezi regulamentul complet.",
    image: "/images/exemplu.webp",
  },
  "/faq": {
    h1: "Întrebări Frecvente",
    crumb: "FAQ",
    title: "Întrebări Frecvente (FAQ) | Alergări, GPX, Sponsorizări & IBAN",
    description:
      "Răspunsuri rapide despre alergările de grup din Mediaș, utilizarea fișierelor GPX și cum poți susține Asociația Binderbubi Run & Hike prin Formularul 230 sau donații.",
    image: "/images/hero1.webp",
  },
  "/politica-confidentialitate": {
    h1: "Politică de Confidențialitate",
    crumb: "Politică de Confidențialitate",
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
        title: `${album.title} — Galerie Foto | Binderbubi Run & Hike`,
        description:
          album.description ||
          `Album foto ${album.title} (${photoCount} fotografii) — Asociația Binderbubi Run & Hike Mediaș.`,
        coverUrl: album.cover_url || photos?.[0]?.webp_url || "",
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
    /^\/articole\/[^/]+$/.test(normalizedPath) ||
    /^\/concurs\/[^/]+$/.test(normalizedPath) ||
    /^\/galerie\/[^/]+$/.test(normalizedPath);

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
  const jsonLdBlocks = [];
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

    // Semantic SSR fallback inside #root (including crawlable internal links) so non-JS crawlers see H1, summary, and site navigation immediately.
    if (meta.h1) {
      const navHtml = `<nav aria-label="Navigație" class="flex flex-wrap gap-4 text-xs font-mono uppercase mb-8 text-ink/70"><a href="/">Asociație</a><a href="/alergari">Alergări săptămânale</a><a href="/summertrails">MST 2027</a><a href="/galerie">Galerie</a><a href="/bursele-specialistilor">Bursele Specialiștilor</a><a href="/articole">Articole</a><a href="/faq">FAQ</a></nav>`;
      const ssrShell = `<div id="root"><main class="min-h-screen bg-paper text-ink max-w-4xl mx-auto px-6 py-16">${navHtml}<h1 class="font-display text-4xl md:text-6xl font-black uppercase mb-4">${escapeHtml(meta.h1)}</h1><p class="text-ink/75 text-base md:text-lg leading-relaxed">${escapeHtml(meta.description)}</p></main></div>`;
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

    // Route-specific Structured Data (JSON-LD) & MST Apple/PWA icons
    // Keep site-wide <link rel="icon"> as BRH so Google Search always uses the BRH domain favicon.
    if (normalizedPath === "/summertrails" || normalizedPath === "/mst") {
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
      jsonLdBlocks.push(buildFaqJsonLd(MST_FAQ_SCHEMA));
    } else if (normalizedPath === "/faq") {
      jsonLdBlocks.push(buildFaqJsonLd(GENERAL_FAQ_SCHEMA));
    }

    if (initial?.type === "article" && initial.item) {
      jsonLdBlocks.push({
        "@context": "https://schema.org",
        "@type": "BlogPosting",
        headline: initial.item.title,
        description: initial.description,
        url: canonicalUrl,
        datePublished: initial.item.published_at,
        dateModified: initial.item.updated_at || initial.item.published_at,
        ...(initial.coverUrl
          ? { image: [toAbsoluteUrl(initial.coverUrl, canonicalOrigin)] }
          : {}),
        author: { "@type": "Organization", name: ORG_NAME, url: canonicalOrigin },
        publisher: {
          "@type": "Organization",
          name: ORG_NAME,
          url: canonicalOrigin,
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
      jsonLdBlocks.push({
        "@context": "https://schema.org",
        "@type": "SportsEvent",
        name: initial.item.title,
        description: initial.description,
        url: canonicalUrl,
        ...(initial.item.event_date ? { startDate: initial.item.event_date } : {}),
        ...(initial.coverUrl
          ? { image: [toAbsoluteUrl(initial.coverUrl, canonicalOrigin)] }
          : {}),
        eventStatus: "https://schema.org/EventScheduled",
        eventAttendanceMode: "https://schema.org/OfflineEventAttendanceMode",
        sport: "Running",
        location: {
          "@type": "Place",
          name: initial.item.location || initial.item.eyebrow || "Mediaș",
          address: {
            "@type": "PostalAddress",
            addressLocality: initial.item.eyebrow || "Mediaș",
            addressCountry: "RO",
          },
        },
        organizer: { "@type": "Organization", name: ORG_NAME, url: canonicalOrigin },
        ...(initial.item.register_url
          ? {
              offers: {
                "@type": "Offer",
                url: initial.item.register_url,
                availability: "https://schema.org/InStock",
                priceCurrency: "RON",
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
        author: { "@type": "Organization", name: ORG_NAME, url: canonicalOrigin },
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
