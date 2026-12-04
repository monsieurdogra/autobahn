import type { NextConfig } from "next";

/*
 * Two builds from one codebase:
 *  - default (`npm run build`): a fully static site in out/, for Cloudflare Pages. The chat's
 *    model call lives in functions/api/chat.ts, a Cloudflare Pages Function.
 *  - on Vercel (VERCEL=1, set by Vercel): a normal Next.js build, which serves the chat route
 *    app/api/chat/route.ts. The static export leaves that route out (it only answers POST).
 */
const onVercel = !!process.env.VERCEL;

const nextConfig: NextConfig = {
  ...(onVercel ? {} : { output: "export" as const }),
  trailingSlash: true,
  images: { unoptimized: true },
  outputFileTracingRoot: __dirname,
};

export default nextConfig;
