import type { FinderData } from "@/components/site/finder-tabs";
import { BODIES, type Body, type Car, FUELS, cars, featured, heroCars, photo } from "./cars";
import { buyHref } from "./links";
import { BUDGET_BANDS } from "./presets";
import { type Filters, filterCars } from "./query";

/** The best-looking car for a set of filters: one with big photos first, then the priciest. */
/** Cars whose main photo has black bars baked in on the current site: fine in a card, not as a big tile. */
const LETTERBOXED = ["2022-mercedes-benz-eqs-580-4matic"];

export const coverFor = (f: Filters, skip: string[] = []): Car | undefined => {
  const list = [...filterCars(f)].filter((c) => !LETTERBOXED.includes(c.slug)).sort((a, b) => b.hero - a.hero || b.price - a.price);
  return list.find((c) => !skip.includes(c.slug)) ?? list[0];
};

/** Trending: the hand-picked cars plus the ones with big photos, no repeats. */
export const trending = (n = 8) =>
  [...heroCars(), ...featured()].filter((c, i, a) => a.findIndex((x) => x.slug === c.slug) === i).slice(0, n);

/** Budget bands, bodies and fuels that actually have cars in stock. */
export const BANDS = BUDGET_BANDS.map((b) => ({
  ...b,
  short: b.min && b.max ? `₹${b.min / 1e5}–${b.max / 1e5} Lakh` : b.max ? `Under ₹${b.max / 1e5} Lakh` : `Above ₹${(b.min ?? 0) / 1e5} Lakh`,
  f: { min: b.min, max: b.max } as Filters,
})).filter((b) => filterCars(b.f).length);
export const BODY_TYPES = BODIES.filter((b) => filterCars({ bodies: [b] }).length) as Body[];
export const plural = (b: Body) => (b === "SUV" ? "SUVs" : b === "MPV" ? "MPVs" : `${b}s`);

/** Match-ups worth comparing: same body, close in price, different makes. */
export function comparePairs(n = 3): [Car, Car][] {
  const out: [Car, Car][] = [];
  for (const a of trending(16)) {
    const b = cars.find((c) => c.slug !== a.slug && c.body === a.body && c.brand !== a.brand && Math.abs(Math.log(c.price / a.price)) < 0.2);
    if (b && !out.some(([x, y]) => [x.slug, y.slug].includes(a.slug) || [x.slug, y.slug].includes(b.slug))) out.push([a, b]);
    if (out.length === n) break;
  }
  return out;
}

export const initials = (name: string) => name.split(/\s+/).map((w) => w[0]).slice(0, 2).join("").toUpperCase();

/** "Find your dream car": the same four tabs on every home. */
export function finderData(): FinderData {
  return {
    budget: BANDS.map((b) => {
      const c = coverFor(b.f);
      return { label: b.short, href: buyHref(b.f), img: c ? photo(c, 0, "sm") : undefined };
    }),
    body: BODY_TYPES.map((b) => ({ body: b, label: plural(b), href: buyHref({ bodies: [b] }) })),
    fuel: FUELS.filter((f) => filterCars({ fuels: [f] }).length).map((f) => ({ label: f, href: buyHref({ fuels: [f] }) })),
    gearbox: (["Automatic", "Manual"] as const).map((t) => ({ label: t, href: buyHref({ trans: t }) })),
  };
}

/** Popular match-ups as slug pairs, for the compare pickers. */
export const comparePairSlugs = (n = 3, from = 0): [string, string][] =>
  comparePairs(n + from).slice(from).map(([a, b]) => [a.slug, b.slug]);
