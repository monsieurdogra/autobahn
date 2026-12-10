-- Dashboard sign-in. Everyone signs in with their own email and password; admins add and remove people in Settings.
-- Passwords are stored only as salted PBKDF2-SHA256 hashes.
CREATE TABLE IF NOT EXISTS staff (
  email TEXT PRIMARY KEY,
  name TEXT NOT NULL DEFAULT '',
  role TEXT NOT NULL DEFAULT 'member', -- 'admin' can manage people; 'member' can do everything else
  pass TEXT NOT NULL,
  created_at TEXT NOT NULL
);

-- Signed-in browsers. The cookie holds a random token; only its SHA-256 is kept here.
CREATE TABLE IF NOT EXISTS sessions (
  token TEXT PRIMARY KEY,
  email TEXT NOT NULL,
  expires INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS sessions_email ON sessions (email);

-- Failed sign-ins per visitor and per email, to slow down password guessing.
CREATE TABLE IF NOT EXISTS login_fails (
  key TEXT NOT NULL,
  at INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS login_fails_key ON login_fails (key, at);
