/**
 * Builds the cleaned inventory snapshot the prototypes read.
 *
 *   npx tsx scripts/build-data.ts            (uses cached raw JSON + images if present)
 *   npx tsx scripts/build-data.ts --refresh  (re-fetches the live API)
 *
 * Source: https://autobahncars.in/api/vehicles?limit=200  (98 cars, 800x600 photos)
 * Backup: ~/Desktop/autobahn-photos.json  (98 covers 720x540 + 8 cars with 1280x960 "hero" sets)
 *
 * Writes:
 *   data/raw/vehicles.json      untouched API snapshot (archive)
 *   data/cars.json              cleaned cars, used by the app
 *   data/redirects.json         old slug -> new slug (incl. merged duplicates)
 *   data/report.md              everything that was changed or needs the client's confirmation
 *   public/cars/<slug>/<n>.webp (800w) and <n>-sm.webp (480w); hero-<n>.webp (1600w) + hero-<n>-md.webp (800w) where available
 *   public/og/<slug>.jpg        1200x630 WhatsApp / link-preview image
 */
import fs from "node:fs/promises";
import { existsSync } from "node:fs";
import os from "node:os";
import path from "node:path";
import sharp from "sharp";

const ROOT = path.resolve(__dirname, "..");
const SITE = "https://autobahncars.in";
const RAW = path.join(ROOT, "data/raw/vehicles.json");
const BACKUP = path.join(os.homedir(), "Desktop/autobahn-photos.json");
const MAX_PHOTOS = 9; // cover + 8
const refresh = process.argv.includes("--refresh");

type Raw = {
  slug: string; brand: string; model: string; variant: string;
  manufacturing_year: number; registration_year: number; registration_state: string;
  price: number; kilometres: number; fuel: string; transmission: string; body_type: string;
  ownership: string; exterior_colour: string; seating_capacity: number; status: string;
  is_featured: boolean; created_at: string;
  images: { url: string; is_cover: boolean }[];
};

export type Body = "Hatchback" | "Sedan" | "SUV" | "MPV";
export type Car = {
  slug: string; brand: string; model: string; variant: string; name: string;
  year: number; price: number; km: number; fuel: string; transmission: "Automatic" | "Manual";
  body: Body; owners: number; colour: string | null; seats: number; regState: string;
  status: "available" | "reserved"; featured: boolean; luxury: boolean; addedAt: string;
  photos: number; hero: number; // counts of /cars/<slug>/<n>.webp and hero-<n>.webp
};

const report: string[] = [];
const note = (s: string) => report.push(s);

// ---------- normalisation tables ----------
const BRAND: Record<string, string> = {
  "mercedes": "Mercedes-Benz", "mercedes benz": "Mercedes-Benz", "mercedes-benz": "Mercedes-Benz",
  "škoda": "Skoda", "skoda": "Skoda", "morris garage": "MG", "morris garages": "MG",
  "bmw": "BMW", "mini": "MINI", "kia": "Kia",
};
const LUXURY = new Set(["Mercedes-Benz", "BMW", "Audi", "Land Rover", "Jaguar", "Volvo", "Lexus", "MINI"]);

// Per-listing fixes where the original fields are messy or wrong. Keyed by original slug.
const FIX: Record<string, Partial<{ brand: string; model: string; variant: string; price: number }>> = {
  "2018-toyota-lexus-nx-300h-f-sports": { brand: "Lexus", model: "NX", variant: "300h F Sport" },
  "2022-bmw-m-sport-220d": { model: "2 Series Gran Coupé", variant: "220d M Sport" },
  "2021-bmw-3-series-330i-msportz": { variant: "330i M Sport" },
  "2018-mercedes-benz-e-class-e200": { model: "E-Class", variant: "E 200" },
  "2022-mercedes-e-class-e350d-amg-6-cylinder": { variant: "E 350d AMG Line" },
  "2023-mahindra-xuv700-ax7-7str-diesel-luxury-pack": { variant: "AX7 Diesel AT Luxury Pack 7 STR" },
  "2023-kia-seltos-x-line-1-5-diesel-automatic": { variant: "X-Line 1.5 Diesel AT" },
  "2023-toyota-fortuner-2-8-ltr-2wd-diesel-automatic": { variant: "4X2 AT 2.8 Diesel" },
  "2023-volkswagen-taigun-1-5-gt-dsg-automatic": { variant: "GT 1.5 TSI DSG" },
  "2018-jeep-compass-1-4-sports-diesel": { variant: "Sport 1.4 Diesel" },
  "2019-honda-city-4th-generation-v-petrol": { model: "City", variant: "V Petrol (4th Gen)" },
  "2023-mercedes-benz-a-class-limousine-200": { variant: "A 200" },
  "2023-morris-garage-hector-sharp-pro-2-0-turbo-diesel": { variant: "Sharp Pro 2.0 Turbo Diesel" },
  // ₹87.5 L for a 2018 Polo is a typo; the 2016 Polo GT TSI is ₹7.25 L.
  "2018-volkswagen-polo-gt-tsi": { price: 875000 },
};

const MODEL: Record<string, string> = {
  "e class": "E-Class", "c class": "C-Class", "s class": "S-Class", "m class": "M-Class",
  "gla class": "GLA", "3 series": "3 Series", "a-class limousine": "A-Class Limousine",
  "hector sharp": "Hector",
};

const BODY: Record<string, Body> = {
  Santro: "Hatchback", Ignis: "Hatchback", Jazz: "Hatchback", "Comet EV": "Hatchback", Polo: "Hatchback",
  i10: "Hatchback", "Grand i10": "Hatchback", "Elite i20": "Hatchback", Figo: "Hatchback",
  "E-Class": "Sedan", City: "Sedan", "3 Series": "Sedan", Slavia: "Sedan", Superb: "Sedan", "C-Class": "Sedan",
  "A-Class Limousine": "Sedan", Verna: "Sedan", Vento: "Sedan", "S-Class": "Sedan", A4: "Sedan", A6: "Sedan",
  "2 Series Gran Coupé": "Sedan", "XJ L": "Sedan", EQS: "Sedan",
  X5: "SUV", GLC: "SUV", GLA: "SUV", Q3: "SUV", Thar: "SUV", EQC: "SUV", Fortuner: "SUV", Seltos: "SUV",
  Kiger: "SUV", "Range Rover Evoque": "SUV", "M-Class": "SUV", GLS: "SUV", Meridian: "SUV", Creta: "SUV",
  XUV700: "SUV", Taigun: "SUV", Countryman: "SUV", Compass: "SUV", Hector: "SUV", XC90: "SUV", X1: "SUV",
  Duster: "SUV", Endeavour: "SUV", XC40: "SUV", Venue: "SUV", "WR-V": "SUV", NX: "SUV",
  Ertiga: "MPV", Carens: "MPV", XL6: "MPV", Carnival: "MPV",
};
const SEATS: Record<string, number> = {
  Fortuner: 7, Meridian: 7, Endeavour: 7, GLS: 7, XC90: 7, Ertiga: 7, Carnival: 7, XL6: 6, Carens: 6,
  Thar: 4, "Comet EV": 4,
};

// Same car listed twice (same/near-identical km). Keep the listing with more photos.
const DUPLICATE_GROUPS = [
  ["2021-mercedes-benz-eqc-400-4matic-2", "2021-mercedes-benz-eqc-400-4matic"],
  ["2023-morris-garage-hector-sharp-pro-2-0-turbo-diesel", "2023-morris-garage-hector-sharp-sharp-pro-2-0-turbo-diesel"],
  ["2019-mercedes-benz-c-class-c-200-progressive-2", "2019-mercedes-benz-c-class-c-200-progressive"],
  ["2023-mercedes-benz-a-class-limousine-200", "2023-mercedes-a-class-limousine-200-limousine-200-petrol"],
  ["2021-renault-kiger-rxt-o-amt-dual-tone-2", "2021-renault-kiger-rxt-o-amt-dual-tone"],
  ["2022-mercedes-benz-glc-220d-4matic-progressive-2", "2022-mercedes-benz-glc-220d-4matic-progressive"],
  ["2017-skoda-superb-l-k-tsi-at", "2017-koda-superb-l-k-1-8-tsi-at"],
];

// ---------- helpers ----------
const tidy = (s: string) => (s ?? "").replace(/\s+/g, " ").trim();
const slugify = (s: string) =>
  s.normalize("NFKD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/&/g, " and ")
    .replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
const lakh = (p: number) => (p >= 1e7 ? `₹${(p / 1e7).toFixed(2)} Cr` : `₹${(p / 1e5).toFixed(2)} L`);

async function pool<T>(items: T[], n: number, fn: (t: T) => Promise<void>) {
  let i = 0;
  await Promise.all(Array.from({ length: n }, async () => { while (i < items.length) await fn(items[i++]); }));
}
async function fetchBuf(url: string, tries = 3): Promise<Buffer> {
  for (let t = 1; ; t++) {
    try {
      const r = await fetch(url, { signal: AbortSignal.timeout(30000) });
      if (!r.ok) throw new Error(`${r.status} ${url}`);
      return Buffer.from(await r.arrayBuffer());
    } catch (e) {
      if (t >= tries) throw e;
      await new Promise((res) => setTimeout(res, 800 * t));
    }
  }
}
/** Remove solid-colour bars (letterboxing) around a photo; leaves normal photos untouched. */
async function trimBars(buf: Buffer): Promise<Buffer> {
  const img = sharp(buf).rotate();
  const { width = 0, height = 0 } = await img.metadata();
  try {
    const { data, info } = await img.clone().trim({ threshold: 18 }).toBuffer({ resolveWithObject: true });
    // Only accept a trim that removes bars, not a large part of the picture.
    if (info.width >= width * 0.7 && info.height >= height * 0.55) return data;
  } catch { /* nothing to trim */ }
  return img.toBuffer();
}
const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

// ---------- main ----------
async function main() {
  await fs.mkdir(path.dirname(RAW), { recursive: true });
  if (refresh || !existsSync(RAW)) {
    const buf = await fetchBuf(`${SITE}/api/vehicles?limit=200`);
    await fs.writeFile(RAW, buf);
  }
  const raw: Raw[] = JSON.parse(await fs.readFile(RAW, "utf8"));
  console.log(`API: ${raw.length} listings`);

  // duplicates
  const bySlug = new Map(raw.map((r) => [r.slug, r]));
  const drop = new Map<string, string>(); // dropped -> kept
  for (const group of DUPLICATE_GROUPS) {
    const rows = group.map((s) => bySlug.get(s)).filter(Boolean) as Raw[];
    if (rows.length < 2) continue;
    rows.sort((a, b) => b.images.length - a.images.length);
    const [keep, ...rest] = rows;
    for (const r of rest) {
      drop.set(r.slug, keep.slug);
      if (r.is_featured) keep.is_featured = true;
      note(`- **Merged duplicate:** \`${r.slug}\` (${r.kilometres.toLocaleString("en-IN")} km, ${lakh(r.price)}, ${r.images.length} photos) into \`${keep.slug}\` (${keep.kilometres.toLocaleString("en-IN")} km, ${lakh(keep.price)}, ${keep.images.length} photos)${r.price !== keep.price ? " — **prices differ, confirm which is right**" : ""}`);
    }
  }

  const backup: Record<string, string> = existsSync(BACKUP) ? JSON.parse(await fs.readFile(BACKUP, "utf8")) : {};
  if (!existsSync(BACKUP)) note("- Photo backup file not found; no fallbacks or hero photos used.");

  const cars: Car[] = [];
  const redirects: Record<string, string> = {};
  const used = new Set<string>();
  const rawOf = new Map<Car, Raw>();

  for (const r of raw) {
    if (drop.has(r.slug)) continue;
    const fix = FIX[r.slug] ?? {};
    const brandRaw = tidy(r.brand);
    const brand = fix.brand ?? BRAND[brandRaw.toLowerCase()] ?? brandRaw;
    let model = fix.model ?? tidy(r.model);
    model = MODEL[model.toLowerCase()] ?? model;
    let variant = fix.variant ?? tidy(r.variant);
    if (!variant) variant = "";
    const body = BODY[model];
    if (!body) note(`- ⚠️ No body type known for **${brand} ${model}** (\`${r.slug}\`) — defaulted to SUV`);
    const origBody = tidy(r.body_type);
    if (body && origBody.toLowerCase() !== body.toLowerCase())
      note(`- Body type: ${brand} ${model} was \`${origBody || "(blank)"}\` → **${body}**`);
    const seats = (/7\s*STR/i.test(variant) ? 7 : /6\s*STR/i.test(variant) ? 6 : SEATS[model]) ?? 5;
    const price = fix.price ?? r.price;
    if (fix.price) note(`- **Price fixed:** ${brand} ${model} ${r.manufacturing_year} was ${lakh(r.price)} → ${lakh(price)} — **confirm with client**`);

    let slug = slugify(`${r.manufacturing_year} ${brand} ${model} ${variant}`);
    while (used.has(slug)) slug += "-2";
    used.add(slug);
    if (slug !== r.slug) redirects[r.slug] = slug;

    cars.push({
      slug, brand, model, variant, name: `${brand} ${model}`,
      year: r.manufacturing_year, price, km: r.kilometres, fuel: tidy(r.fuel),
      transmission: tidy(r.transmission) as Car["transmission"], body: body ?? "SUV",
      owners: parseInt(r.ownership) || 1, colour: tidy(r.exterior_colour) || null, seats,
      regState: "KA", status: r.status === "reserved" ? "reserved" : "available",
      featured: !!r.is_featured, luxury: LUXURY.has(brand), addedAt: r.created_at,
      photos: 0, hero: 0,
    });
    rawOf.set(cars.at(-1)!, r);
  }
  for (const [old, kept] of drop) redirects[old] = cars.find((c) => rawOf.get(c)!.slug === kept)!.slug;

  // ---------- photos ----------
  let downloaded = 0, fellBack = 0, failed = 0;
  await pool(cars, 6, async (car) => {
    const r = rawOf.get(car)!;
    const dir = path.join(ROOT, "public/cars", car.slug);
    await fs.mkdir(dir, { recursive: true });
    const imgs = [...r.images].sort((a, b) => Number(b.is_cover) - Number(a.is_cover)).slice(0, MAX_PHOTOS);
    let n = 0;
    for (const img of imgs) {
      const out = path.join(dir, `${n}.webp`);
      if (!existsSync(out)) {
        try {
          // Some listing photos have black letterbox bars baked in: trim uniform borders first.
          const buf = await trimBars(await fetchBuf(SITE + img.url));
          await sharp(buf).resize({ width: 800, withoutEnlargement: true }).webp({ quality: 78 }).toFile(out);
          await sharp(buf).resize({ width: 480, withoutEnlargement: true }).webp({ quality: 70 }).toFile(path.join(dir, `${n}-sm.webp`));
          downloaded++;
        } catch {
          if (n === 0 && backup[`c/${r.slug}`]) {
            const buf = Buffer.from(backup[`c/${r.slug}`].split(",")[1], "base64");
            await sharp(buf).webp({ quality: 78 }).toFile(out);
            await sharp(buf).resize({ width: 480 }).webp({ quality: 70 }).toFile(path.join(dir, `${n}-sm.webp`));
            fellBack++;
          } else { failed++; continue; }
        }
      }
      n++;
    }
    car.photos = n;
    // hero sets from the backup (1280x960)
    let h = 0;
    for (let i = 0; i < 10; i++) {
      const b64 = backup[`h/${r.slug}/${i}`];
      if (!b64) continue;
      const out = path.join(dir, `hero-${h}.webp`);
      const buf = Buffer.from(b64.split(",")[1], "base64");
      if (!existsSync(out)) await sharp(buf).webp({ quality: 80 }).toFile(out);
      // 800px copy for phones
      const md = path.join(dir, `hero-${h}-md.webp`);
      if (!existsSync(md)) await sharp(buf).resize({ width: 800 }).webp({ quality: 74 }).toFile(md);
      h++;
    }
    car.hero = h;
    if (!n) note(`- ⚠️ **No photos** for ${car.name} (\`${car.slug}\`)`);
  });

  // ---------- link-preview images ----------
  await fs.mkdir(path.join(ROOT, "public/og"), { recursive: true });
  await pool(cars, 6, async (car) => {
    const out = path.join(ROOT, "public/og", `${car.slug}.jpg`);
    if (existsSync(out) && !refresh) return;
    const src = path.join(ROOT, "public/cars", car.slug, car.hero ? "hero-0.webp" : "0.webp");
    if (!existsSync(src)) return;
    const photo = await sharp(src).resize(1200, 630, { fit: "cover" }).toBuffer();
    const title = esc(`${car.year} ${car.name}`);
    const sub = esc(`${car.variant ? car.variant + "  ·  " : ""}${car.km.toLocaleString("en-IN")} km  ·  ${car.fuel}  ·  ${car.transmission}`);
    const svg = `<svg width="1200" height="630" xmlns="http://www.w3.org/2000/svg">
      <rect x="0" y="430" width="1200" height="200" fill="#0b0b0c" fill-opacity="0.82"/>
      <text x="56" y="500" font-family="Helvetica Neue, Helvetica, Arial" font-size="46" font-weight="700" fill="#fff">${title}</text>
      <text x="56" y="548" font-family="Helvetica Neue, Helvetica, Arial" font-size="26" fill="#c9c9cc">${sub}</text>
      <text x="56" y="596" font-family="Helvetica Neue, Helvetica, Arial" font-size="22" letter-spacing="3" fill="#8d8d92">AUTOBAHN CARS · BTM LAYOUT, BENGALURU</text>
      <text x="1144" y="500" text-anchor="end" font-family="Helvetica Neue, Helvetica, Arial" font-size="46" font-weight="700" fill="#f5b041">${esc(lakh(car.price).replace(" ", " "))}</text>
    </svg>`;
    await sharp(photo).composite([{ input: Buffer.from(svg) }]).jpeg({ quality: 82 }).toFile(out);
  });

  // ---------- write ----------
  const clean = [...cars].sort((a, b) => b.addedAt.localeCompare(a.addedAt) || b.price - a.price);
  await fs.writeFile(path.join(ROOT, "data/cars.json"), JSON.stringify(clean, null, 1));
  await fs.writeFile(path.join(ROOT, "data/redirects.json"), JSON.stringify(redirects, null, 1));

  const brands = [...new Set(clean.map((c) => c.brand))].sort();
  const bodies = [...new Set(clean.map((c) => c.body))].sort();
  const md = [
    `# Inventory clean-up report`, ``,
    `Generated ${new Date().toISOString().slice(0, 10)} from ${SITE}/api/vehicles (${raw.length} listings).`, ``,
    `- **${clean.length} cars** after merging ${drop.size} duplicate listings`,
    `- Photos: ${downloaded} downloaded, ${fellBack} from backup, ${failed} failed; ${clean.filter((c) => c.hero).length} cars have 1280px hero photos`,
    `- Brands (${brands.length}): ${brands.join(", ")}`,
    `- Body types: ${bodies.join(", ")} ("Luxury" is now a tag: ${clean.filter((c) => c.luxury).length} cars)`,
    `- Seats corrected from model (API had 5 for every car): ${[...new Set(clean.filter((c) => c.seats !== 5).map((c) => `${c.model} ${c.seats}`))].join(", ")}`,
    `- Price range: ${lakh(Math.min(...clean.map((c) => c.price)))} – ${lakh(Math.max(...clean.map((c) => c.price)))}`,
    ``, `## Changes and questions for the client`, ``, ...report, ``,
  ].join("\n");
  await fs.writeFile(path.join(ROOT, "data/report.md"), md);
  console.log(md);
}

main().catch((e) => { console.error(e); process.exit(1); });
