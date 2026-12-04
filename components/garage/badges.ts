import { type Car, latest } from "@/lib/cars";

const NEW = new Set(latest(8).map((c) => c.slug));
export const badgesFor = (c: Car) =>
  [
    c.status === "reserved" && "Reserved",
    NEW.has(c.slug) && "Just in",
    c.km < 20000 && "Low km",
    c.owners === 1 && "1st owner",
    c.seats >= 7 && "7 seats",
    c.fuel === "Electric" && "Electric",
  ].filter(Boolean).slice(0, 2) as string[];
