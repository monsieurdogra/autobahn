import type { Env } from "./env";

/*
 * Checks the Cloudflare Access token on dashboard requests. Access sits in front of /admin/* and /api/admin/*
 * and only lets in the staff emails in its policy; this is the second lock, so a request that reaches the
 * Function some other way (a preview address, a misconfigured policy) is still refused.
 */
type Jwk = { kid: string; kty: string; n: string; e: string; alg?: string };
let keys: { at: number; list: Jwk[] } | null = null;

const b64url = (s: string) => Uint8Array.from(atob(s.replace(/-/g, "+").replace(/_/g, "/").padEnd(Math.ceil(s.length / 4) * 4, "=")), (c) => c.charCodeAt(0));

async function certs(team: string): Promise<Jwk[]> {
  if (keys && Date.now() - keys.at < 3600e3) return keys.list;
  const r = await fetch(`https://${team}.cloudflareaccess.com/cdn-cgi/access/certs`);
  const { keys: list } = (await r.json()) as { keys: Jwk[] };
  keys = { at: Date.now(), list };
  return list;
}

/** The signed-in staff member's email, or null. */
export async function staffEmail(request: Request, env: Env): Promise<string | null> {
  const host = new URL(request.url).hostname;
  if (env.DEV_ADMIN_EMAIL && (host === "localhost" || host === "127.0.0.1")) return env.DEV_ADMIN_EMAIL;
  const token = request.headers.get("cf-access-jwt-assertion");
  if (!token || !env.ACCESS_TEAM || !env.ACCESS_AUD) return null;
  try {
    const [h, p, s] = token.split(".");
    const head = JSON.parse(new TextDecoder().decode(b64url(h))) as { kid: string };
    const claims = JSON.parse(new TextDecoder().decode(b64url(p))) as { aud: string | string[]; exp: number; email?: string; iss?: string };
    const jwk = (await certs(env.ACCESS_TEAM)).find((k) => k.kid === head.kid);
    if (!jwk) return null;
    const key = await crypto.subtle.importKey("jwk", { kty: jwk.kty, n: jwk.n, e: jwk.e, alg: "RS256", ext: true }, { name: "RSASSA-PKCS1-v1_5", hash: "SHA-256" }, false, ["verify"]);
    const ok = await crypto.subtle.verify("RSASSA-PKCS1-v1_5", key, b64url(s), new TextEncoder().encode(`${h}.${p}`));
    const aud = Array.isArray(claims.aud) ? claims.aud : [claims.aud];
    if (!ok || !aud.includes(env.ACCESS_AUD) || claims.exp * 1000 < Date.now()) return null;
    if (claims.iss && claims.iss !== `https://${env.ACCESS_TEAM}.cloudflareaccess.com`) return null;
    return claims.email ?? null;
  } catch {
    return null;
  }
}
