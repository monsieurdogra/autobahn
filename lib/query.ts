import { BODIES, type Body, type Car, cars as allCars } from "./cars";

/** Every way of narrowing the inventory. Lives in the URL so any view can be shared as a link. */
export type Filters = {
  q?: string; // free text: brand, model, variant, colour
  brands?: string[];
  bodies?: Body[];
  fuels?: string[];
  trans?: "Automatic" | "Manual";
  min?: number; // rupees
  max?: number; // rupees
  seats?: number; // minimum
  luxury?: boolean;
  colour?: string;
  yearMin?: number;
  kmMax?: number;
  sort?: Sort;
};
export type Sort = "new" | "price-asc" | "price-desc" | "km" | "year";
export const SORTS: { id: Sort; label: string }[] = [
  { id: "new", label: "Newest arrivals" },
  { id: "price-asc", label: "Price: low to high" },
  { id: "price-desc", label: "Price: high to low" },
  { id: "year", label: "Newest model year" },
  { id: "km", label: "Lowest km" },
];

const LAKH = 1e5;
const list = (v: string | null) => (v ? v.split(",").map((s) => s.trim()).filter(Boolean) : undefined);
const num = (v: string | null) => (v && !isNaN(+v) ? +v : undefined);
const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1).toLowerCase();

export function parseFilters(sp: URLSearchParams): Filters {
  const body = list(sp.get("body"))
    ?.map((b) => BODIES.find((x) => x.toLowerCase() === b.toLowerCase()))
    .filter(Boolean) as Body[] | undefined;
  const t = sp.get("trans");
  return clean({
    q: sp.get("q") ?? undefined,
    brands: list(sp.get("brand")),
    bodies: body?.length ? body : undefined,
    fuels: list(sp.get("fuel"))?.map(cap),
    trans: t === "auto" ? "Automatic" : t === "manual" ? "Manual" : undefined,
    min: num(sp.get("min")) !== undefined ? num(sp.get("min"))! * LAKH : undefined,
    max: num(sp.get("max")) !== undefined ? num(sp.get("max"))! * LAKH : undefined,
    seats: num(sp.get("seats")),
    luxury: sp.get("lux") === "1" || undefined,
    colour: sp.get("colour") ?? undefined,
    yearMin: num(sp.get("year")),
    kmMax: num(sp.get("km")),
    sort: (sp.get("sort") as Sort) ?? undefined,
  });
}

export function toSearch(f: Filters): string {
  const p = new URLSearchParams();
  if (f.q) p.set("q", f.q);
  if (f.brands?.length) p.set("brand", f.brands.join(","));
  if (f.bodies?.length) p.set("body", f.bodies.map((b) => b.toLowerCase()).join(","));
  if (f.fuels?.length) p.set("fuel", f.fuels.map((x) => x.toLowerCase()).join(","));
  if (f.trans) p.set("trans", f.trans === "Automatic" ? "auto" : "manual");
  if (f.min) p.set("min", String(+(f.min / LAKH).toFixed(2)));
  if (f.max) p.set("max", String(+(f.max / LAKH).toFixed(2)));
  if (f.seats) p.set("seats", String(f.seats));
  if (f.luxury) p.set("lux", "1");
  if (f.colour) p.set("colour", f.colour);
  if (f.yearMin) p.set("year", String(f.yearMin));
  if (f.kmMax) p.set("km", String(f.kmMax));
  if (f.sort && f.sort !== "new") p.set("sort", f.sort);
  const s = p.toString().replace(/%2C/g, ",");
  return s ? `?${s}` : "";
}

function clean(f: Filters): Filters {
  const o: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(f)) if (v !== undefined && !(Array.isArray(v) && !v.length) && v !== "") o[k] = v;
  return o as Filters;
}

const norm = (s: string) => s.toLowerCase().normalize("NFKD").replace(/[^a-z0-9]+/g, " ").trim();
const haystack = (c: Car) => norm(`${c.year} ${c.brand} ${c.model} ${c.variant} ${c.colour ?? ""} ${c.body} ${c.fuel} ${c.transmission}`);

export function filterCars(f: Filters, cars: Car[] = allCars): Car[] {
  const words = f.q ? norm(f.q).split(" ").filter(Boolean) : [];
  const out = cars.filter((c) => {
    if (f.brands?.length && !f.brands.includes(c.brand)) return false;
    if (f.bodies?.length && !f.bodies.includes(c.body)) return false;
    if (f.fuels?.length && !f.fuels.includes(c.fuel)) return false;
    if (f.trans && c.transmission !== f.trans) return false;
    if (f.min && c.price < f.min) return false;
    if (f.max && c.price > f.max) return false;
    if (f.seats && c.seats < f.seats) return false;
    if (f.luxury && !c.luxury) return false;
    if (f.colour && c.colour?.toLowerCase() !== f.colour.toLowerCase()) return false;
    if (f.yearMin && c.year < f.yearMin) return false;
    if (f.kmMax && c.km > f.kmMax) return false;
    if (words.length) {
      const h = haystack(c);
      if (!words.every((w) => h.includes(w))) return false;
    }
    return true;
  });
  return sortCars(out, f.sort);
}

export function sortCars(cars: Car[], sort: Sort = "new"): Car[] {
  const s = [...cars];
  switch (sort) {
    case "price-asc": return s.sort((a, b) => a.price - b.price);
    case "price-desc": return s.sort((a, b) => b.price - a.price);
    case "km": return s.sort((a, b) => a.km - b.km);
    case "year": return s.sort((a, b) => b.year - a.year || a.km - b.km);
    default: return s.sort((a, b) => b.addedAt.localeCompare(a.addedAt) || b.price - a.price);
  }
}

export const countActive = (f: Filters) =>
  [f.q, f.brands?.length, f.bodies?.length, f.fuels?.length, f.trans, f.min || f.max, f.seats, f.luxury, f.colour, f.yearMin, f.kmMax].filter(Boolean).length;

const L = (p: number) => (p >= 1e7 ? `₹${+(p / 1e7).toFixed(2)} Cr` : `₹${+(p / 1e5).toFixed(2)} L`);

/** Human-readable chips for the active filters, each with the filters it leaves behind when removed. */
export function describe(f: Filters): { label: string; without: Filters }[] {
  const chips: { label: string; without: Filters }[] = [];
  const w = (patch: Partial<Filters>) => clean({ ...f, ...patch });
  if (f.q) chips.push({ label: `“${f.q}”`, without: w({ q: undefined }) });
  f.brands?.forEach((b) => chips.push({ label: b, without: w({ brands: f.brands!.filter((x) => x !== b) }) }));
  f.bodies?.forEach((b) => chips.push({ label: b, without: w({ bodies: f.bodies!.filter((x) => x !== b) }) }));
  f.fuels?.forEach((b) => chips.push({ label: b, without: w({ fuels: f.fuels!.filter((x) => x !== b) }) }));
  if (f.trans) chips.push({ label: f.trans, without: w({ trans: undefined }) });
  if (f.min && f.max) chips.push({ label: `${L(f.min)} – ${L(f.max)}`, without: w({ min: undefined, max: undefined }) });
  else if (f.max) chips.push({ label: `Under ${L(f.max)}`, without: w({ max: undefined }) });
  else if (f.min) chips.push({ label: `Over ${L(f.min)}`, without: w({ min: undefined }) });
  if (f.seats) chips.push({ label: `${f.seats}+ seats`, without: w({ seats: undefined }) });
  if (f.luxury) chips.push({ label: "Luxury", without: w({ luxury: undefined }) });
  if (f.colour) chips.push({ label: f.colour, without: w({ colour: undefined }) });
  if (f.yearMin) chips.push({ label: `${f.yearMin} or newer`, without: w({ yearMin: undefined }) });
  if (f.kmMax) chips.push({ label: `Under ${f.kmMax.toLocaleString("en-IN")} km`, without: w({ kmMax: undefined }) });
  return chips;
}

/** One-line summary used in WhatsApp messages: "SUV, Automatic, under ₹20 L". */
export const summary = (f: Filters) => describe(f).map((c) => c.label).join(", ");
