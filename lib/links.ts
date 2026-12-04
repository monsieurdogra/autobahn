import { type Filters, toSearch } from "./query";

export const buyHref = (f: Filters = {}) => `/buy/${toSearch(f)}`;
export const compareHref = (slugs: string[]) => `/compare/?cars=${slugs.join(",")}`;

export const QUICK: { label: string; f: Filters }[] = [
  { label: "SUVs under ₹20 L", f: { bodies: ["SUV"], max: 20e5 } },
  { label: "Automatic", f: { trans: "Automatic" } },
  { label: "Under ₹10 L", f: { max: 10e5 } },
  { label: "Luxury", f: { luxury: true } },
  { label: "7 seats", f: { seats: 7 } },
  { label: "Electric", f: { fuels: ["Electric"] } },
];
