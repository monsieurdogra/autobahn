/*
 * Runs before every build. With CONTENT_URL set (the live site's /api/content, set as a build variable on the Worker), it rewrites
 * data/cars.json, data/faqs.json, data/reviews.json and data/settings.json from the dashboard, and makes a
 * link-preview image for any new car. Without it (local builds) the committed files are used.
 * If CONTENT_URL is set but can't be read, the build stops: the live site keeps its last version instead of
 * going back to old data.
 */
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import sharp from "sharp";

// Luxury on the website (the Luxury filter) comes from the brand, the same list the dashboard uses.
const LUXURY = new Set(JSON.parse(readFileSync(new URL("../lib/car-catalog.json", import.meta.url), "utf8")).luxury);

const url = process.env.CONTENT_URL;
const file = (p) => new URL(`../${p}`, import.meta.url);
if (!url) {
  console.log("pull-content: CONTENT_URL not set, using the committed data");
  process.exit(0);
}

const res = await fetch(url, { headers: { "user-agent": "autobahn-build" } }).catch((e) => ({ ok: false, status: String(e) }));
if (!res.ok) {
  console.error(`pull-content: couldn't read ${url} (${res.status}). Stopping so the live site isn't rebuilt from old data.`);
  process.exit(1);
}
const { vehicles, reviews, faqs, settings } = await res.json();
const base = new URL(url).origin;
const before = Object.fromEntries(JSON.parse(readFileSync(file("data/cars.json"), "utf8")).map((c) => [c.slug, c]));

const cars = [];
for (const v of vehicles) {
  if (!v.photos?.length) { console.warn(`pull-content: ${v.id} has no photos, left off the site`); continue; }
  const plain = v.photos.every((p, i) => p === `/cars/${v.id}/${i}.webp`);
  const old = before[v.id];
  const car = {
    slug: v.id, brand: v.brand, model: v.model, variant: v.variant ?? "", name: `${v.brand} ${v.model}`,
    year: +v.year, price: +v.price, km: +v.km, fuel: v.fuel, transmission: v.transmission === "Manual" ? "Manual" : "Automatic",
    body: v.body, owners: +v.owners || 1, colour: v.colour || null, seats: +v.seats || 5, regState: v.regState || "",
    status: v.status === "Reserved" ? "reserved" : "available", featured: !!v.featured, luxury: LUXURY.has(v.brand),
    addedAt: v.addedAt, photos: v.photos.length,
    // the big "hero" photos are kept while the car still opens on its original cover
    hero: old && v.photos[0] === `/cars/${v.id}/0.webp` ? old.hero : 0,
    ...(plain ? {} : { images: v.photos }),
    ...(v.description ? { description: v.description } : {}),
    ...(v.features?.length ? { features: v.features } : {}),
    ...(v.engine ? { engine: v.engine } : {}), ...(v.power ? { power: v.power } : {}), ...(v.torque ? { torque: v.torque } : {}),
  };
  // link preview: 1200x630 from the cover, made once per car
  const og = file(`public/og/${car.slug}.jpg`);
  if (!existsSync(og)) {
    try {
      const img = await fetch(new URL(v.photos[0], base));
      if (!img.ok) throw new Error(String(img.status));
      await sharp(Buffer.from(await img.arrayBuffer())).resize(1200, 630, { fit: "cover" }).jpeg({ quality: 80 }).toFile(og.pathname);
    } catch (e) {
      console.warn(`pull-content: no preview image for ${car.slug} (${e.message})`);
      car.noOg = true;
    }
  }
  cars.push(car);
}
cars.sort((a, b) => b.addedAt.localeCompare(a.addedAt) || b.price - a.price);

// Home shows three reviews: the featured ones first, then oldest first (ids are rv<n>, n growing), so the order
// doesn't depend on the database's. The first sentence is the quote; the rest is the body.
const age = (r) => Number(String(r.id).match(/\d+/)?.[0] ?? 0);
const site = [...reviews].sort((a, b) => Number(b.featured) - Number(a.featured) || age(a) - age(b)).slice(0, 3).map((r) => {
  const [short, ...rest] = r.text.trim().split(/(?<=[.!?])\s+/);
  return { name: r.name, car: r.car || null, short, body: rest.join(" ") };
});

const write = (p, data) => writeFileSync(file(p), JSON.stringify(data, null, 2) + "\n");
write("data/cars.json", cars);
write("data/reviews.json", site);
write("data/faqs.json", faqs.filter((f) => f.q?.trim() && f.a?.trim()).sort((a, b) => a.order - b.order));
write("data/settings.json", settings ?? {});
console.log(`pull-content: ${cars.length} cars, ${site.length} reviews, ${faqs.length} FAQs from ${url}`);
