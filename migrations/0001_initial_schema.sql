-- Состояние синхронизации (checkpoint)
CREATE TABLE IF NOT EXISTS _sync_state (
  key TEXT PRIMARY KEY,
  value TEXT NOT NULL,
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

-- Кандидаты (отели >= MIN_ROOMS)
CREATE TABLE IF NOT EXISTS candidates (
  id TEXT PRIMARY KEY,
  full_name TEXT NOT NULL,
  short_name TEXT,
  region_id INTEGER,
  region_name TEXT,
  address TEXT,
  rooms_count INTEGER NOT NULL,
  hotel_type_id INTEGER,
  hotel_type_name TEXT,
  category_id INTEGER,
  category_name TEXT,
  owner_inn TEXT,
  owner_name TEXT,
  owner_ogrn TEXT,
  register_record TEXT,
  register_record_date TEXT,
  status_id INTEGER,
  status_name TEXT,
  photo_id TEXT,
  first_seen_at TEXT NOT NULL DEFAULT (datetime('now')),
  last_updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

-- Индекс для фильтрации и пагинации
CREATE INDEX IF NOT EXISTS idx_candidates_rooms ON candidates(rooms_count DESC);
CREATE INDEX IF NOT EXISTS idx_candidates_region ON candidates(region_id);
