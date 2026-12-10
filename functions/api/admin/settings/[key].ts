import { putSetting } from "../../../_lib/db";
import { type Ctx, SETTING_KEYS, json } from "../../../_lib/env";

/** PUT /api/admin/settings/settings or /assistant: the showroom's details, the chat assistant's settings. */
export const onRequestPut = async (ctx: Ctx<"key">) => {
  const key = String(ctx.params.key) as (typeof SETTING_KEYS)[number];
  if (!SETTING_KEYS.includes(key)) return json({ error: "Unknown setting" }, 400);
  const body = await ctx.request.json().catch(() => null);
  if (!body || typeof body !== "object") return json({ error: "Bad settings" }, 400);
  await putSetting(ctx.env.DB, key, body);
  return json({ ok: true });
};
