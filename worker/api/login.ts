import { checkPassword, getLogin, hashPassword, recordFail, sessionCookie, tooManyFails } from "../_lib/auth";
import { type Ctx, json } from "../_lib/env";

/** GET /api/login: whether the dashboard login has been created yet (if not, /admin/ offers to create it). */
export const onRequestGet = async ({ env }: Ctx) => json({ ready: !!(await getLogin(env.DB)) });

/** POST /api/login {email, password}: signs in (sets the session cookie). */
export const onRequestPost = async ({ request, env }: Ctx) => {
  const body = (await request.json().catch(() => null)) as { email?: unknown; password?: unknown } | null;
  const email = String(body?.email ?? "").trim().toLowerCase();
  const password = String(body?.password ?? "");
  if (!email || !password) return json({ error: "Enter your email and password." }, 400);
  if (await tooManyFails(env.DB, request)) return json({ error: "Too many tries. Wait 15 minutes, then try again." }, 429);
  const login = await getLogin(env.DB);
  // the same work whether or not the email matches, so the timing doesn't tell
  const ok = login && login.email === email ? await checkPassword(password, login.pass) : (await hashPassword(password), false);
  if (!ok || !login) {
    await recordFail(env.DB, request);
    return json({ error: "That email and password don't match." }, 401);
  }
  return new Response(JSON.stringify({ ok: true }), { headers: { "content-type": "application/json", "cache-control": "no-store", "set-cookie": await sessionCookie(login) } });
};
