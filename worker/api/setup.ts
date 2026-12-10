import { getLogin, makeLogin, sessionCookie } from "../_lib/auth";
import { type Ctx, json, now } from "../_lib/env";

/** POST /api/setup {email, password}: creates the dashboard login, only while none exists, and signs in. */
export const onRequestPost = async ({ request, env }: Ctx) => {
  const body = (await request.json().catch(() => null)) as { email?: unknown; password?: unknown } | null;
  const email = String(body?.email ?? "").trim();
  const password = String(body?.password ?? "");
  if (!/^\S+@\S+\.\S+$/.test(email)) return json({ error: "Enter a valid email." }, 400);
  if (password.length < 8) return json({ error: "Use a password of at least 8 characters." }, 400);
  const login = await makeLogin(email, password);
  // only the first one wins: if a login exists, nothing is written
  await env.DB.prepare("INSERT INTO settings (key, data, updated_at) VALUES ('login', ?, ?) ON CONFLICT (key) DO NOTHING").bind(JSON.stringify(login), now()).run();
  const saved = await getLogin(env.DB);
  if (!saved || saved.key !== login.key) return json({ error: "The login has already been created. Sign in instead." }, 409);
  return new Response(JSON.stringify({ ok: true }), { headers: { "content-type": "application/json", "cache-control": "no-store", "set-cookie": await sessionCookie(saved) } });
};
