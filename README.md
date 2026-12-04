# Autobahn Cars — redesign prototypes

Clickable website options for autobahncars.in, built with the real inventory (91 cars after clean-up), plus a click-through admin.
The finished site will be a static site on Cloudflare Pages. Vercel is only used to share the prototype with the owner.

## The three options shown to the owner

The start page (`/`) links to all three and to the admin. A small switcher moves between them.

| | Option | Look | First screen |
|---|---|---|---|
| `/home-1/` | **Lights on** | Dark, Manrope, bright Autobahn red, rounded cards | A white BMW 3 Series in the dark. The headlights light up like a welcome sequence, then the whole car body lifts out of the dark and a sheen runs across it. The page then slides up over the pinned car. |
| `/home-2/` | **Search first** | White first screen with red touches, brand-black bands lower down, Plus Jakarta Sans | Search with four filters on the left, a featured car from stock on the right, trending cars below. |
| `/night/` | **Night Drive (Cinematic)** | Black, wide headings, Autobahn red accent | A black Mercedes at dusk that settles as you scroll, with "Adding luxury to life." (the showroom's own tagline). Then budget picker, cars under ₹10 lakh, shop by purpose, just in, brands, reviews, sell banner, visit, FAQs. |

Shared by all of them:
- **Cars under ₹10 lakh**: a rail on each home, linking to `/buy/?max=10`.
- **Popular brands**: logos only, with a gold outline on hover.
- **Car cards**: bigger photos. Hovering a card plays a slideshow of that car's photos; the extra photos load on the first hover.
- **Page loader**: a thin red line with a rolling tyre while the next page opens.
- **FAQs** at the bottom of each home (`lib/faq.ts`). **These four answers are placeholders** (loans, insurance, how buying works, trade-in) and must be confirmed with the showroom before launch.
- **Chat assistant** (bottom right), described below.

Inner pages: `/buy/` (all cars with filters, everything in the URL), `/buy/<car>/` (photos, specs, "Check availability" on WhatsApp, test drive, EMI calculator), `/compare/?cars=a,b`, `/sell/`. Night Drive has its own `/night/cars/` and car pages.

Earlier directions are still built but not in the switcher: `/home-3/` (Showroom), `/garage/` (D2C store), `/feed/` (parked).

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

Where `/api/chat` lives:
- **Cloudflare Pages**: `functions/api/chat.ts` (a Pages Function, deployed with `out/`).
- **Vercel**: `app/api/chat/route.vercel.ts`. That file only builds on Vercel: `next.config.ts` turns off the static export and adds the `.vercel.ts` page extension when `VERCEL` is set.

## Admin (`/admin/`)

A click-through prototype of the dealer dashboard (from the client's screen recording): sign in, dashboard, inventory (search, tabs, status, featured, edit, duplicate, delete), add/edit car with photo upload and ordering, CarTrade stock import (mock preview), photo import (mock), test drives, sell-your-car leads, enquiries (website, WhatsApp, AI assistant), reviews (publish/feature), settings, and AI assistant settings with a monthly cost estimate.

- Any email and a password of 4+ characters signs in.
- **Leads, enquiries and test drives are made-up people** (`@example.com`, `+91 90000 …`). No real customer data from the recording is used.
- Changes are saved in the browser (localStorage) only, per device. Nothing reaches the public site. A real admin needs a backend, to be chosen with the inventory-update decision.

## Commands

```bash
npm install
npm run dev        # http://localhost:3000
npm run data       # rebuild data/ and photos from the live site's API (uses cache; add -- --refresh to re-fetch)
npm run build      # static site in out/
npm run preview    # serve out/ on http://localhost:4321
npm run deploy     # build + upload to Cloudflare Pages (project: autobahn-prototypes); run `npx wrangler login` first
npm run share      # deploy to Vercel to share with the owner; run `npx vercel login` first
```

### Sharing on Vercel
1. `npx vercel login`, then `npm run share`. The first run asks to link a project: accept the defaults. Vercel builds it with the chat route on.
2. Optional: in the Vercel project → Settings → Environment Variables, add `CHAT_API_KEY` (plus `CHAT_API_BASE` / `CHAT_MODEL` for Qwen), then redeploy.
3. Set `NEXT_PUBLIC_SITE_URL` to the Vercel URL so car links in WhatsApp messages point there.

Set `NEXT_PUBLIC_SITE_URL` when building if the site isn't at `https://autobahn-prototypes.pages.dev`: car links inside WhatsApp messages and link previews use it.
Set `NEXT_PUBLIC_PROTOTYPE=0` to hide the switcher.

## Images and logos
- Stock photos (`public/stock/`), all free for commercial use without attribution: red BMW M4 front-on with its angel eyes on (Pexels, Home 1 hero: `m4-*.webp`, plus `m4-lights-*.webp`, a lights-only copy made from it for the rings and brows), black Mercedes at dusk (Unsplash, Night Drive hero), hand holding car keys (Pexels). Everything else is the showroom's own photos. `headlights-*.webp` and `lights-*.webp` are older Home 1 photos, no longer used.
- Brand logos (`lib/brand-logos.json`, `components/site/logos.tsx`) come from Simple Icons (CC0 artwork; the marks belong to the makers). Mercedes-Benz, Land Rover, Lexus, Jaguar and Mahindra are simple stand-ins: replace them with official artwork before launch.
- The 2022 Mercedes-Benz EQS's main photo has black bars baked in on the current site; it's kept out of the big photo tiles (`LETTERBOXED` in `lib/site-data.ts`) but should be re-shot or re-cropped.

## Data

`scripts/build-data.ts` reads `https://autobahncars.in/api/vehicles?limit=200`, cleans it and copies the photos here, so the site no longer depends on the old host:

- `data/raw/vehicles.json` — untouched snapshot of the API
- `data/cars.json` — cleaned cars the app reads
- `data/report.md` — **every change made, and questions for the client** (duplicate listings with different prices, a ₹87.5 L Polo, etc.)
- `data/redirects.json` — old URL slug → new slug, for when a direction goes live
- `public/cars/<slug>/` — up to 9 photos per car (800px + 480px webp); `hero-*.webp` for the 8 cars in `~/Desktop/autobahn-photos.json`
- `public/og/<slug>.jpg` — 1200×630 link-preview image per car

How inventory gets updated after launch is still to be decided; only `data/cars.json` would change.

## Notes

- `npm run build` uses webpack, not Turbopack: Turbopack bundled every direction's fonts into every page.
- Night Drive's card → car page photo morph uses cross-document View Transitions (Chrome and Safari 18.2+); other browsers just navigate normally.
- Pages are marked `noindex` while they're prototypes (see `app/layout.tsx`).
