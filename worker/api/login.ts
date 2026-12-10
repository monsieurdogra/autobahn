import { checkPassword, hashPassword, recordFail, startSession, tooManyFails, visitorKey } from "../_lib/auth";
import { type Ctx, json } from "../_lib/env";

/** POST /api/login {email, password}: signs a staff member in (sets the session cookie). */
export const onRequestPost = async ({ request, env }: Ctx) => {
  const body = (await request.json().catch(() => null)) as { email?: unknown; password?: unknown } | null;
  const email = String(body?.email ?? "").trim().toLowerCase();
  const password = String(body?.password ?? "");
  if (!email || !password) return json({ error: "Enter your email and password." }, 400);
  const visitor = await visitorKey(request);
  if (await tooManyFails(env.DB, email, visitor)) return json({ error: "Too many tries. Wait 15 minutes, then try again." }, 429);
  const row = await env.DB.prepare("SELECT pass FROM staff WHERE email = ?").bind(email).first<{ pass: string }>();
  // the same work whether or not the email exists, so the timing doesn't tell
  const ok = row ? await checkPassword(password, row.pass) : (await hashPassword(password), false);
  if (!ok) {
    await recordFail(env.DB, email, visitor);
    return json({ error: "That email and password don't match." }, 401);
  }
  return new Response(JSON.stringify({ ok: true }), {
    headers: { "content-type": "application/json", "cache-control": "no-store", "set-cookie": await startSession(env.DB, email) },
  });
};
