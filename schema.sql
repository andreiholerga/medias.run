-- Schema completă Cloudflare D1 pentru medias.run
-- Rulează pe producție cu: npx wrangler d1 execute medias-run-views --remote --file=schema.sql
-- Rulează local cu:       npx wrangler d1 execute medias-run-views --local --file=schema.sql

CREATE TABLE IF NOT EXISTS daily_views (
  day   TEXT PRIMARY KEY,           -- YYYY-MM-DD (ora Mediașului)
  views INTEGER NOT NULL DEFAULT 0
);

-- Vizualizări pe oră și pagină (păstrate 30 de zile, curățate automat)
CREATE TABLE IF NOT EXISTS hourly_page_views (
  hour  TEXT NOT NULL,              -- YYYY-MM-DDTHH (UTC)
  path  TEXT NOT NULL,              -- rută normalizată, ex: /summertrails
  views INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY (hour, path)
);

CREATE INDEX IF NOT EXISTS idx_hpv_path_hour
  ON hourly_page_views(path, hour);

-- Vizualizări zilnice pe pagină (păstrate permanent)
CREATE TABLE IF NOT EXISTS daily_page_views (
  day   TEXT NOT NULL,              -- YYYY-MM-DD (Europe/Bucharest)
  path  TEXT NOT NULL,
  views INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY (day, path)
);

CREATE INDEX IF NOT EXISTS idx_dpv_path_day
  ON daily_page_views(path, day);

-- Total vizualizări per pagină pentru citiri O(1) pe articole și în admin
CREATE TABLE IF NOT EXISTS page_totals (
  path       TEXT PRIMARY KEY,
  views      INTEGER NOT NULL DEFAULT 0,
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

-- Click-uri pe butoane pe oră (păstrate 30 de zile, curățate automat)
CREATE TABLE IF NOT EXISTS hourly_events (
  hour   TEXT NOT NULL,             -- YYYY-MM-DDTHH (UTC)
  event  TEXT NOT NULL,             -- mst_register | high_five | formular_230 | landsat_banner
  path   TEXT NOT NULL,
  clicks INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY (hour, event, path)
);

-- Click-uri zilnice pe butoane (păstrate permanent)
CREATE TABLE IF NOT EXISTS daily_events (
  day    TEXT NOT NULL,             -- YYYY-MM-DD (Europe/Bucharest)
  event  TEXT NOT NULL,
  path   TEXT NOT NULL,
  clicks INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY (day, event, path)
);

-- Surse de trafic fără cookie-uri (doar hostname-ul referrer-ului extern sau 'direct')
CREATE TABLE IF NOT EXISTS daily_referrers (
  day    TEXT NOT NULL,             -- YYYY-MM-DD (Europe/Bucharest)
  host   TEXT NOT NULL,
  visits INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY (day, host)
);

CREATE TABLE IF NOT EXISTS articles (
  id           INTEGER PRIMARY KEY AUTOINCREMENT,
  slug         TEXT NOT NULL UNIQUE,
  title        TEXT NOT NULL,
  excerpt      TEXT NOT NULL DEFAULT '',
  content      TEXT NOT NULL,
  cover_url    TEXT NOT NULL DEFAULT '',
  category     TEXT NOT NULL DEFAULT 'Noutăți',
  published_at TEXT NOT NULL,       -- YYYY-MM-DD
  status       TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'published')),
  created_at   TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at   TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE INDEX IF NOT EXISTS idx_articles_status_date
  ON articles(status, published_at DESC);

CREATE TABLE IF NOT EXISTS races (
  id            INTEGER PRIMARY KEY AUTOINCREMENT,
  slug          TEXT NOT NULL UNIQUE,
  title         TEXT NOT NULL,
  eyebrow       TEXT NOT NULL DEFAULT 'Mediaș',
  event_date    TEXT NOT NULL,      -- YYYY-MM-DDTHH:mm
  date_label    TEXT NOT NULL DEFAULT '',
  location      TEXT NOT NULL DEFAULT '',
  location_url  TEXT NOT NULL DEFAULT '',
  summary       TEXT NOT NULL DEFAULT '',
  description   TEXT NOT NULL DEFAULT '',
  rules         TEXT NOT NULL DEFAULT '',
  rules_pdf_url TEXT NOT NULL DEFAULT '',
  register_url  TEXT NOT NULL DEFAULT '',
  cover_url     TEXT NOT NULL DEFAULT '',
  accent_color  TEXT NOT NULL DEFAULT '#C7361F',
  status        TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'published')),
  created_at    TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at    TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE INDEX IF NOT EXISTS idx_races_status_date
  ON races(status, event_date DESC);

CREATE TABLE IF NOT EXISTS race_routes (
  id          INTEGER PRIMARY KEY AUTOINCREMENT,
  race_id     INTEGER NOT NULL REFERENCES races(id) ON DELETE CASCADE,
  name        TEXT NOT NULL,
  distance_km REAL,
  elevation_m INTEGER,
  surface     TEXT NOT NULL DEFAULT 'trail',
  description TEXT NOT NULL DEFAULT '',
  gpx_url     TEXT NOT NULL,
  sort_order  INTEGER NOT NULL DEFAULT 0
);

CREATE INDEX IF NOT EXISTS idx_race_routes_race
  ON race_routes(race_id, sort_order ASC);

-- Stocare media fallback în D1 (folosită automat dacă binding-ul R2 `MEDIA` nu este configurat)
CREATE TABLE IF NOT EXISTS media_blobs (
  key          TEXT PRIMARY KEY,
  content_type TEXT NOT NULL,
  data         BLOB NOT NULL,
  size         INTEGER NOT NULL,
  created_at   TEXT NOT NULL DEFAULT (datetime('now'))
);

-- Sesiuni admin revocabile (permite invalidarea reală la logout)
CREATE TABLE IF NOT EXISTS admin_sessions (
  id         TEXT PRIMARY KEY,
  expires_at INTEGER NOT NULL,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE INDEX IF NOT EXISTS idx_admin_sessions_exp
  ON admin_sessions(expires_at);

-- Limitare brute-force la autentificare (stochează doar hash SHA-256 al IP-ului, fără IP-uri în clar)
CREATE TABLE IF NOT EXISTS auth_rate_limits (
  ip_hash      TEXT PRIMARY KEY,
  attempts     INTEGER NOT NULL DEFAULT 0,
  window_start INTEGER NOT NULL,
  locked_until INTEGER NOT NULL DEFAULT 0
);

-- Galerie foto: bibliotecă de sigle presetate (PNG/WebP transparente)
CREATE TABLE IF NOT EXISTS gallery_logos (
  id         INTEGER PRIMARY KEY AUTOINCREMENT,
  name       TEXT NOT NULL,
  image_url  TEXT NOT NULL,
  r2_key     TEXT NOT NULL,
  width      INTEGER,
  height     INTEGER,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

-- Galerie foto: albume + configurație implicită de watermark
CREATE TABLE IF NOT EXISTS gallery_albums (
  id                 INTEGER PRIMARY KEY AUTOINCREMENT,
  slug               TEXT NOT NULL UNIQUE,
  title              TEXT NOT NULL,
  description        TEXT NOT NULL DEFAULT '',
  event_date         TEXT NOT NULL DEFAULT '',
  cover_url          TEXT NOT NULL DEFAULT '',
  cover_r2_key       TEXT NOT NULL DEFAULT '',
  watermark_position TEXT NOT NULL DEFAULT 'bottom-right' CHECK (
    watermark_position IN (
      'top-left', 'top-center', 'top-right',
      'bottom-left', 'bottom-center', 'bottom-right'
    )
  ),
  watermark_logo_ids TEXT NOT NULL DEFAULT '[]',
  watermark_scale    REAL NOT NULL DEFAULT 0.09,
  watermark_opacity  REAL NOT NULL DEFAULT 0.92,
  status             TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'published')),
  category           TEXT NOT NULL DEFAULT 'events' CHECK (category IN ('events', 'weekly')),
  is_private         INTEGER NOT NULL DEFAULT 0,
  access_code        TEXT NOT NULL DEFAULT '',
  sort_order         INTEGER NOT NULL DEFAULT 0,
  created_at         TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at         TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE INDEX IF NOT EXISTS idx_gallery_albums_status_date
  ON gallery_albums(status, event_date DESC, id DESC);

-- Galerie foto: poze (varianta WebP pentru grid + varianta 4K JPEG pentru carusel/descărcare)
CREATE TABLE IF NOT EXISTS gallery_photos (
  id              INTEGER PRIMARY KEY AUTOINCREMENT,
  album_id        INTEGER NOT NULL REFERENCES gallery_albums(id) ON DELETE CASCADE,
  filename        TEXT NOT NULL,
  webp_url        TEXT NOT NULL,
  webp_r2_key     TEXT NOT NULL,
  original_url    TEXT NOT NULL,
  original_r2_key TEXT NOT NULL,
  width           INTEGER,
  height          INTEGER,
  original_size   INTEGER NOT NULL DEFAULT 0,
  sort_order      INTEGER NOT NULL DEFAULT 0,
  created_at      TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE INDEX IF NOT EXISTS idx_gallery_photos_album
  ON gallery_photos(album_id, sort_order ASC, id ASC);

-- Setări configurabile ale site-ului (ex: progresul campaniei Bursele Specialiștilor)
CREATE TABLE IF NOT EXISTS site_settings (
  key        TEXT PRIMARY KEY,
  value      TEXT NOT NULL,
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

INSERT OR IGNORE INTO site_settings (key, value)
VALUES ('burse_progress', '{"raised":10436,"goal":30000}');
