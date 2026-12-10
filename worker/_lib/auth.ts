import { getSetting } from "./db";
import type { D1, Env } from "./env";

/*
 * Dashboard sign-in: one login (email and password) for the showroom, like the old site's admin.
 * It lives in the settings table under the key "login", which no API ever returns. The password is a salted
 * PBKDF2-SHA256 hash. The session cookie is signed with a random key kept beside it; changing the sign-in details
 * replaces the key, which signs every browser out.
 *
 * Forgotten password: in the Cloudflare dashboard, D1 → autobahn → Console, run
 *   DELETE FROM settings WHERE key = 'login';
 * and the next visit to /admin/ asks to create the login again.
 */
export type Login = { email: string; pass: string; key: string };

const ITER = 100_000; // the most Workers' PBKDF2 allows
const DAYS = 30;
const COOKIE = "ab_session";
const enc = new TextEncoder();
const b64 = (u: Uint8Array) => btoa(String.fromCharCode(...u));
const unb64 = (s: string): Uint8Array<ArrayBuffer> => Uint8Array.from(atob(s), (c) => c.charCodeAt(0));
const b64url = (u: Uint8Array) => b64(u).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
const hex = (u: ArrayBuffer) => [...new Uint8Array(u)].map((b) => b.toString(16).padStart(2, "0")).join("");

export const getLogin = (db: D1) => getSetting<Login>(db, "login");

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
  return same(await pbkdf2(password, unb64(salt), Number(iter)), unb64(hash));
}

function same(a: Uint8Array, b: Uint8Array) {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a[i] ^ b[i];
  return diff === 0;
}

/** A fresh key for signing session cookies; replacing it signs every browser out. */
export const newKey = () => hex(crypto.getRandomValues(new Uint8Array(32)).buffer);

/** A new login record: hashed password and a fresh signing key. */
export async function makeLogin(email: string, password: string): Promise<Login> {
  return { email: email.trim().toLowerCase(), pass: await hashPassword(password), key: newKey() };
}

async function sign(key: string, payload: string) {
  const k = await crypto.subtle.importKey("raw", enc.encode(key), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  return b64url(new Uint8Array(await crypto.subtle.sign("HMAC", k, enc.encode(payload))));
}

const cookie = (value: string, maxAge: number) => `${COOKIE}=${value}; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=${maxAge}`;
export const clearCookie = cookie("", 0);

/** The Set-Cookie header that signs this browser in for 30 days. */
export async function sessionCookie(login: Login) {
  const payload = b64url(enc.encode(JSON.stringify({ e: login.email, x: Date.now() + DAYS * 864e5 })));
  return cookie(`${payload}.${await sign(login.key, payload)}`, DAYS * 86400);
}

/** The signed-in email, or null. */
export async function currentUser(request: Request, env: Env): Promise<string | null> {
  const host = new URL(request.url).hostname;
  if (env.DEV_ADMIN_EMAIL && (host === "localhost" || host === "127.0.0.1")) return env.DEV_ADMIN_EMAIL;
  const token = (request.headers.get("cookie") ?? "").match(new RegExp(`(?:^|;\\s*)${COOKIE}=([^;]+)`))?.[1];
  const [payload, sig] = token?.split(".") ?? [];
  if (!payload || !sig) return null;
  const login = await getLogin(env.DB);
  if (!login || !same(enc.encode(await sign(login.key, payload)), enc.encode(sig))) return null;
  try {
    const { e, x } = JSON.parse(atob(payload.replace(/-/g, "+").replace(/_/g, "/"))) as { e: string; x: number };
    return e === login.email && x > Date.now() ? e : null;
  } catch {
    return null;
  }
}

/** Slows down guessing: 10 wrong passwords per visitor in 15 minutes. */
const WINDOW = 15 * 60e3;
async function visitor(request: Request) {
  const raw = request.headers.get("cf-connecting-ip") ?? "local";
  return `login:${hex(await crypto.subtle.digest("SHA-256", enc.encode(`autobahn:${raw}`))).slice(0, 24)}`;
}
export async function tooManyFails(db: D1, request: Request) {
  const c = await db.prepare("SELECT COUNT(*) AS c FROM hits WHERE ip = ? AND at > ?").bind(await visitor(request), Date.now() - WINDOW).first<{ c: number }>();
  return (c?.c ?? 0) >= 10;
}
export async function recordFail(db: D1, request: Request) {
  await db.prepare("INSERT INTO hits (ip, at) VALUES (?, ?)").bind(await visitor(request), Date.now()).run();
}
