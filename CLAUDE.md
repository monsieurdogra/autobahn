# Autobahn Cars redesign

Website redesign prototypes for Autobahn Cars, a used-car showroom in BTM Layout, Bengaluru (current site: autobahncars.in). The owner wants it "flashy but not corny"; his daughter wants it elegant. The site's jobs: a portfolio to show clients, and passive WhatsApp enquiries. See README.md for pages, commands, data, chat and admin details.

## Current state (2026-12-04)
- Options shown to the owner: `/home-1/` (dark "Lights on": a bright photo of a red BMW M4, dimmed to near black; the LED brows sweep and the angel eyes draw round, then a spotlight opens over the car), `/home-2/` (search first), `/night/` (Night Drive, red, stock Mercedes hero). `/home-3/`, `/garage/` and `/feed/` are older directions, built but not in the switcher.
- Done after the client's first feedback: Under ₹10 lakh rail, gold hover on brand logos, placeholder FAQs (`lib/faq.ts`, need the showroom's confirmation), hover slideshow on car cards, rolling-tyre page loader, chat assistant, click-through `/admin/` (fictional leads, localStorage only).
- Chat: built-in replies first (`lib/assistant.ts`), then a very cheap OpenAI-compatible model (DeepSeek default, Qwen Flash alternative). Even Haiku is too expensive for an Indian dealer. Env: `CHAT_API_KEY`, `CHAT_API_BASE`, `CHAT_MODEL`.
- Hosting: the final site goes on Cloudflare Pages (static export + `functions/api/chat.ts`). Vercel (`npm run share`) is only for sharing the prototype with the owner; `next.config.ts` switches mode on the `VERCEL` env var.

## Working rules
- Don't commit to git unless asked. Don't deploy without the user's go-ahead; they run `npx wrangler login` / `npx vercel login` themselves.
- Only use real info from autobahncars.in; never invent facts. Placeholders must be flagged. Never copy real customer data (e.g. from the admin screen recording).
- After changes: `npm run build` and `npm run lint` must pass; check pages at 390px wide for sideways overflow.

## Copy and design rules (from the user's reviews)
- No live counts in copy ("91 cars", "20 makes"); only the results count on the list page.
- No eyebrow labels, no numbered sections, no index numbers on cards.
- One-word CTAs where possible ("Explore", "Sell"). Plain headings ("Trending", "Popular brands", "Compare cars", "Why Autobahn", "Reviews"). No empty slogans.
- No serif fonts. Clean sans only.
- Real UI: cards, icons, highlighted prices, spec chips; not plain text on a blank canvas.
- Use the brand's black and red. Don't make backgrounds white without a reason.
- The options must differ in colour, theme, layout and components throughout, not just the first screen.
- Shared pieces stay consistent: "Find your dream car" tabs (budget, body type, fuel, gearbox), logo-only Popular brands with gold hover, a compare where the visitor picks their own cars.
- WhatsApp CTA on a car is "Check availability". The car page keeps specs and the EMI calculator high; EMI uses typed fields, no sliders.
- Page transitions are just the rolling tyre; nothing fancier.
