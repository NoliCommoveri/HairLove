// The prototype's feedback store: comments, answers and phone-check results, replies, small pictures, keys,
// and short-lived passkey tests and rate counts. Plan: §17.4, §17.5.
export default `
CREATE TABLE proto_config (k TEXT PRIMARY KEY, v TEXT NOT NULL);
CREATE TABLE proto_feedback (
  id TEXT PRIMARY KEY,
  kind TEXT NOT NULL,
  proto_version TEXT NOT NULL,
  screen TEXT NOT NULL,
  params TEXT NOT NULL DEFAULT '{}',
  hat TEXT NOT NULL DEFAULT '',
  target TEXT NOT NULL DEFAULT '',
  target_text TEXT NOT NULL DEFAULT '',
  css_path TEXT NOT NULL DEFAULT '',
  x REAL,
  y REAL,
  viewport TEXT NOT NULL DEFAULT '',
  device TEXT NOT NULL DEFAULT '',
  text TEXT NOT NULL DEFAULT '',
  has_photo INTEGER NOT NULL DEFAULT 0,
  author TEXT NOT NULL DEFAULT '',
  status TEXT NOT NULL DEFAULT 'open',
  fixed_in TEXT NOT NULL DEFAULT '',
  created_at INTEGER NOT NULL,
  updated_at INTEGER NOT NULL
);
CREATE INDEX proto_feedback_status ON proto_feedback (status, screen);
CREATE TABLE proto_replies (
  id TEXT PRIMARY KEY,
  feedback_id TEXT NOT NULL,
  author TEXT NOT NULL,
  text TEXT NOT NULL,
  created_at INTEGER NOT NULL
);
CREATE INDEX proto_replies_feedback ON proto_replies (feedback_id, created_at);
CREATE TABLE proto_photos (feedback_id TEXT PRIMARY KEY, jpeg BLOB NOT NULL, created_at INTEGER NOT NULL);
CREATE TABLE proto_passkeys (id TEXT PRIMARY KEY, challenge TEXT NOT NULL, credential TEXT NOT NULL DEFAULT '', public_key TEXT NOT NULL DEFAULT '', expires_at INTEGER NOT NULL);
CREATE TABLE proto_hits (k TEXT PRIMARY KEY, n INTEGER NOT NULL, expires_at INTEGER NOT NULL);
`;
