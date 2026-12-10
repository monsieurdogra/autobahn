import { type Car, formatKm, formatPrice, fullTitle } from "./cars";
import { type Filters, summary } from "./query";
import reviewsRaw from "../data/reviews.json";
import settingsRaw from "../data/settings.json";

/** Contact details changed in the dashboard (Settings), pulled into data/settings.json on each build. */
const live = settingsRaw as { phone?: string; hours?: string; maps?: string };

export const SITE = {
  name: "Autobahn Cars",
  tagline: "Pre-owned cars, chosen with care.",
  phone: live.phone ?? "+91 98800 22254",
  phoneRaw: (live.phone ?? "+91 98800 22254").replace(/\D/g, "").replace(/^(?=\d{10}$)/, "91"),
  address: "8/A, 1st Stage, 1st Phase, BTM Ring Road, 27th Main Rd, opposite Gangothri Hospital, BTM Layout, Bengaluru 560068",
  addressShort: "BTM Layout, Bengaluru",
  hours: live.hours ?? "Mon–Sun, 10 am – 8 pm",
  maps: live.maps ?? "https://maps.app.goo.gl/HtC3VThAQE7QNcvH9",
  mapEmbed:
    "https://www.google.com/maps?q=Autobahn+Cars+BTM+Ring+Road+27th+Main+BTM+Layout+Bengaluru+560068&output=embed",
  // Address in parts, for search engines (same address as above).
  street: "8/A, 1st Stage, 1st Phase, BTM Ring Road, 27th Main Rd, opposite Gangothri Hospital",
  locality: "BTM Layout, Bengaluru",
  region: "Karnataka",
  postcode: "560068",
  // Where this build is served (next.config.ts): https://autobahncars.in on Cloudflare, the local preview otherwise.
  url: process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:8788",
};

/** Search engines may index the site only on the real domain; test and local addresses stay out of results. */
export const INDEXABLE = /^https:\/\/(www\.)?autobahncars\.in\/?$/.test(SITE.url);

// Customer reviews: published ones from the dashboard (data/reviews.json, pulled on each build). The first set came from
// the current site, lightly trimmed for length.
export type SiteReview = { name: string; car: string | null; short: string; body: string };
export const REVIEWS = reviewsRaw as SiteReview[];

// ---------- WhatsApp ----------
export const wa = (text: string) => `https://wa.me/${SITE.phoneRaw}?text=${encodeURIComponent(text)}`;
const origin = () => (typeof window !== "undefined" ? window.location.origin : SITE.url);

export const waGeneral = () => wa("Hi Autobahn Cars, I'd like to know more about your cars.");
export const waVisit = () => wa("Hi Autobahn Cars, I'd like to visit the showroom. When's a good time?");

export const waCar = (c: Car, path: string) =>
  wa(`Hi, is the ${fullTitle(c)} (${formatPrice(c.price)}, ${formatKm(c.km)}) still available?\n${origin()}${path}`);

export const waTestDrive = (c: Car, path: string) =>
  wa(`Hi, I'd like to book a test drive of the ${fullTitle(c)} (${formatPrice(c.price)}).\n${origin()}${path}`);

export const waShortlist = (list: Car[], base: string) =>
  wa(
    `Hi, I've shortlisted these cars on your website:\n\n${list
      .map((c, i) => `${i + 1}. ${fullTitle(c)} — ${formatPrice(c.price)}, ${formatKm(c.km)}\n${origin()}${base === "/buy" ? "/buy" : `${base}/cars`}/${c.slug}/`)
      .join("\n\n")}\n\nAre they available to see?`,
  );

export const waLooking = (f: Filters) => {
  const s = summary(f);
  return wa(
    s
      ? `Hi, I'm looking for: ${s}. I couldn't find a match on your website — can you let me know if something comes in?`
      : "Hi, I'm looking for a car I couldn't find on your website. Here's what I want: ",
  );
};

export const waSell = (d: { make: string; model: string; year: string; km: string; name?: string }) =>
  wa(
    `Hi, I'd like a quote for my car.\n\nCar: ${[d.year, d.make, d.model].filter(Boolean).join(" ")}\nKilometres: ${d.km || "—"}${
      d.name ? `\nName: ${d.name}` : ""
    }\n\nI can share photos here.`,
  );

export const tel = `tel:+${SITE.phoneRaw}`;

/** "Why Autobahn Cars", word for word from the current site (autobahncars.in). */
export const WHY = [
  { id: "selected", title: "Carefully selected vehicles", body: "Every car in the showroom is hand-picked and inspected before it earns its place on our floor." },
  { id: "transparent", title: "Transparent buying experience", body: "Clear history, honest pricing and no surprises — from first visit to key handover." },
  { id: "finance", title: "Finance assistance", body: "Preferred lender relationships to help you drive away on comfortable terms." },
  { id: "exchange", title: "Vehicle exchange", body: "Trade in your current car and roll its value straight into your next drive." },
  { id: "testdrive", title: "Test drives", body: "Book a private test drive at the showroom and get to know the car properly." },
  { id: "support", title: "Customer support", body: "A dedicated advisor from your first message through delivery and beyond." },
] as const;

/** "Sell your car", from the current site. */
export const SELL = {
  body: "Get the best value for your car with our quick and transparent evaluation process — a fair offer, quick paperwork and pickup handled for you.",
  points: ["Fair offer", "Quick paperwork", "Pickup handled"],
};
