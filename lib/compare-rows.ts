import { lakh } from "./brands";
import { type Car, formatKm, ownerLabel } from "./cars";
import { formatMonthly } from "./finance";

/** The rows of a side-by-side comparison. `n` gives the number to compare; `low` means smaller is better. */
export type CompareRow = { k: string; v: (c: Car) => string; n?: (c: Car) => number; low?: boolean };

export const COMPARE_ROWS: CompareRow[] = [
  { k: "Price", v: (c) => lakh(c.price), n: (c) => c.price, low: true },
  { k: "Per month", v: (c) => formatMonthly(c.price) },
  { k: "Year", v: (c) => String(c.year), n: (c) => c.year },
  { k: "Kilometres", v: (c) => formatKm(c.km), n: (c) => c.km, low: true },
  { k: "Fuel", v: (c) => c.fuel },
  { k: "Gearbox", v: (c) => c.transmission },
  { k: "Body", v: (c) => c.body },
  { k: "Seats", v: (c) => String(c.seats) },
  { k: "Ownership", v: (c) => ownerLabel(c.owners), n: (c) => c.owners, low: true },
  { k: "Colour", v: (c) => c.colour ?? "Ask us" },
];

/** True when this car has the better value in the row (and the cars differ). */
export const isBest = (row: CompareRow, car: Car, list: Car[]) => {
  if (!row.n || list.length < 2) return false;
  const vals = list.map(row.n);
  if (new Set(vals).size < 2) return false;
  return row.n(car) === (row.low ? Math.min(...vals) : Math.max(...vals));
};
