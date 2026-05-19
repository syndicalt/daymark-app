PRAGMA foreign_keys = ON;

CREATE TABLE IF NOT EXISTS pages (
  id TEXT PRIMARY KEY,
  url TEXT NOT NULL,
  title TEXT NOT NULL,
  text TEXT NOT NULL,
  visit_started_at TEXT NOT NULL,
  visit_ended_at TEXT NOT NULL,
  memory_state TEXT NOT NULL CHECK (memory_state IN ('remembered', 'session_only', 'private', 'forgotten')),
  embedding_json TEXT NOT NULL,
  copied_text INTEGER NOT NULL CHECK (copied_text IN (0, 1)),
  downloaded INTEGER NOT NULL CHECK (downloaded IN (0, 1)),
  bookmarked INTEGER NOT NULL CHECK (bookmarked IN (0, 1)),
  revisited INTEGER NOT NULL CHECK (revisited IN (0, 1)),
  created_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS pages_url_idx ON pages(url);
CREATE INDEX IF NOT EXISTS pages_visit_started_at_idx ON pages(visit_started_at);
CREATE INDEX IF NOT EXISTS pages_memory_state_idx ON pages(memory_state);
