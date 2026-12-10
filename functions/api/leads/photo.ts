import { type Ctx, json } from "../../_lib/env";
import { tooMany } from "./index";

/** POST /api/leads/photo: one Sell-your-car photo (resized to WebP in the browser). Private: only staff can view it. */
export const onRequestPost = async ({ request, env }: Ctx) => {
  if (await tooMany(env.DB, request, 40, "photo")) return json({ error: "Too many photos. Please try again in a few minutes." }, 429);
  const form = await request.formData().catch(() => null);
  const f = form?.get("photo");
  if (!(f instanceof File) || f.type !== "image/webp" || f.size > 1.5e6) return json({ error: "Photo must be a resized WebP" }, 400);
  const key = `leads/${crypto.randomUUID()}.webp`;
  await env.MEDIA.put(key, await f.arrayBuffer(), { httpMetadata: { contentType: "image/webp" } });
  return json({ key });
};
