import { checkPassword, hashPassword } from "../../_lib/auth";
import { type Ctx, json } from "../../_lib/env";

/** POST /api/admin/password {current, next}: changes the signed-in person's own password. */
export const onRequestPost = async ({ request, env, data }: Ctx) => {
  const b = (await request.json().catch(() => null)) as { current?: unknown; next?: unknown } | null;
  const current = String(b?.current ?? "");
  const next = String(b?.next ?? "");
  if (next.length < 8) return json({ error: "Use at least 8 characters." }, 400);
  const row = await env.DB.prepare("SELECT pass FROM staff WHERE email = ?").bind(data.email).first<{ pass: string }>();
  if (!row || !(await checkPassword(current, row.pass))) return json({ error: "Your current password isn't right." }, 400);
  await env.DB.prepare("UPDATE staff SET pass = ? WHERE email = ?").bind(await hashPassword(next), data.email).run();
  return json({ ok: true });
};
