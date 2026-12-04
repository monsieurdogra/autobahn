import { type Car, cars } from "./cars";
import { type Filters, filterCars, toSearch } from "./query";

/** Shopping-by-purpose shortcuts (B's tiles, C's finder). Each is just a set of filters. */
export const PRESETS = [
  { id: "family", label: "Family 6–7 seaters", short: "6–7 seats", filters: { seats: 6 } as Filters },
  { id: "first", label: "First car", short: "Under ₹8 L", filters: { max: 8e5 } as Filters },
  { id: "city", label: "Automatic city cars", short: "Auto, under ₹15 L", filters: { trans: "Automatic", max: 15e5, bodies: ["Hatchback", "SUV"] } as Filters },
  { id: "suv", label: "SUVs", short: "High seats, big boots", filters: { bodies: ["SUV"] } as Filters },
  { id: "luxury", label: "Luxury", short: "Mercedes-Benz, BMW, Audi & more", filters: { luxury: true } as Filters },
  { id: "electric", label: "Electric", short: "No fuel bills", filters: { fuels: ["Electric"] } as Filters },
] as const;

export type Preset = (typeof PRESETS)[number];
export const presetCars = (p: Preset): Car[] => filterCars(p.filters);
export const presetHref = (base: string, p: Preset) => `${base}${toSearch(p.filters)}`;
/** A good-looking representative photo for a preset tile: the priciest car with a big photo, else the priciest car. */
export const presetCover = (p: Preset): Car => {
  const list = presetCars(p).sort((a, b) => b.hero - a.hero || b.price - a.price);
  return list[0] ?? cars[0];
};

/** Budget slider stops, in lakh. The last stop means "no upper limit". */
export const BUDGET_STEPS = [3, 4, 5, 6, 7, 8, 9, 10, 12, 14, 16, 18, 20, 25, 30, 35, 40, 45, 50, 60, 70, 85, 110];
export const stepLabel = (l: number, last = false) => (last ? "Any" : l >= 100 ? `₹${l / 100} Cr` : `₹${l} L`);

/** Budget bands for select menus (Collection, Find Your Fit). */
export const BUDGET_BANDS: { label: string; min?: number; max?: number }[] = [
  { label: "Under ₹10 lakh", max: 10e5 },
  { label: "₹10 – 20 lakh", min: 10e5, max: 20e5 },
  { label: "₹20 – 35 lakh", min: 20e5, max: 35e5 },
  { label: "₹35 – 60 lakh", min: 35e5, max: 60e5 },
  { label: "Over ₹60 lakh", min: 60e5 },
];
/** Index of the band matching these filters, -1 for none, -2 for a custom range. */
export const bandIndex = (f: Filters) =>
  !f.min && !f.max ? -1 : BUDGET_BANDS.findIndex((b) => b.min === f.min && b.max === f.max) === -1 ? -2 : BUDGET_BANDS.findIndex((b) => b.min === f.min && b.max === f.max);
export const withBand = (f: Filters, i: number): Filters => ({ ...f, min: BUDGET_BANDS[i]?.min, max: BUDGET_BANDS[i]?.max });
