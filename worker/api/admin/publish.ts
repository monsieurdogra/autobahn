import { publishState, putSetting } from "../../_lib/db";
import { type Ctx, json, now } from "../../_lib/env";

/** GET: is there anything to publish? POST: rebuild the public site from the dashboard (Workers Builds deploy hook, a few minutes). */
export const onRequestGet = async ({ env }: Ctx) => json(await publishState(env.DB));

export const onRequestPost = async ({ env, data }: Ctx) => {
  if (!env.DEPLOY_HOOK_URL) return json({ error: "Publishing isn't set up yet (DEPLOY_HOOK_URL)." }, 503);
  const r = await fetch(env.DEPLOY_HOOK_URL, { method: "POST" });
  if (!r.ok) return json({ error: `The rebuild didn't start (${r.status}).` }, 502);
  await putSetting(env.DB, "published", { at: now(), by: data.email });
  return json(await publishState(env.DB));
};
