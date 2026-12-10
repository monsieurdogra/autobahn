# Autobahn Cars

The website for Autobahn Cars, a used-car showroom in BTM Layout, Bengaluru (autobahncars.in), replacing the site the old developer (Emergent) hosts. The owner wants it "flashy but not corny"; his daughter wants it elegant. The site's jobs: a portfolio to show clients, and enquiries (forms into the dashboard, and WhatsApp). See README.md for pages, commands, data, chat, the dashboard and hosting.

## Current state (2026-12-10)
- One site, the former Home 1 ("Lights on"), now at `/`: a bright photo of a red BMW M4, dimmed to near black; the LED brows sweep and the angel eyes draw round, then a spotlight opens over the car. The other options (Home 2, Home 3, Night Drive, Garage, Feed), the switcher and the Vercel setup were deleted on the user's word.
- Pages: `/`, `/buy/`, `/buy/<car>/`, `/compare/`, `/sell/`, `/finance/`, `/finance/eligibility/` (customer version of the showroom's staff calculator), `/about/`, `/inspection/` (the showroom's own ten checks, `lib/inspection.ts`), `/visit/`. Under ₹10 lakh is a category (quick search chip, finder budget), not a rail.
- Backend: one Cloudflare Worker (`wrangler.toml`: `out/` as static assets, `worker/` for `/api/*` and `/media/*`) + D1 + R2, staff sign-in with each person's own email and password (`worker/_lib/auth.ts`, tables in `0003_staff.sql`): admins and members, several admins allowed, only admins manage people, sign-ins don't expire; the first admin is made with `npm run staff`, then admins add people in Settings → Staff and each person changes their password in Settings (the user's choice, 2026-12-10; Cloudflare Access and a single shared login were both rejected), a Publish button that triggers a rebuild through a deploy hook; the build pulls content from `/api/content` when `CONTENT_URL` is set. Forms (sell, test drive, enquiry, loan check) land in the dashboard, or fall back to WhatsApp without a backend. Without a backend `/admin/` runs as a demo (fictional leads, localStorage). FAQs are edited by the client's team in the dashboard; the first four are placeholders.
- Cloudflare (2026-12-10): live at autobahncars.in (nameservers switched; Worker routes `autobahncars.in/*` and `*.autobahncars.in/*` with proxied `AAAA 100::` records for `@` and `www`; a Workers custom domain gave error 1034), the D1 database `autobahn` (id in `wrangler.toml`, migrations applied remotely with the 91 cars, 3 reviews, 4 FAQs) and the R2 bucket `autobahn-media`. Hosted as a Worker, not Pages (2026-12-10, the user's call: Cloudflare's dashboard now steers to Workers): Worker `autobahn`, test address `autobahn.nishithauthappa97.workers.dev`; Git builds connected from the Worker's Settings → Build. Deploy hook set. Steps: README.md → "Hosting on Cloudflare (go-live)". DNS has Resend records on `send.autobahncars.in` from the old site; no email on the domain itself.
- Testing locally: `npm run dev:full` with `.dev.vars` (`DEV_ADMIN_EMAIL`, honoured on localhost/127.0.0.1 only). To test signed-out access, use `http://[::1]:8788`, not a spoofed Host header.
- Chat: built-in replies first (`lib/assistant.ts`), then a very cheap OpenAI-compatible model (DeepSeek default, Qwen Flash alternative). Even Haiku is too expensive for an Indian dealer. Env: `CHAT_API_KEY`, `CHAT_API_BASE`, `CHAT_MODEL`.
- SEO and analytics are built (`lib/seo.ts`, `app/sitemap.ts`, `app/robots.ts`, `scripts/redirects.mjs`, `lib/analytics.ts`). Indexing is on only when `NEXT_PUBLIC_SITE_URL` is `https://autobahncars.in`; GA4 only when `NEXT_PUBLIC_GA_ID` is set. Launch steps are in README.md → "Launch checklist".

## Working rules
- Don't commit to git unless asked. Don't deploy without the user's go-ahead; they run `npx wrangler login` themselves.
- Only use real info from autobahncars.in; never invent facts. Placeholders must be flagged. Never copy real customer data (e.g. from the admin screen recording).
- After changes: `npm run build` and `npm run lint` must pass; check pages at 390px wide for sideways overflow.

## Copy and design rules (from the user's reviews)
- No live counts in copy ("91 cars", "20 makes"); only the results count on the list page.
- No eyebrow labels, no numbered sections, no index numbers on cards.
- One-word CTAs where possible ("Explore", "Sell"). Plain headings ("Trending", "Popular brands", "Compare cars", "Why Autobahn", "Reviews"). No empty slogans.
- No serif fonts. Clean sans only.
- Real UI: cards, icons, highlighted prices, spec chips; not plain text on a blank canvas.
- Use the brand's black and red. Don't make backgrounds white without a reason.
- Keep these as they are: "Find your dream car" tabs (budget, body type, fuel, gearbox), logo-only Popular brands with gold hover, a compare where the visitor picks their own cars.
- WhatsApp CTA on a car is "Check availability". The car page keeps specs and the EMI calculator high; EMI uses typed fields, no sliders.
- Page transitions are just the rolling tyre; nothing fancier.
