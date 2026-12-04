import { type Car, formatKm, formatPrice, fullTitle } from "./cars";
import { type Filters, summary } from "./query";

export const SITE = {
  name: "Autobahn Cars",
  tagline: "Pre-owned cars, chosen with care.",
  phone: "+91 98800 22254",
  phoneRaw: "919880022254",
  address: "8/A, 1st Stage, 1st Phase, BTM Ring Road, 27th Main Rd, opposite Gangothri Hospital, BTM Layout, Bengaluru 560068",
  addressShort: "BTM Layout, Bengaluru",
  hours: "Mon–Sun, 10 am – 8 pm",
  maps: "https://maps.app.goo.gl/HtC3VThAQE7QNcvH9",
  mapEmbed:
    "https://www.google.com/maps?q=Autobahn+Cars+BTM+Ring+Road+27th+Main+BTM+Layout+Bengaluru+560068&output=embed",
  url: process.env.NEXT_PUBLIC_SITE_URL ?? "https://autobahn-prototypes.pages.dev",
};

/** What every car comes with. Plain statements the showroom already makes, no superlatives. */
export const PROMISES = [
  { title: "Inspected before it's listed", body: "Every car is checked before it joins the showroom floor." },
  { title: "Full history, shown upfront", body: "Service records and ownership history, before you ask." },
  { title: "Finance and exchange", body: "Loans arranged through our partner lenders, and your current car taken in part-exchange." },
  { title: "Test drive on your schedule", body: "Visit any day between 10 am and 8 pm, or ask us to bring the car to you." },
];

// Real customer reviews from the current site, lightly trimmed for length. Confirm with the client before launch.
export const REVIEWS = [
  {
    name: "Sandeep Kumar",
    car: "Maruti Brezza",
    short: "I reached the showroom around 2 PM, and by 6 PM I was so satisfied that I completed the payment.",
    body: "Their team patiently explained every detail of the car, offered me coffee, arranged a test drive, and shared the complete service and ownership history. They even helped me get the car inspected at a Maruti Suzuki service center on a Sunday, free of charge, which gave me complete confidence in the purchase.",
  },
  {
    name: "Malur Jagdish",
    car: null,
    short: "He made sure that I was happy with the car before I finalized the deal.",
    body: "Even though I have bought cars in the past with different dealers, Autobahn was the best experience I had. He was in touch even after delivery to make sure I made the right decision.",
  },
  {
    name: "Tanmay Ghosh",
    car: null,
    short: "Very helpful and knowledgeable, guiding me through the entire buying process without any pressure.",
    body: "The showroom offers a wide range of premium cars that cater to different tastes and budgets. They assisted me thoroughly with all the documentation, and their support continued even after the sale.",
  },
];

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

/** Garage "checkout": a viewing request for the saved cars at a chosen day and time. */
export const waViewing = (list: Car[], base: string, when: string, name?: string) =>
  wa(
    `Hi Autobahn Cars, I'd like to see ${list.length === 1 ? "this car" : "these cars"} on ${when}:\n\n${list
      .map((c, i) => `${i + 1}. ${fullTitle(c)} — ${formatPrice(c.price)}\n${origin()}${base === "/buy" ? "/buy" : `${base}/cars`}/${c.slug}/`)
      .join("\n\n")}${name ? `\n\nName: ${name}` : ""}\n\nDoes that work?`,
  );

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
