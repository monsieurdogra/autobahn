import { type Car, cars } from "./cars";
import { toSearch } from "./query";

export type BrandStat = { brand: string; count: number; from: number; cover: Car };

/** Every make in stock, most cars first, with its cheapest price and a representative car. */
export const brandStats = (): BrandStat[] => {
  const m = new Map<string, Car[]>();
  for (const c of cars) m.set(c.brand, [...(m.get(c.brand) ?? []), c]);
  return [...m.entries()]
    .map(([brand, list]) => ({
      brand,
      count: list.length,
      from: Math.min(...list.map((c) => c.price)),
      cover: [...list].sort((a, b) => b.hero - a.hero || b.price - a.price)[0],
    }))
    .sort((a, b) => b.count - a.count || a.brand.localeCompare(b.brand));
};

export const brandHref = (base: string, brand: string) => `${base}/cars/${toSearch({ brands: [brand] })}`;

/** "₹3.25 L" style, without trailing zeros, for compact labels. */
export const lakh = (p: number) => (p >= 1e7 ? `₹${+(p / 1e7).toFixed(2)} Cr` : `₹${+(p / 1e5).toFixed(2)} L`);
