import type { NextConfig } from "next";

/*
 * A fully static site in out/, served by Cloudflare Pages. The forms, the dashboard's API and the chat's model
 * call are Cloudflare Pages Functions in functions/.
 *
 * NEXT_PUBLIC_SITE_URL is the site's own address, for canonical links, link previews, WhatsApp car links and the
 * sitemap. The Cloudflare build sets it to https://autobahncars.in; that address alone lets search engines index
 * the site. Local builds fall back to the local preview's address.
 */
const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:8788";

const nextConfig: NextConfig = {
  output: "export",
  env: { NEXT_PUBLIC_SITE_URL: siteUrl.replace(/\/$/, "") },
  trailingSlash: true,
  images: { unoptimized: true },
  outputFileTracingRoot: __dirname,
};

export default nextConfig;
