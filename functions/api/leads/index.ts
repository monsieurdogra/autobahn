import { putRecord } from "../../_lib/db";
import { type Ctx, type D1, json, now } from "../../_lib/env";

/*
 * POST /api/leads: the public site's forms. Each lands in the dashboard as New:
 *   sell      Sell your car (home and /sell)      → Sell leads
 *   drive     Book a test drive (car pages)       → Test drives
 *   enquiry   Loan eligibility "Send to us", other enquiries → Enquiries
 * A hidden "website" field catches bots; a visitor gets 8 submissions per 10 minutes.
 */
const s = (v: unknown, max = 200) => (typeof v === "string" ? v.trim().slice(0, max) : "");
const n = (v: unknown) => { const x = Number(String(v ?? "").replace(/[^\d.]/g, "")); return Number.isFinite(x) ? Math.round(x) : 0; };
const phoneOk = (p: string) => p.replace(/\D/g, "").length >= 10;
const id = (p: string) => `${p}-${Date.now().toString(36)}-${crypto.randomUUID().slice(0, 6)}`;

/** Each limit (forms, photos) counts on its own. */
export async function tooMany(db: D1, request: Request, limit = 8, bucket = "form") {
  const raw = request.headers.get("cf-connecting-ip") ?? "local";
  const ip = bucket + ":" + [...new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(`autobahn:${raw}`)))].slice(0, 12).map((b) => b.toString(16).padStart(2, "0")).join("");
  const since = Date.now() - 10 * 60e3;
  await db.prepare("DELETE FROM hits WHERE at < ?").bind(Date.now() - 24 * 3600e3).run();
  const c = await db.prepare("SELECT COUNT(*) AS c FROM hits WHERE ip = ? AND at > ?").bind(ip, since).first<{ c: number }>();
  if ((c?.c ?? 0) >= limit) return true;
  await db.prepare("INSERT INTO hits (ip, at) VALUES (?, ?)").bind(ip, Date.now()).run();
  return false;
}

export const onRequestPost = async ({ request, env }: Ctx) => {
  const body = (await request.json().catch(() => null)) as { type?: string; website?: string; data?: Record<string, unknown> } | null;
  if (!body?.data || typeof body.data !== "object") return json({ error: "Missing details" }, 400);
  if (body.website) return json({ ok: true }); // bot: pretend it worked
  if (await tooMany(env.DB, request)) return json({ error: "Too many requests. Please try again in a few minutes, or WhatsApp us." }, 429);
  const d = body.data;
  const name = s(d.name, 80), phone = s(d.phone, 20);
  if (!name || !phoneOk(phone)) return json({ error: "Add your name and a phone number." }, 400);
  const submitted = now();

  if (body.type === "sell") {
    const lead = {
      id: id("sl"), name, phone, email: s(d.email, 120), city: s(d.city, 80),
      car: s(d.car, 160), regYear: s(d.regYear, 4), regNo: s(d.regNo, 20).toUpperCase(), colour: s(d.colour, 40),
      km: n(d.km), fuel: s(d.fuel, 20), transmission: s(d.transmission, 20), owner: s(d.owner, 10), condition: s(d.condition, 30), expected: n(d.expected),
      photos: Array.isArray(d.photos) ? d.photos.filter((p): p is string => typeof p === "string" && /^leads\/[a-z0-9-]+\.webp$/.test(p)).slice(0, 10) : [],
      submitted, status: "New",
    };
    if (!lead.car) return json({ error: "Add your car's make and model." }, 400);
    await putRecord(env.DB, "sell", lead.id, lead);
    return json({ ok: true });
  }
  if (body.type === "drive") {
    const lead = { id: id("td"), name, phone, email: s(d.email, 120), vehicle: s(d.vehicle, 160), slug: s(d.slug, 120), preferred: s(d.preferred, 40), submitted, status: "New" };
    await putRecord(env.DB, "drive", lead.id, lead);
    return json({ ok: true });
  }
  if (body.type === "enquiry") {
    const lead = { id: id("en"), name, phone, vehicle: s(d.vehicle, 160) || undefined, message: s(d.message, 3000), source: s(d.source, 30) || "Website", submitted, status: "New" };
    await putRecord(env.DB, "enquiry", lead.id, lead);
    return json({ ok: true });
  }
  return json({ error: "Unknown form" }, 400);
};
