-- Schema completă Cloudflare D1 pentru medias.run
-- Rulează pe producție cu: npx wrangler d1 execute medias-run-views --remote --file=schema.sql
-- Rulează local cu:       npx wrangler d1 execute medias-run-views --local --file=schema.sql

CREATE TABLE IF NOT EXISTS daily_views (
  day   TEXT PRIMARY KEY,           -- YYYY-MM-DD (ora Mediașului)
  views INTEGER NOT NULL DEFAULT 0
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
