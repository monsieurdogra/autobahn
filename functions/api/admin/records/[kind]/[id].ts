import { deleteRecord, putRecord, putSetting } from "../../../../_lib/db";
import { type Ctx, KINDS, type Kind, SITE_KINDS, json, now } from "../../../../_lib/env";

/** PUT /api/admin/records/<kind>/<id> saves one record; DELETE removes it. */
const parse = (ctx: Ctx<"kind" | "id">) => {
  const kind = String(ctx.params.kind) as Kind;
  const id = String(ctx.params.id);
  return KINDS.includes(kind) && /^[\w.-]{1,120}$/.test(id) ? { kind, id } : null;
};

export const onRequestPut = async (ctx: Ctx<"kind" | "id">) => {
  const k = parse(ctx);
  if (!k) return json({ error: "Unknown record" }, 400);
  const body = (await ctx.request.json().catch(() => null)) as Record<string, unknown> | null;
  if (!body || typeof body !== "object" || body.id !== k.id) return json({ error: "Bad record" }, 400);
  if (JSON.stringify(body).length > 200_000) return json({ error: "Too large" }, 413);
  await putRecord(ctx.env.DB, k.kind, k.id, body);
  return json({ ok: true });
};

export const onRequestDelete = async (ctx: Ctx<"kind" | "id">) => {
  const k = parse(ctx);
  if (!k) return json({ error: "Unknown record" }, 400);
  await deleteRecord(ctx.env.DB, k.kind, k.id);
  // a car, review or FAQ taken off changes the public site too
  if (SITE_KINDS.includes(k.kind)) await putSetting(ctx.env.DB, "site-deleted", { at: now() });
  return json({ ok: true });
};
