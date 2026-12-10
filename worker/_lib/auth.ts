import type { D1, Env } from "./env";

/*
 * Dashboard sign-in: each person has their own email and password in the staff table; admins add, remove and
 * reset people in Settings → Staff. Sign-ins last until the person logs out or is removed (400 days, the most a browser keeps a cookie). Passwords are salted PBKDF2-SHA256 hashes (scripts/add-staff.mjs writes the same format).
 * The session cookie holds a random token; the sessions table keeps only its SHA-256.
 */
export type Staff = { email: string; name: string; role: "admin" | "member" };

const ITER = 100_000; // the most Workers' PBKDF2 allows
const DAYS = 400;
const COOKIE = "ab_session";
const enc = new TextEncoder();
const b64 = (u: Uint8Array) => btoa(String.fromCharCode(...u));
const unb64 = (s: string): Uint8Array<ArrayBuffer> => Uint8Array.from(atob(s), (c) => c.charCodeAt(0));
const hex = (u: ArrayBuffer) => [...new Uint8Array(u)].map((b) => b.toString(16).padStart(2, "0")).join("");
const sha = async (s: string) => hex(await crypto.subtle.digest("SHA-256", enc.encode(s)));

async function pbkdf2(password: string, salt: Uint8Array<ArrayBuffer>, iterations: number) {
  const key = await crypto.subtle.importKey("raw", enc.encode(password), "PBKDF2", false, ["deriveBits"]);
  return new Uint8Array(await crypto.subtle.deriveBits({ name: "PBKDF2", hash: "SHA-256", salt, iterations }, key, 256));
}

export async function hashPassword(password: string) {
  const salt = crypto.getRandomValues(new Uint8Array(16));
  return `pbkdf2$${ITER}$${b64(salt)}$${b64(await pbkdf2(password, salt, ITER))}`;
}

export async function checkPassword(password: string, stored: string) {
  const [alg, iter, salt, hash] = stored.split("$");
  if (alg !== "pbkdf2" || !salt || !hash) return false;
  const got = await pbkdf2(password, unb64(salt), Number(iter));
  const want = unb64(hash);
  if (got.length !== want.length) return false;
  let diff = 0;
  for (let i = 0; i < got.length; i++) diff |= got[i] ^ want[i];
  return diff === 0;
}

/** A temporary password an admin can send on WhatsApp: no look-alike characters. */
export function tempPassword() {
  const abc = "abcdefghjkmnpqrstuvwxyzABCDEFGHJKMNPQRSTUVWXYZ23456789";
  return [...crypto.getRandomValues(new Uint8Array(12))].map((b) => abc[b % abc.length]).join("");
}

const cookie = (value: string, maxAge: number) => `${COOKIE}=${value}; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=${maxAge}`;
const readToken = (request: Request) => (request.headers.get("cookie") ?? "").match(new RegExp(`(?:^|;\\s*)${COOKIE}=([^;]+)`))?.[1] ?? null;

/** Starts a session for this email; returns the Set-Cookie header. */
export async function startSession(db: D1, email: string) {
  const token = b64(crypto.getRandomValues(new Uint8Array(32))).replace(/[+/=]/g, (c) => ({ "+": "-", "/": "_", "=": "" })[c] ?? "");
  await db.prepare("DELETE FROM sessions WHERE expires < ?").bind(Date.now()).run();
  await db.prepare("INSERT INTO sessions (token, email, expires) VALUES (?, ?, ?)").bind(await sha(token), email, Date.now() + DAYS * 864e5).run();
  return cookie(token, DAYS * 86400);
}

/** Ends this browser's session; returns the Set-Cookie header that clears it. */
export async function endSession(request: Request, db: D1) {
  const token = readToken(request);
  if (token) await db.prepare("DELETE FROM sessions WHERE token = ?").bind(await sha(token)).run();
  return cookie("", 0);
}

/** The signed-in staff member, or null. */
export async function currentStaff(request: Request, env: Env): Promise<Staff | null> {
  const host = new URL(request.url).hostname;
  if (env.DEV_ADMIN_EMAIL && (host === "localhost" || host === "127.0.0.1")) return { email: env.DEV_ADMIN_EMAIL, name: "Local", role: "admin" };
  const token = readToken(request);
  if (!token) return null;
  const row = await env.DB.prepare("SELECT st.email, st.name, st.role, s.expires FROM sessions s JOIN staff st ON st.email = s.email WHERE s.token = ?")
    .bind(await sha(token)).first<Staff & { expires: number }>();
  if (!row || row.expires < Date.now()) return null;
  return { email: row.email, name: row.name, role: row.role === "admin" ? "admin" : "member" };
}

/** Rate limit for sign-in: 10 failures per email or 20 per visitor in 15 minutes. */
const WINDOW = 15 * 60e3;
export async function visitorKey(request: Request) {
  return `ip:${(await sha(`autobahn:${request.headers.get("cf-connecting-ip") ?? "local"}`)).slice(0, 24)}`;
}
export async function tooManyFails(db: D1, email: string, visitor: string) {
  const since = Date.now() - WINDOW;
  const count = async (key: string) => (await db.prepare("SELECT COUNT(*) AS c FROM login_fails WHERE key = ? AND at > ?").bind(key, since).first<{ c: number }>())?.c ?? 0;
  return (await count(`email:${email}`)) >= 10 || (await count(visitor)) >= 20;
}
export async function recordFail(db: D1, email: string, visitor: string) {
  await db.prepare("DELETE FROM login_fails WHERE at < ?").bind(Date.now() - WINDOW).run();
  await db.batch([
    db.prepare("INSERT INTO login_fails (key, at) VALUES (?, ?)").bind(`email:${email}`, Date.now()),
    db.prepare("INSERT INTO login_fails (key, at) VALUES (?, ?)").bind(visitor, Date.now()),
  ]);
}
