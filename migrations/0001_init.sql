-- Dashboard data. Every record is a JSON document, grouped by kind:
--   vehicle  the cars (the public site is rebuilt from these on Publish)
--   drive    test-drive requests        sell     sell-your-car requests
--   enquiry  enquiries and loan checks  review   customer reviews
--   faq      questions and answers on the home page
CREATE TABLE IF NOT EXISTS records (
  kind TEXT NOT NULL,
  id TEXT NOT NULL,
  data TEXT NOT NULL,
  updated_at TEXT NOT NULL,
  PRIMARY KEY (kind, id)
);
CREATE INDEX IF NOT EXISTS records_updated ON records (kind, updated_at);

-- One-off documents: showroom settings, assistant settings, and publish state.
CREATE TABLE IF NOT EXISTS settings (
  key TEXT PRIMARY KEY,
  data TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

-- Public form submissions per visitor (hashed IP), to turn away floods.
CREATE TABLE IF NOT EXISTS hits (
  ip TEXT NOT NULL,
  at INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS hits_ip ON hits (ip, at);
