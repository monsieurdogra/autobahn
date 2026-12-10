"use client";

import { useCallback, useEffect, useState } from "react";
import { cars } from "./cars";
import { FAQS } from "./faq";
import { ESCALATE, GREETING } from "./assistant";
import { REVIEWS, SITE } from "./site";

/*
 * The dashboard's data.
 *  - Live (on Cloudflare, behind Cloudflare Access): loaded from /api/admin/state; every change is saved to the
 *    database record by record as it happens. Changes to cars, reviews, FAQs and contact details reach the public
 *    site when someone presses Publish (a rebuild, about 3 minutes).
 *  - Demo (no backend: `next dev`, the Vercel share link): vehicles from the real inventory, made-up leads
 *    (placeholder names and numbers), saved in this browser only.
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

export type TestDrive = { id: string; name: string; phone: string; email: string; vehicle: string; slug?: string; preferred: string; submitted: string; status: (typeof DRIVE_STATUS)[number] };
export type SellLead = {
  id: string; name: string; phone: string; car: string; km: number; fuel: string; transmission: string; owner: string; condition: string; expected: number; submitted: string; status: (typeof SELL_STATUS)[number];
  email?: string; city?: string; regYear?: string; regNo?: string; colour?: string; photos?: string[]; // photos: private R2 keys (leads/<id>.webp)
};
export type Enquiry = { id: string; name: string; phone: string; vehicle?: string; message: string; source: "Website" | "WhatsApp" | "AI assistant" | "Loan check"; submitted: string; status: (typeof ENQ_STATUS)[number] };
export type Faq = { id: string; q: string; a: string; order: number };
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
  vehicles: Vehicle[]; drives: TestDrive[]; sells: SellLead[]; enquiries: Enquiry[]; reviews: Review[]; faqs: Faq[]; settings: Settings; assistant: Assistant;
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
  faqs: FAQS.map((f) => ({ ...f })),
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

const KEY = "autobahn-admin-v2";
const COLLECTIONS = { vehicles: "vehicle", drives: "drive", sells: "sell", enquiries: "enquiry", reviews: "review", faqs: "faq" } as const;
const SITE_COLLECTIONS = ["vehicles", "reviews", "faqs"] as const;
type Coll = keyof typeof COLLECTIONS;

export type Meta = {
  mode: "loading" | "live" | "demo" | "signed-out" | "error";
  /** The signed-in email, their name, and whether they are an admin (who manages people). */
  user?: string;
  name?: string;
  role?: "admin" | "member";
  /** Publish is set up (the Pages deploy hook). */
  deploy?: boolean;
  publish?: { pending: boolean; publishedAt: string | null; publishedBy?: string | null };
  /** Set while a save is failing; the dashboard shows it and reloads. */
  error?: string;
  publishing?: boolean;
};

let cache: AdminState | null = null;
let meta: Meta = { mode: "loading" };
let booting: Promise<void> | null = null;
const subs = new Set<() => void>();
const emit = () => subs.forEach((s) => s());

function loadDemo(): AdminState {
  try {
    const raw = localStorage.getItem(KEY);
    return raw ? (JSON.parse(raw) as AdminState) : seed();
  } catch {
    return seed();
  }
}

/** First visit to any dashboard page: the live data if there's a backend, the demo otherwise. */
function boot() {
  booting ??= (async () => {
    try {
      const r = await fetch("/api/admin/state", { cache: "no-store", credentials: "same-origin" });
      if (r.status === 404 || !(r.headers.get("content-type") ?? "").includes("json")) throw new Error("no backend");
      if (r.status === 401) { meta = { mode: "signed-out" }; return; }
      if (!r.ok) { meta = { mode: "error", error: `The dashboard couldn't load (${r.status}). Refresh to try again.` }; return; }
      const j = await r.json();
      const d = seed();
      cache = {
        ...j.state,
        faqs: [...(j.state.faqs ?? [])].sort((a: Faq, b: Faq) => a.order - b.order),
        settings: j.state.settings ?? d.settings,
        assistant: j.state.assistant ?? d.assistant,
      };
      meta = { mode: "live", user: j.user, name: j.name, role: j.role, deploy: j.deploy, publish: j.publish };
    } catch {
      cache = loadDemo();
      meta = { mode: "demo" };
    }
  })().finally(emit);
  return booting;
}

async function send(method: "PUT" | "DELETE", url: string, body?: unknown) {
  const r = await fetch(url, { method, headers: body ? { "content-type": "application/json" } : undefined, body: body ? JSON.stringify(body) : undefined });
  if (!r.ok) throw new Error((await r.json().catch(() => null))?.error ?? `Save failed (${r.status})`);
}

/** Live mode: save what changed between two states, record by record. */
async function sync(prev: AdminState, next: AdminState) {
  const jobs: Promise<void>[] = [];
  let site = false;
  for (const coll of Object.keys(COLLECTIONS) as Coll[]) {
    const kind = COLLECTIONS[coll];
    const before = new Map((prev[coll] as { id: string }[]).map((x) => [x.id, JSON.stringify(x)]));
    const after = new Map((next[coll] as { id: string }[]).map((x) => [x.id, x]));
    for (const [id, x] of after) {
      if (before.get(id) !== JSON.stringify(x)) { jobs.push(send("PUT", `/api/admin/records/${kind}/${encodeURIComponent(id)}`, x)); site ||= (SITE_COLLECTIONS as readonly string[]).includes(coll); }
    }
    for (const id of before.keys()) {
      if (!after.has(id)) { jobs.push(send("DELETE", `/api/admin/records/${kind}/${encodeURIComponent(id)}`)); site ||= (SITE_COLLECTIONS as readonly string[]).includes(coll); }
    }
  }
  for (const key of ["settings", "assistant"] as const) {
    if (JSON.stringify(prev[key]) !== JSON.stringify(next[key])) { jobs.push(send("PUT", `/api/admin/settings/${key}`, next[key])); site ||= key === "settings"; }
  }
  try {
    await Promise.all(jobs);
    if (site && meta.publish) meta = { ...meta, publish: { ...meta.publish, pending: true } };
    if (meta.error) meta = { ...meta, error: undefined };
  } catch (e) {
    meta = { ...meta, error: `${(e as Error).message}. Reloading the latest data.` };
    booting = null;
    await boot();
  }
  emit();
}

/** Shared dashboard state for every page. */
export function useAdmin() {
  const [, tick] = useState(0);
  useEffect(() => {
    const f = () => tick((n) => n + 1);
    subs.add(f);
    void boot();
    return () => { subs.delete(f); };
  }, []);
  const update = useCallback((fn: (s: AdminState) => AdminState) => {
    if (!cache) return;
    const prev = cache;
    cache = fn(prev);
    if (meta.mode === "live") void sync(prev, cache);
    else try { localStorage.setItem(KEY, JSON.stringify(cache)); } catch { /* storage full: keep in memory */ }
    emit();
  }, []);
  const reset = useCallback(() => {
    if (meta.mode !== "demo") return;
    cache = seed(); localStorage.removeItem(KEY); emit();
  }, []);
  const publish = useCallback(async () => {
    meta = { ...meta, publishing: true }; emit();
    try {
      const r = await fetch("/api/admin/publish", { method: "POST" });
      const j = await r.json();
      if (!r.ok) throw new Error(j.error ?? "Publishing failed");
      meta = { ...meta, publish: j, publishing: false, error: undefined };
    } catch (e) {
      meta = { ...meta, publishing: false, error: (e as Error).message };
    }
    emit();
  }, []);
  const clearError = useCallback(() => { meta = { ...meta, error: undefined }; emit(); }, []);
  return { state: cache, meta, update, reset, publish, clearError };
}

/** Demo only: a sell request from the public site's form lands at the top of Sell leads, in this browser. */
export function addSellLead(l: Omit<SellLead, "id" | "submitted" | "status">) {
  const s = cache ?? loadDemo();
  cache = { ...s, sells: [{ ...l, id: `sl-${Date.now()}`, submitted: new Date().toISOString(), status: "New" }, ...s.sells] };
  try { localStorage.setItem(KEY, JSON.stringify(cache)); } catch { /* storage full: keep in memory */ }
  emit();
}

export const SESSION = "autobahn-admin-session";
export const fmtDate = (iso: string, time = true) =>
  new Date(iso).toLocaleString("en-IN", { day: "numeric", month: "short", year: "numeric", ...(time ? { hour: "numeric", minute: "2-digit" } : {}), timeZone: "Asia/Kolkata" });
