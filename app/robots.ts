import type { MetadataRoute } from "next";
import { INDEXABLE, SITE } from "@/lib/site";

export const dynamic = "force-static";

/** On autobahncars.in: everything but the admin and the chat API, plus the sitemap. Anywhere else: nothing. */
export default function robots(): MetadataRoute.Robots {
  if (!INDEXABLE) return { rules: { userAgent: "*", disallow: "/" } };
  return {
    rules: { userAgent: "*", allow: "/", disallow: ["/admin/", "/api/"] },
    sitemap: `${SITE.url}/sitemap.xml`,
    host: SITE.url,
  };
}
