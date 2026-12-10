import type { Ctx } from "../_lib/env";

/** GET /media/<key>: photos uploaded from the dashboard, from R2. Keys never change, so they cache for a year. */
export const onRequestGet = async ({ env, params }: Ctx<"path">) => {
  const key = (Array.isArray(params.path) ? params.path : [params.path]).join("/");
  if (!/^cars\/[a-z0-9-]+\/[a-z0-9-]+\.webp$/.test(key)) return new Response("Not found", { status: 404 });
  const obj = await env.MEDIA.get(key);
  if (!obj) return new Response("Not found", { status: 404 });
  return new Response(obj.body, {
    headers: { "content-type": obj.httpMetadata?.contentType ?? "image/webp", etag: obj.httpEtag, "cache-control": "public, max-age=31536000, immutable" },
  });
};
