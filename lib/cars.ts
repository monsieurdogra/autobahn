import raw from "../data/cars.json";

export type Body = "Hatchback" | "Sedan" | "SUV" | "MPV";
export type Car = {
  slug: string;
  brand: string;
  model: string;
  variant: string;
  name: string;
  year: number;
  price: number;
  km: number;
  fuel: string;
  transmission: "Automatic" | "Manual";
  body: Body;
  owners: number;
  colour: string | null;
  seats: number;
  regState: string;
  status: "available" | "reserved";
  featured: boolean;
  luxury: boolean;
  addedAt: string;
  photos: number;
  hero: number;
};

export const cars = raw as Car[];
export const BODIES: Body[] = ["Hatchback", "Sedan", "SUV", "MPV"];
export const FUELS = ["Petrol", "Diesel", "Electric"];
export const brands = [...new Set(cars.map((c) => c.brand))].sort();

export const getCar = (slug: string) => cars.find((c) => c.slug === slug);

/** Newest listings first (the API's created_at order). */
export const latest = (n = 8) => [...cars].sort((a, b) => b.addedAt.localeCompare(a.addedAt)).slice(0, n);
export const featured = () => cars.filter((c) => c.featured);
/** Cars with 1600px hero photos, best looking first. */
export const heroCars = () => cars.filter((c) => c.hero > 0).sort((a, b) => b.price - a.price);

export const similar = (car: Car, n = 4) =>
  cars
    .filter((c) => c.slug !== car.slug)
    .map((c) => ({ c, d: Math.abs(Math.log(c.price / car.price)) + (c.body === car.body ? 0 : 0.6) + (c.brand === car.brand ? -0.15 : 0) }))
    .sort((a, b) => a.d - b.d)
    .slice(0, n)
    .map((x) => x.c);

// ---------- formatting ----------
export const formatPrice = (p: number) =>
  p >= 1e7 ? `₹${(p / 1e7).toFixed(2)} Cr` : `₹${(p / 1e5).toFixed(2)} L`;
export const formatKm = (km: number) => `${km.toLocaleString("en-IN")} km`;
export const ordinal = (n: number) => `${n}${n === 1 ? "st" : n === 2 ? "nd" : n === 3 ? "rd" : "th"}`;
export const ownerLabel = (n: number) => `${ordinal(n)} owner`;
export const title = (c: Car) => `${c.year} ${c.name}`;
export const fullTitle = (c: Car) => `${c.year} ${c.name}${c.variant ? " " + c.variant : ""}`;

// ---------- photos ----------
export const photo = (c: Car, i = 0, size: "sm" | "lg" = "lg") =>
  `/cars/${c.slug}/${i}${size === "sm" ? "-sm" : ""}.webp`;
export const heroPhoto = (c: Car, i = 0) => (c.hero ? `/cars/${c.slug}/hero-${i % c.hero}.webp` : photo(c, i));
/** srcset for a hero photo: 800w copy for phones, full size for large screens. */
export const heroSrcSet = (c: Car, i = 0) =>
  c.hero ? `/cars/${c.slug}/hero-${i % c.hero}-md.webp 800w, ${heroPhoto(c, i)} 1600w` : `${photo(c, i, "sm")} 480w, ${photo(c, i)} 800w`;
export const photos = (c: Car) => Array.from({ length: c.photos }, (_, i) => i);
