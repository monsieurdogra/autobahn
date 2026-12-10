import type { NextConfig } from "next";

/*
 * A fully static site in out/, served by a Cloudflare Worker as its assets. The forms, the dashboard's API and the
 * chat's model call are the Worker's code in worker/.
 *
 * The site's own address, for canonical links, link previews, WhatsApp car links and the sitemap: https://autobahncars.in
 * on Cloudflare's build (Workers Builds sets WORKERS_CI), the local preview's address otherwise. NEXT_PUBLIC_SITE_URL overrides
 * both. Only https://autobahncars.in lets search engines index the site.
 */
const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || (process.env.WORKERS_CI ? "https://autobahncars.in" : "http://localhost:8788");

const nextConfig: NextConfig = {
  output: "export",
  env: { NEXT_PUBLIC_SITE_URL: siteUrl.replace(/\/$/, "") },
  trailingSlash: true,
  images: { unoptimized: true },
  outputFileTracingRoot: __dirname,
};

export default nextConfig;
