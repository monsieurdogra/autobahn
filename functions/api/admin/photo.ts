import type { Ctx } from "../../_lib/env";

/** GET /api/admin/photo?key=leads/<id>.webp: a Sell-your-car photo, for signed-in staff only. */
export const onRequestGet = async ({ request, env }: Ctx) => {
  const key = new URL(request.url).searchParams.get("key") ?? "";
  if (!/^leads\/[a-z0-9-]+\.webp$/.test(key)) return new Response("Not found", { status: 404 });
  const obj = await env.MEDIA.get(key);
  if (!obj) return new Response("Not found", { status: 404 });
  return new Response(obj.body, { headers: { "content-type": "image/webp", "cache-control": "private, max-age=86400" } });
};
