import { toWebp } from "./resize";

/*
 * The website's forms → the dashboard (POST /api/leads, functions/api/leads/). When there's no backend
 * (`next dev`, the Vercel share link) `offline` is true and the form falls back to WhatsApp.
 */
export type LeadType = "sell" | "drive" | "enquiry";
export type LeadResult = { ok: true } | { ok: false; offline: boolean; error: string };

export async function sendLead(type: LeadType, data: Record<string, unknown>, website = ""): Promise<LeadResult> {
  try {
    const r = await fetch("/api/leads", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ type, data, website }) });
    if (r.status === 404 || r.status === 405 || !(r.headers.get("content-type") ?? "").includes("json")) return { ok: false, offline: true, error: "" };
    const j = await r.json();
    return r.ok ? { ok: true } : { ok: false, offline: false, error: j.error ?? "Something went wrong. Please try again, or WhatsApp us." };
  } catch {
    return { ok: false, offline: true, error: "" };
  }
}

/** A Sell-your-car photo: shrunk in the browser, stored privately for the showroom. Returns its key, or null. */
export async function sendLeadPhoto(file: File): Promise<string | null> {
  try {
    const body = new FormData();
    body.append("photo", await toWebp(file, 1280, 0.8), "photo.webp");
    const r = await fetch("/api/leads/photo", { method: "POST", body });
    if (!r.ok) return null;
    return ((await r.json()) as { key?: string }).key ?? null;
  } catch {
    return null;
  }
}

/** Hidden field bots fill in and people never see. */
export const HONEYPOT = { name: "website", tabIndex: -1, autoComplete: "off", "aria-hidden": true, className: "absolute left-[-9999px] h-px w-px opacity-0" } as const;

/** Indian mobile numbers: 10 digits, optionally with +91 or a leading 0. */
export const phoneOk = (p: string) => /^(\+?91|0)?[6-9]\d{9}$/.test(p.replace(/[\s-]/g, ""));
