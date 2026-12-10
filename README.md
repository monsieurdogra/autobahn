# Autobahn Cars

The website for Autobahn Cars, a pre-owned and luxury car showroom in BTM Layout, Bengaluru (autobahncars.in), with its staff dashboard at `/admin/`. A static Next.js site served by one Cloudflare Worker, whose code handles the forms and the dashboard.

## Pages

- `/`: the home page. A red BMW M4, dimmed to near black: the LED brows sweep and the angel eyes draw round, then a spotlight opens over the car and the page slides up over it. Then Trending, an interior photo band linking to Inspection, Find your dream car (budget, body type, fuel, gearbox), Popular brands (white), Compare (pick two cars), Finance ("Check your EMIs" and "Check your eligibility" cards), Why Autobahn (white), Reviews, Sell (red band with a quote form) and FAQs.
- `/buy/`: every car, with filters and a budget slider; everything is in the URL, so any view is a shareable link.
- `/buy/<car>/`: photos, specs, "Check availability" on WhatsApp, Book a test drive, the EMI calculator and a link to the loan check.
- `/compare/?cars=a,b`: two cars side by side.
- `/sell/`: the Sell your car form, with photos.
- `/finance/`: EMI calculator (typed fields), finance and exchange, the loan FAQ (a placeholder) with "Ask about a loan" on WhatsApp, and "Shop by EMI" (four monthly bands linking to the cars they cover, on the usual 20% down, 5 years at 9.5%).
- `/finance/eligibility/`: loan pre-check for buyers (`lib/eligibility.ts`, the customer version of the showroom's staff calculator). Salaried or self-employed, age, income, years in the job, existing EMIs, CIBIL (or "I don't know"), and the car (pick one from stock, or type price and year; `?car=<slug>` fills it from a car page). Shows a verdict, the loan, EMI, upfront amount, the two limits and the reasons; "Send to us" puts it in the dashboard's Enquiries. Lender limits are typical published HDFC/SBI rules (age 21–60 at loan end, 80% of price, EMIs up to 50% of income, car under 8 years old at loan end). Below it, the documents banks ask for.
- `/about/`: "Our story", "Our philosophy" and "Our approach", word for word from the old site's About page, then Why Autobahn, Reviews and links to Inspection and Visit.
- `/inspection/`: the showroom's ten checks (`lib/inspection.ts`, word for word as they gave them).
- `/visit/`: address, hours, phone, directions and the map.

Throughout:
- **Logo**: the showroom's own (`public/brand/logo.png`, a 160px webp in the header, footer and admin; `app/icon.png` is the favicon).
- **Menu**: Buy, Sell, Resources (Compare, Finance, Loan eligibility), About (Our story, Inspection process, Visit us), and "Talk to us" on WhatsApp. Desktop dropdowns open on hover or click; phones get the same groups in the side menu.
- **Popular brands**: logos only, with a gold outline on hover.
- **Car cards**: hovering a card plays a slideshow of that car's photos; the extra photos load on the first hover.
- **Page loader**: a thin red line with a rolling tyre while the next page opens.
- **FAQs** (`data/faqs.json`, edited in the dashboard). **The first four answers are placeholders** (loans, insurance, how buying works, trade-in) for the showroom's team to rewrite.
- **Chat assistant** (bottom right), described below.

Copy rules (from the owner's review): no live counts in copy, no eyebrow labels or numbered sections, one-word CTAs, nothing invented. Hours, the "Why Autobahn" points, reviews and sell copy come from the current autobahncars.in.

## Chat assistant

Built as a cheap step up from a scripted support bot, not a frontier model.

1. **Built-in replies (free, instant).** `lib/assistant.ts` answers car searches ("automatic SUV under 20 lakh" shows matching cars from stock) and common questions (timings, location, loans, insurance, exchange, selling, test drives) in the browser.
2. **Small model, only when needed.** A question the built-in replies can't place goes to `/api/chat`, which calls a low-cost OpenAI-compatible model with the current stock and FAQs as context. The default is **DeepSeek** (`deepseek-chat`); Qwen Flash works the same way. At these prices a reply costs roughly ₹0.02, and the stock list is cached by the provider between messages.
3. **Hand-over.** Anything it can't answer ends with "Continue on WhatsApp", prefilled with the question.

Environment variables (set on the host, never in the code):

| Variable | Default | |
|---|---|---|
| `CHAT_API_KEY` | — | API key from platform.deepseek.com (or the Qwen/DashScope console). Without it the assistant uses only the built-in replies. |
| `CHAT_API_BASE` | `https://api.deepseek.com` | For Qwen: `https://dashscope-intl.aliyuncs.com/compatible-mode/v1` |
| `CHAT_MODEL` | `deepseek-chat` | For Qwen: `qwen-flash` |

`/api/chat` is `worker/api/chat.ts`, part of the Worker. It can be switched off in the dashboard (Assistant).

## Dashboard (`/admin/`) and forms

The dashboard runs in two modes, chosen automatically:

- **Live** (on Cloudflare, with the Worker's code in `worker/`): everyone signs in at `/admin/` with their own email and password, and stays signed in until they log out or are removed. People are admins or members; there can be several admins. Only admins add, remove and reset people and change roles (Settings → Staff); there is always at least one admin. Everyone changes their own password in Settings → Password. The first admin is made with `npm run staff -- <email> "<name>" admin`, which prints a temporary password (run it again if every admin is locked out). Passwords are stored only as salted hashes. Cars, reviews, FAQs, contact details and assistant settings are kept in D1, car photos in R2. Website forms land here: Sell your car (with private photos), test drives, enquiries and loan checks.
- **Demo** (anywhere without the backend, e.g. `npm run dev`): a click-through demo. Any email and a 4+ character password signs in, changes stay in that browser (localStorage), and the leads are made-up people (`@example.com`, `+91 90000 …`). No real customer data from the client's screen recording is used. The CarTrade import and photo import are mock screens, shown only in demo.

On the public site, if the backend can't be reached, the forms fall back to WhatsApp with the details prefilled.

**How a change reaches the website.** The site is static, so edits to cars, reviews, FAQs or contact details show a "not on the website yet" banner with a **Publish** button. Publish calls a Cloudflare deploy hook. The build then runs `scripts/pull-content.mjs`, which fetches `/api/content` and rewrites `data/cars.json`, `faqs.json`, `reviews.json` and `settings.json`. It also makes link-preview images for new cars. A build takes a few minutes. Leads don't need publishing.

Backend files:

| | |
|---|---|
| `wrangler.toml` | the Worker: `out/` as its static assets (with `_redirects` and the 404 page), `/api/*` and `/media/*` to the code, the D1 and R2 bindings |
| `worker/index.ts` | the router: matches `/api/*` and `/media/*` to the handlers below; everything else is the static site |
| `worker/api/leads.ts`, `lead-photo.ts` | form submissions (rate-limited per visitor, bot field, validation) and lead photo upload |
| `worker/api/admin/` | the dashboard's API: state, records, settings, car photo upload, private lead photos, publish. `guard.ts` refuses anyone not signed in |
| `worker/_lib/auth.ts` | passwords (PBKDF2), session cookies, sign-in rate limit |
| `worker/api/login.ts`, `logout.ts` | sign in and out |
| `worker/api/admin/staff.ts`, `password.ts` | the staff list (only admins can change it) and changing your own password |
| `scripts/add-staff.mjs` | `npm run staff -- <email> "<name>" admin`: adds the first admin, or resets a password, and prints a temporary password |
| `worker/api/content.ts` | the public content the build pulls (Available and Reserved cars, published reviews, FAQs, contact details) |
| `worker/media.ts` | car photos from R2, at `/media/cars/…` |
| `migrations/` | D1 tables (`0001_init.sql`), the starting content (`0002_seed.sql`: the current 91 cars, reviews, FAQs; no leads; made by `npm run seed`), and sign-in (`0003_staff.sql`) |

**Running it locally:**

```bash
echo "DEV_ADMIN_EMAIL=dev@localhost" > .dev.vars          # signs you in on localhost only
npx wrangler d1 migrations apply autobahn --local
npm run dev:full                                          # build + http://localhost:8788
```

## Hosting on Cloudflare (go-live)

What's needed: a Cloudflare account (free plan is enough), the GitHub repo, and access to the domain at GoDaddy.

1. **Database and photo storage.** `npx wrangler login`, then `npx wrangler d1 create autobahn` and put the id it prints into `wrangler.toml`. `npx wrangler r2 bucket create autobahn-media`. Load the tables and starting content: `npx wrangler d1 migrations apply autobahn --remote`.
2. **The Worker** (`autobahn`, test address `https://autobahn.nishithauthappa97.workers.dev`). It's defined by `wrangler.toml`; connect it to GitHub in the Worker's Settings → Build → Connect: repo `monsieurdogra/autobahn`, branch `main`, build command `npm run build`, deploy command `npx wrangler deploy` (the default). Every push to `main` then builds and deploys.
3. **Variables.** None are needed for the first build: on Workers Builds the site's address defaults to `https://autobahncars.in`. Later, add `NEXT_PUBLIC_GA_ID` under Settings → Build → **Build variables** once GA4 exists. Leave `CONTENT_URL` out for the first build: the first deploy has no `/api/content` yet.
4. **Dashboard login.** Apply migrations (`npx wrangler d1 migrations apply autobahn --remote`), then `npm run staff -- owner@example.com "Name" admin`. It prints a temporary password; they sign in, change it in Settings → Password and add people in Settings → Staff.
5. **Secrets** (the Worker's Settings → Variables and Secrets, type Secret): optionally `CHAT_API_KEY` (plus `CHAT_API_BASE` / `CHAT_MODEL`). Secrets survive deploys; plain variables would be replaced by `wrangler.toml`.
6. **Publish button.** Settings → Build → Deploy Hooks → add one for `main`, and save its URL as the secret `DEPLOY_HOOK_URL`. Then add the **build variable** `CONTENT_URL=https://autobahncars.in/api/content` (or `https://autobahn.nishithauthappa97.workers.dev/api/content` until the domain moves) and redeploy. From now on every build uses the dashboard's content. If that address can't be reached, the build fails rather than publishing an empty site.
7. **Domain.** Add `autobahncars.in` to Cloudflare and change the nameservers at GoDaddy to Cloudflare's, then add `autobahncars.in` and `www.autobahncars.in` as custom domains on the Worker (Settings → Domains & Routes), with `www` redirecting to the bare domain. The domain has no email (MX) records to move.
8. Then the SEO and analytics steps below.

## Commands

```bash
npm install
npm run dev        # http://localhost:3000 (no backend: forms fall back to WhatsApp, the dashboard is the demo)
npm run dev:full   # build, then the site with its backend (the Worker, locally) on http://localhost:8788: see Dashboard above
npm run build      # static site in out/ (pulls the dashboard's content first when CONTENT_URL is set)
npm run lint
npm run seed       # rewrite migrations/0002_seed.sql from data/ (only before the first remote migration)
npm run data       # the original import from the old site's API (uses cache; add -- --refresh to re-fetch)
```

The site's own address (canonical links, link previews, WhatsApp car links, sitemap) is `https://autobahncars.in` on Cloudflare's build and `http://localhost:8788` locally; `NEXT_PUBLIC_SITE_URL` overrides it.

## SEO

- **Indexing is off everywhere except `autobahncars.in`.** `INDEXABLE` in `lib/site.ts` is true only when `NEXT_PUBLIC_SITE_URL` is `https://autobahncars.in`. Otherwise every page is `noindex` and `robots.txt` blocks all crawlers, so test builds never show up in Google.
- **Titles and descriptions** are in `lib/seo.ts` (`HOME`, `PAGES`, `carMetadata`). Each page has a canonical address. Filtered car lists (`/buy/?brand=…`) all point to `/buy/`.
- **Link previews**: each car has its own image (`public/og/<slug>.jpg`). Every other page uses `public/og/home.jpg`.
- **Structured data** (schema.org): the showroom as an `AutoDealer` on every page, with address, phone, hours and map. Each car page adds a `Car` with its offer (price in INR, in stock or reserved) and breadcrumbs. FAQs are left out on purpose: they're placeholders, and Google no longer shows FAQ results for most sites.
- **Sitemap and robots**: `app/sitemap.ts` lists home, buy, sell, compare, finance, loan eligibility, inspection, about, visit and every car with its first photo. `app/robots.ts` keeps `/admin/` and `/api/` out.
- **Redirects from the old site**: `scripts/redirects.mjs` runs before each build and writes `public/_redirects` (applied by the Worker's static assets). It maps `/cars/<old-slug>` → `/buy/<slug>/` (renamed and merged cars from `data/redirects.json`), `/cars` → `/buy/`, `/sell-your-car` → `/sell/`, `/latest-arrivals` and `/test-drive` → `/buy/`, `/emi-calculator` → `/finance/`, `/contact` → `/visit/` (`/about` is `/about/` here too), and the old admin login → `/admin/`. All are 301s.

## Analytics

Google Analytics 4, in the showroom's own Google account (the current site's analytics run in Emergent's account). It loads only when `NEXT_PUBLIC_GA_ID` is set to a `G-…` ID, and never on `/admin/`. Page views come from GA4's default enhanced measurement. Events (`lib/analytics.ts`, `components/shared/analytics.tsx`):

| Event | When |
| --- | --- |
| `whatsapp_click` | any WhatsApp link: Check availability, test drive, chat handover, footer |
| `call_click` | any phone link |
| `sell_request` | the Sell your car form is sent (with brand, condition and photo count) |
| `directions_click` | a Google Maps link |
| `chat_open`, `chat_message` | the chat is opened, a message is sent (not its text) |
| `search` | the header search is submitted (with what was typed) |

Each event carries `page_type` (home, list, car, sell, compare, visit, other), `car` (the slug, on a car page), `placement` (header, footer, chat, page) and `link_text`. No names, phone numbers or form contents are sent.

## Launch checklist (SEO and analytics)

1. Add `NEXT_PUBLIC_GA_ID=G-…` as a build variable on the Worker (the address is already `https://autobahncars.in` on Cloudflare's build).
2. In GA4 (Admin → Events), mark `whatsapp_click`, `call_click` and `sell_request` as key events.
3. In Google Search Console, add `autobahncars.in` as a Domain property (a TXT record at GoDaddy), then submit `https://autobahncars.in/sitemap.xml`. If DNS can't be used, set `NEXT_PUBLIC_GSC_VERIFICATION` to the HTML-tag code instead.
4. Update the Google Business Profile's website link, and link GA4 to Search Console.
5. Add a privacy policy page before turning analytics on (GA's terms require one), written with the owner.

## Images and logos
- Stock photos (`public/stock/`), all free for commercial use without attribution. Interiors and two exteriors, only makes the showroom sells, and no showroom or people shots so nothing passes for theirs (`components/site/photo-band.tsx`): `audi` white Audi RS 5 Sportback in daylight (Pexels 11960322, Deane Bayas; the home page's "Checked before it's listed" band), `tan` Audi tan cabin (photo-1649136378672), `wheel` Mercedes S-Class wheel (photo-1432462770865), `seats` quilted seats (photo-1605437241278), `gear` gear selector (photo-1652509959348), `cabin` Audi Q7 cabin (photo-1662641220355), `amg` Mercedes-AMG GT (Pexels 28891882, also on the current site). `bmw5` white BMW 5 Series (Pexels 25691078, Deepak KP; the sell page header and the home page's Sell card). Also: red BMW M4 front-on with its angel eyes on (Pexels, the home page's hero: `m4-*.webp`, plus `m4-lights-*.webp`, a lights-only copy made from it for the rings and brows). Everything else is the showroom's own photos.
- Brand logos (`lib/brand-logos.json`, `components/site/logos.tsx`) come from Simple Icons (CC0 artwork; the marks belong to the makers). Mercedes-Benz, Land Rover, Lexus, Jaguar and Mahindra are simple stand-ins: replace them with official artwork before launch.
- The 2022 Mercedes-Benz EQS's main photo has black bars baked in on the current site; it's kept out of the big photo tiles (`LETTERBOXED` in `lib/site-data.ts`) but should be re-shot or re-cropped.

## Data

`scripts/build-data.ts` reads `https://autobahncars.in/api/vehicles?limit=200`, cleans it and copies the photos here, so the site no longer depends on the old host:

- `data/raw/vehicles.json` — untouched snapshot of the API (kept out of git: internal fields)
- `data/cars.json` — cleaned cars the app reads
- `data/report.md` — **every change made, and questions for the client** (duplicate listings with different prices, a ₹87.5 L Polo, etc.)
- `lib/car-catalog.json` — the brands and models in the dashboard's Brand and Model dropdowns (staff pick "Other" to type one that's missing; add it here to list it), and the brands the website tags Luxury
- `data/redirects.json` — old URL slug → new slug (used by `scripts/redirects.mjs`)
- `public/cars/<slug>/` — up to 9 photos per car (800px + 480px webp); `hero-*.webp` for the 8 cars in `~/Desktop/autobahn-photos.json`
- `public/og/<slug>.jpg` — 1200×630 link-preview image per car

After launch the dashboard is the source: each build pulls cars, reviews, FAQs and contact details from it when `CONTENT_URL` is set (see Dashboard above). New photos added in the dashboard are served from R2 at `/media/cars/…`. `npm run data` is only for the original import from the old site.

## Notes

- `npm run build` uses webpack (`npm run dev` uses Turbopack).
- Search engines are kept out of every address except autobahncars.in: see SEO above.
