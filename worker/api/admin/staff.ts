import { hashPassword, tempPassword } from "../../_lib/auth";
import { type Ctx, json, now } from "../../_lib/env";

/*
 * /api/admin/staff: who can sign in. Everyone can see the list; only an admin can add, reset, change roles or remove.
 * Adding someone, or resetting their password, returns a temporary password once, for the admin to pass on.
 * There is always at least one admin: the last one can't be removed or made a member, and nobody can do either to themselves.
 */
type Row = { email: string; name: string; role: string; created_at: string };
const ADMIN_ONLY = () => json({ error: "Only an admin can manage people." }, 403);
const cleanEmail = (v: unknown) => String(v ?? "").trim().toLowerCase();

export const onRequestGet = async ({ env }: Ctx) => {
  const { results } = await env.DB.prepare("SELECT email, name, role, created_at FROM staff ORDER BY role = 'admin' DESC, created_at").all<Row>();
  return json({ staff: results });
};

/** {email, name, role} adds someone; {email, reset: true} gives them a new temporary password. */
export const onRequestPost = async ({ request, env, data }: Ctx) => {
  if (data.role !== "admin") return ADMIN_ONLY();
  const b = (await request.json().catch(() => null)) as { email?: unknown; name?: unknown; role?: unknown; reset?: unknown } | null;
  const email = cleanEmail(b?.email);
  if (!/^\S+@\S+\.\S+$/.test(email)) return json({ error: "Enter a valid email." }, 400);
  const password = tempPassword();
  const pass = await hashPassword(password);
  const exists = await env.DB.prepare("SELECT 1 AS x FROM staff WHERE email = ?").bind(email).first();
  if (b?.reset) {
    if (!exists) return json({ error: "No one with that email." }, 404);
    await env.DB.batch([
      env.DB.prepare("UPDATE staff SET pass = ? WHERE email = ?").bind(pass, email),
      env.DB.prepare("DELETE FROM sessions WHERE email = ?").bind(email),
    ]);
    return json({ email, password });
  }
  if (exists) return json({ error: "That email can already sign in. Use Reset password instead." }, 409);
  const role = b?.role === "admin" ? "admin" : "member";
  await env.DB.prepare("INSERT INTO staff (email, name, role, pass, created_at) VALUES (?, ?, ?, ?, ?)")
    .bind(email, String(b?.name ?? "").trim().slice(0, 80), role, pass, now()).run();
  return json({ email, password });
};

async function otherAdmins(ctx: Ctx, email: string) {
  return (await ctx.env.DB.prepare("SELECT COUNT(*) AS c FROM staff WHERE role = 'admin' AND email != ?").bind(email).first<{ c: number }>())?.c ?? 0;
}

/** {email, role}: makes someone an admin or a member. */
export const onRequestPatch = async (ctx: Ctx) => {
  if (ctx.data.role !== "admin") return ADMIN_ONLY();
  const b = (await ctx.request.json().catch(() => null)) as { email?: unknown; role?: unknown } | null;
  const email = cleanEmail(b?.email);
  const role = b?.role === "admin" ? "admin" : b?.role === "member" ? "member" : null;
  if (!email || !role) return json({ error: "Which person, and which role?" }, 400);
  if (email === ctx.data.email) return json({ error: "Another admin has to change your role." }, 400);
  if (role === "member" && (await otherAdmins(ctx, email)) === 0) return json({ error: "There has to be at least one admin." }, 400);
  await ctx.env.DB.prepare("UPDATE staff SET role = ? WHERE email = ?").bind(role, email).run();
  return json({ ok: true });
};

/** ?email=… removes someone (not yourself) and signs them out everywhere. */
export const onRequestDelete = async (ctx: Ctx) => {
  if (ctx.data.role !== "admin") return ADMIN_ONLY();
  const email = cleanEmail(new URL(ctx.request.url).searchParams.get("email"));
  if (!email) return json({ error: "Which email?" }, 400);
  if (email === ctx.data.email) return json({ error: "Another admin has to remove you." }, 400);
  if ((await otherAdmins(ctx, email)) === 0) return json({ error: "There has to be at least one admin." }, 400);
  await ctx.env.DB.batch([
    ctx.env.DB.prepare("DELETE FROM staff WHERE email = ?").bind(email),
    ctx.env.DB.prepare("DELETE FROM sessions WHERE email = ?").bind(email),
  ]);
  return json({ ok: true });
};
