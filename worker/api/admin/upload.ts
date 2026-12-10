import { type Ctx, json } from "../../_lib/env";

/**
 * POST /api/admin/upload: one photo, already resized to WebP in the browser (a large and a small copy).
 * Stored in R2 as cars/<car>/<random>.webp and <random>-sm.webp; served from /media/... by functions/media.
 */
export const onRequestPost = async ({ request, env }: Ctx) => {
  const form = await request.formData().catch(() => null);
  const car = String(form?.get("car") ?? "").replace(/[^a-z0-9-]/g, "").slice(0, 100) || "new";
  const lg = form?.get("lg");
  const sm = form?.get("sm");
  if (!(lg instanceof File) || !(sm instanceof File)) return json({ error: "Send lg and sm images" }, 400);
  if (lg.size > 4e6 || sm.size > 1e6 || lg.type !== "image/webp" || sm.type !== "image/webp") return json({ error: "Photos must be resized WebP" }, 400);
  const name = `cars/${car}/${crypto.randomUUID().slice(0, 12)}`;
  const meta = { httpMetadata: { contentType: "image/webp" } };
  await Promise.all([env.MEDIA.put(`${name}.webp`, await lg.arrayBuffer(), meta), env.MEDIA.put(`${name}-sm.webp`, await sm.arrayBuffer(), meta)]);
  return json({ path: `/media/${name}.webp` });
};
