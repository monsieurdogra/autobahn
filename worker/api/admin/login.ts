import { checkPassword, getLogin, makeLogin, newKey, sessionCookie } from "../../_lib/auth";
import { putSetting } from "../../_lib/db";
import { type Ctx, json } from "../../_lib/env";

/** POST /api/admin/login {current, email?, password?}: changes the sign-in email and/or password. Signs out every other browser. */
export const onRequestPost = async ({ request, env }: Ctx) => {
  const b = (await request.json().catch(() => null)) as { current?: unknown; email?: unknown; password?: unknown } | null;
  const login = await getLogin(env.DB);
  if (!login) return json({ error: "No login yet." }, 400);
  if (!(await checkPassword(String(b?.current ?? ""), login.pass))) return json({ error: "Your current password isn't right." }, 400);
  const email = String(b?.email ?? "").trim() || login.email;
  const password = String(b?.password ?? "");
  if (!/^\S+@\S+\.\S+$/.test(email)) return json({ error: "Enter a valid email." }, 400);
  if (password && password.length < 8) return json({ error: "Use a new password of at least 8 characters." }, 400);
  const next = password ? await makeLogin(email, password) : { email: email.toLowerCase(), pass: login.pass, key: newKey() };
  await putSetting(env.DB, "login", next);
  return new Response(JSON.stringify({ ok: true, email: next.email }), { headers: { "content-type": "application/json", "cache-control": "no-store", "set-cookie": await sessionCookie(next) } });
};
