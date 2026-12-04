"use client";

import { useCallback, useEffect, useState } from "react";
import { cars } from "./cars";
import { FAQS } from "./faq";
import { ESCALATE, GREETING } from "./assistant";
import { REVIEWS, SITE } from "./site";

/*
 * The admin prototype's data. Vehicles start from the real inventory; every lead, test drive and
 * enquiry is made up (names, numbers and emails are placeholders). Changes live in this browser
 * only (localStorage), so the owner can click through and edit without touching the real site.
 */

export const VEHICLE_STATUS = ["Available", "Reserved", "Sold", "Coming soon", "Archived"] as const;
export type VehicleStatus = (typeof VEHICLE_STATUS)[number];
export const SEGMENTS = ["Luxury", "Standard premium"] as const;

export type Vehicle = {
  id: string; brand: string; model: string; variant: string; year: number; regYear: number; price: number; km: number;
  fuel: string; transmission: string; body: string; seats: number; owners: number; colour: string; regState: string;
  status: VehicleStatus; segment: (typeof SEGMENTS)[number]; featured: boolean; needsReview: boolean;
  engine: string; power: string; torque: string; description: string; features: string[];
  photos: string[]; // served paths or object URLs; the first is the cover
  addedAt: string;
};

export const DRIVE_STATUS = ["New", "Contacted", "Confirmed", "Completed", "Cancelled", "No show"] as const;
export const SELL_STATUS = ["New", "Contacted", "Inspection scheduled", "Offer made", "Purchased", "Declined"] as const;
export const ENQ_STATUS = ["New", "Replied", "Closed"] as const;

export type TestDrive = { id: string; name: string; phone: string; email: string; vehicle: string; preferred: string; submitted: string; status: (typeof DRIVE_STATUS)[number] };
export type SellLead = { id: string; name: string; phone: string; car: string; km: number; fuel: string; transmission: string; owner: string; condition: string; expected: number; submitted: string; status: (typeof SELL_STATUS)[number] };
export type Enquiry = { id: string; name: string; phone: string; vehicle?: string; message: string; source: "Website" | "WhatsApp" | "AI assistant"; submitted: string; status: (typeof ENQ_STATUS)[number] };
export type Review = { id: string; name: string; car: string; text: string; rating: number; published: boolean; featured: boolean };
export type Settings = {
  address: string; hours: string; phone: string; whatsapp: string; email: string; maps: string;
  instagram: string; facebook: string; youtube: string; linkedin: string;
  about: { title: string; body: string }[];
};
export type Assistant = {
  enabled: boolean; provider: "deepseek" | "qwen"; greeting: string; escalation: string; info: string; faqs: string;
};

export type AdminState = {
  vehicles: Vehicle[]; drives: TestDrive[]; sells: SellLead[]; enquiries: Enquiry[]; reviews: Review[]; settings: Settings; assistant: Assistant;
};

const seedVehicles = (): Vehicle[] =>
  cars.map((c, i) => ({
    id: c.slug, brand: c.brand, model: c.model, variant: c.variant, year: c.year, regYear: c.year, price: c.price, km: c.km,
    fuel: c.fuel, transmission: c.transmission, body: c.body, seats: c.seats, owners: c.owners, colour: c.colour ?? "", regState: c.regState,
    status: c.status === "reserved" ? "Reserved" : "Available", segment: c.luxury ? "Luxury" : "Standard premium", featured: c.featured,
    needsReview: i % 23 === 7, engine: "", power: "", torque: "", description: "", features: [],
    photos: Array.from({ length: c.photos }, (_, k) => `/cars/${c.slug}/${k}.webp`), addedAt: c.addedAt,
  }));

// Placeholder people. Not real customers.
const PEOPLE = [
  ["Rahul Menon", "rahul.m@example.com"], ["Priya Nair", "priya.nair@example.com"], ["Arjun Rao", "arjun.rao@example.com"],
  ["Sneha Iyer", "sneha.i@example.com"], ["Karthik Reddy", "karthik.r@example.com"], ["Divya Shetty", "divya.s@example.com"],
  ["Vikram Gowda", "vikram.g@example.com"], ["Ananya Kulkarni", "ananya.k@example.com"], ["Rohan Das", "rohan.das@example.com"],
  ["Meera Pillai", "meera.p@example.com"],
];
const phone = (i: number) => `+91 90000 ${String(10011 + i * 137).padStart(5, "0")}`;
const day = (d: number, h = 11) => new Date(Date.UTC(2026, 11, 4 - d, h - 5, 30)).toISOString();
const name = (slug: string) => { const c = cars.find((x) => x.slug === slug)!; return `${c.year} ${c.name} ${c.variant}`; };
const pick = (n: number) => cars[(n * 7) % cars.length].slug;

const seed = (): AdminState => ({
  vehicles: seedVehicles(),
  drives: PEOPLE.slice(0, 8).map(([n, e], i) => ({
    id: `td${i}`, name: n, phone: phone(i), email: e, vehicle: name(pick(i)), preferred: day(-1 - (i % 4), 10 + (i % 6)), submitted: day(i * 2, 9 + i),
    status: (["New", "New", "Contacted", "Confirmed", "New", "Completed", "Cancelled", "New"] as const)[i],
  })),
  sells: [
    ["2018 Toyota Fortuner 2.8 4x2 AT", 72000, "Diesel", "Automatic", "1st", "Excellent", 28e5],
    ["2021 Honda City ZX CVT", 31000, "Petrol", "Automatic", "1st", "Excellent", 11e5],
    ["2017 Audi A4 35 TDI", 64000, "Diesel", "Automatic", "2nd", "Good", 17.5e5],
    ["2020 Hyundai Creta SX", 41000, "Petrol", "Manual", "1st", "Good", 11e5],
    ["2016 BMW 320d Luxury Line", 98000, "Diesel", "Automatic", "2nd", "Good", 14e5],
    ["2022 Tata Nexon XZ Plus", 22000, "Petrol", "Manual", "1st", "Excellent", 8.5e5],
  ].map(([car, km, fuel, tr, own, cond, exp], i) => ({
    id: `sl${i}`, name: PEOPLE[(i + 3) % 10][0], phone: phone(i + 20), car: car as string, km: km as number, fuel: fuel as string, transmission: tr as string,
    owner: own as string, condition: cond as string, expected: exp as number, submitted: day(i * 3 + 1, 12 + i), status: (["New", "New", "Contacted", "Inspection scheduled", "Offer made", "Declined"] as const)[i],
  })),
  enquiries: [
    { msg: "Is this still available? Can I see it this weekend?", src: "Website" as const },
    { msg: "What's the best price on this one? Looking to buy this month.", src: "WhatsApp" as const },
    { msg: "Asked about automatic SUVs under 20 lakh, then asked to talk to someone.", src: "AI assistant" as const },
    { msg: "Do you take a 2016 Swift in exchange?", src: "Website" as const },
  ].map((x, i) => ({ id: `en${i}`, name: PEOPLE[(i + 5) % 10][0], phone: phone(i + 40), vehicle: i === 3 ? undefined : name(pick(i + 11)), message: x.msg, source: x.src, submitted: day(i + 1, 15), status: i ? "New" : "Replied" })),
  reviews: REVIEWS.map((r, i) => ({ id: `rv${i}`, name: r.name, car: r.car ?? "", text: `${r.short} ${r.body}`, rating: 5, published: true, featured: i < 2 })),
  settings: {
    address: `Autobahn Cars Showroom, ${SITE.address}`, hours: SITE.hours, phone: SITE.phone, whatsapp: SITE.phone, email: "", maps: SITE.maps,
    instagram: "", facebook: "", youtube: "", linkedin: "",
    about: [
      { title: "Our philosophy", body: "We believe great cars deserve great presentation. We take time with each vehicle — inspecting, detailing and documenting — so that when you meet it, you meet it at its best." },
      { title: "Our approach", body: "Curated inventory. Transparent conversations. Finance and exchange handled in-house. A single advisor from enquiry to delivery." },
    ],
  },
  assistant: {
    enabled: true, provider: "deepseek", greeting: GREETING, escalation: ESCALATE,
    info: "Autobahn Cars is a multi-brand pre-owned car showroom specialising in premium and luxury vehicles.",
    faqs: FAQS.map((f) => `Q: ${f.q}\nA: ${f.a}`).join("\n\n"),
  },
});

const KEY = "autobahn-admin-v1";
let cache: AdminState | null = null;
const subs = new Set<() => void>();

function load(): AdminState {
  if (cache) return cache;
  try {
    const raw = typeof window !== "undefined" ? localStorage.getItem(KEY) : null;
    cache = raw ? (JSON.parse(raw) as AdminState) : seed();
  } catch {
    cache = seed();
  }
  return cache;
}

/** Shared admin state for every page, saved to this browser. */
export function useAdmin() {
  const [state, setState] = useState<AdminState | null>(null);
  useEffect(() => {
    setState(load());
    const f = () => setState(load());
    subs.add(f);
    return () => { subs.delete(f); };
  }, []);
  const update = useCallback((fn: (s: AdminState) => AdminState) => {
    cache = fn(load());
    try { localStorage.setItem(KEY, JSON.stringify(cache)); } catch { /* storage full: keep in memory */ }
    subs.forEach((s) => s());
  }, []);
  const reset = useCallback(() => { cache = seed(); localStorage.removeItem(KEY); subs.forEach((s) => s()); }, []);
  return { state, update, reset };
}

/** A sell request from the public site's form: lands at the top of the admin's Sell leads, in this browser. */
export function addSellLead(l: Omit<SellLead, "id" | "submitted" | "status">) {
  const s = load();
  cache = { ...s, sells: [{ ...l, id: `sl-${Date.now()}`, submitted: new Date().toISOString(), status: "New" }, ...s.sells] };
  try { localStorage.setItem(KEY, JSON.stringify(cache)); } catch { /* storage full: keep in memory */ }
  subs.forEach((f) => f());
}

export const SESSION = "autobahn-admin-session";
export const fmtDate = (iso: string, time = true) =>
  new Date(iso).toLocaleString("en-IN", { day: "numeric", month: "short", year: "numeric", ...(time ? { hour: "numeric", minute: "2-digit" } : {}), timeZone: "Asia/Kolkata" });
