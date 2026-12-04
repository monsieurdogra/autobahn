import { brands, cars, type Body } from "./cars";
import type { Filters, Sort } from "./query";

/**
 * Turns a plain phrase into filters, no AI involved.
 *   "automatic suv under 20 lakh"      -> SUV, Automatic, max ₹20 L
 *   "white mercedes 2020 or newer"      -> Mercedes-Benz, White, 2020+
 *   "7 seater diesel between 15 and 30L" -> 7+ seats, Diesel, ₹15–30 L
 * Words it can't place but that appear in the inventory (e.g. "fortuner") stay as free text;
 * anything else is returned in `ignored` so the UI can say so.
 */
export function parseSearch(input: string): { filters: Filters; ignored: string[] } {
  let s = ` ${input.toLowerCase().replace(/[₹,]/g, " ").replace(/\brs\.?(?=\s|\d|$)/g, " ").replace(/\s+/g, " ")} `;
  const f: Filters = {};
  const take = (re: RegExp, fn: (m: RegExpMatchArray) => void) => {
    const m = s.match(re);
    if (m) { fn(m); s = s.replace(m[0], " "); }
  };

  // ---- money ----
  const UNIT = "(lakhs?|lacs?|l|cr|crores?|k)?";
  const money = (n: string, u?: string) => {
    const v = parseFloat(n);
    if (!u) return v >= 1000 ? v : v * 1e5; // bare numbers: rupees if large, lakh otherwise
    if (u.startsWith("c")) return v * 1e7;
    if (u === "k") return v * 1e3;
    return v * 1e5;
  };
  take(new RegExp(`(?:between|from)?\\s(\\d+(?:\\.\\d+)?)\\s*${UNIT}\\s*(?:-|to|and)\\s*(\\d+(?:\\.\\d+)?)\\s*${UNIT}\\b`), (m) => {
    const u = m[4] || m[2];
    f.min = money(m[1], m[2] || u);
    f.max = money(m[3], u);
  });
  take(new RegExp(`(?:under|below|upto|up to|less than|within|max|maximum|<|budget(?: of| is)?)\\s*(\\d+(?:\\.\\d+)?)\\s*${UNIT}\\b`), (m) => (f.max = money(m[1], m[2])));
  take(new RegExp(`(?:above|over|more than|min|minimum|>|starting)\\s*(\\d+(?:\\.\\d+)?)\\s*${UNIT}\\b`), (m) => (f.min = money(m[1], m[2])));
  take(/(?:around|about|~)\s*(\d+(?:\.\d+)?)\s*(lakhs?|lacs?|l|cr|crores?)\b/, (m) => {
    const v = money(m[1], m[2]);
    f.min = Math.round(v * 0.85);
    f.max = Math.round(v * 1.15);
  });
  take(/\s(\d+(?:\.\d+)?)\s*(lakhs?|lacs?|l|cr|crores?)\b/, (m) => (f.max = money(m[1], m[2])));

  // ---- km ----
  take(/(?:under|below|less than)\s*(\d+)\s*(k)?\s*(?:km|kms|kilometres|kilometers)\b/, (m) => (f.kmMax = +m[1] * (m[2] ? 1000 : 1)));
  take(/\blow (?:km|kms|mileage|kilometres)\b/, () => (f.kmMax = 40000));

  // ---- year ----
  take(/(?:after|from|since|newer than)\s*(20\d\d)\b/, (m) => (f.yearMin = +m[1] + (/after|newer/.test(m[0]) ? 1 : 0)));
  take(/\b(20\d\d)\s*(?:\+|or newer|or later|onwards|and above|model or newer)/, (m) => (f.yearMin = +m[1]));
  take(/\b(20[0-2]\d)\b(?:\s*model)?/, (m) => (f.yearMin = +m[1]));

  // ---- seats ----
  take(/\b([4-8])\s*-?\s*(?:seater|seats?|str)\b/, (m) => (f.seats = +m[1]));
  take(/\bbig family\b|\bfamily of [5-9]\b|\bseven seater\b/, () => (f.seats = 6));

  // ---- body ----
  const bodies = new Set<Body>();
  take(/\bsuvs?\b|\bcompact suvs?\b|\bjeeps?\b(?= )/, () => bodies.add("SUV"));
  take(/\bsedans?\b|\bsaloons?\b/, () => bodies.add("Sedan"));
  take(/\bhatch(?:back)?s?\b|\bsmall car\b|\bcity car\b/, () => bodies.add("Hatchback"));
  take(/\bmpvs?\b|\bmuvs?\b|\bpeople carrier\b/, () => bodies.add("MPV"));
  if (bodies.size) f.bodies = [...bodies];

  // ---- fuel ----
  const fuels = new Set<string>();
  take(/\bpetrol\b|\bgasoline\b/, () => fuels.add("Petrol"));
  take(/\bdiesel\b/, () => fuels.add("Diesel"));
  take(/\belectric\b|\bevs?\b|\bbattery\b/, () => fuels.add("Electric"));
  if (fuels.size) f.fuels = [...fuels];

  // ---- gearbox ----
  take(/\bautomatic\b|\bautomatics\b|\bauto\b|\bamt\b|\bdct\b|\bdsg\b|\bcvt\b|\bgearless\b/, () => (f.trans = "Automatic"));
  take(/\bmanual\b|\bstick ?shift\b|\bgear car\b/, () => (f.trans = "Manual"));

  // ---- luxury ----
  take(/\bluxury\b|\bluxurious\b|\bpremium\b|\bluxe\b/, () => (f.luxury = true));

  // ---- sort words ----
  const sorts: [RegExp, Sort][] = [
    [/\bcheap(?:est)?\b|\blowest price\b|\baffordable\b/, "price-asc"],
    [/\bnewest\b|\blatest model\b/, "year"],
    [/\blowest km\b|\bleast driven\b/, "km"],
  ];
  for (const [re, so] of sorts) take(re, () => (f.sort = so));

  // ---- brands (aliases first, then names from the inventory) ----
  const found = new Set<string>();
  const ALIAS: [RegExp, string][] = [
    [/\bmercedes(?:[- ]benz)?\b|\bmerc\b|\bbenz\b|\bmb\b/, "Mercedes-Benz"],
    [/\bvw\b|\bvolkswagen\b|\bvolks\b/, "Volkswagen"],
    [/\bmg\b|\bmorris(?: garages?)?\b/, "MG"],
    [/\bland rover\b|\brange rover\b|\blandrover\b|\brangerover\b/, "Land Rover"],
    [/\bmaruti(?: suzuki)?\b|\bsuzuki\b/, "Maruti Suzuki"],
    [/\bškoda\b|\bskoda\b/, "Skoda"],
    [/\bjag\b|\bjaguar\b/, "Jaguar"],
    [/\bbeemer\b|\bbimmer\b/, "BMW"],
  ];
  for (const [re, b] of ALIAS) take(re, () => found.add(b));
  for (const b of brands) take(new RegExp(`\\b${b.toLowerCase().replace(/[-\s]/g, "[- ]?")}\\b`), () => found.add(b));
  if (found.size) f.brands = [...found].filter((b) => brands.includes(b));

  // ---- colour ----
  const COLOURS = [...new Set(cars.map((c) => c.colour).filter(Boolean) as string[])];
  take(/\bgr[ae]y\b/, () => (f.colour = "Grey"));
  for (const col of COLOURS) take(new RegExp(`\\b${col.toLowerCase()}\\b`), () => (f.colour = col));

  // ---- leftovers ----
  const STOP = new Set(
    "a an the i im i'm we want wanted need needs looking look for find show me with without and or in of to car cars vehicle vehicles something some good nice best any one under below budget my our is are around about please get buy used second hand pre owned preowned model models type kind like would love that which within upto up range price priced cost costing rupees lakh lakhs lac l cr crore than less more over above km kms family".split(" "),
  );
  const hay = cars.map((c) => `${c.model} ${c.variant}`.toLowerCase()).join(" ");
  const keep: string[] = [], ignored: string[] = [];
  for (const w of s.split(/\s+/).filter(Boolean)) {
    if (STOP.has(w) || /^\d+$/.test(w)) continue;
    if (w.length > 1 && hay.includes(w)) keep.push(w);
    else ignored.push(w);
  }
  if (keep.length) f.q = keep.join(" ");
  return { filters: f, ignored };
}
