"use client";

import { useState } from "react";
import { ArrowRight, CheckIcon, WhatsAppIcon } from "@/components/shared/icons";
import { track } from "@/lib/analytics";
import { HONEYPOT, phoneOk, sendLead } from "@/lib/leads";
import { waSell } from "@/lib/site";

const YEARS = Array.from({ length: 20 }, (_, i) => String(new Date().getFullYear() - i));

/** Defined outside the form so inputs keep focus while typing. */
function L({ t, children, wide }: { t: string; children: React.ReactNode; wide?: boolean }) {
  return (
    <label className={`block ${wide ? "sm:col-span-2" : ""}`}>
      <span className="mb-1.5 block text-[13px] font-semibold">{t}</span>
      {children}
    </label>
  );
}

/**
 * Get a quote: the car and how to reach them. Saved to the dashboard's Sell leads; then WhatsApp is offered for
 * photos. With no backend (local builds) it opens WhatsApp with the details instead.
 */
export function SellQuote({ className = "" }: { className?: string }) {
  const [d, setD] = useState({ make: "", model: "", year: "", km: "", name: "", phone: "" });
  const [bot, setBot] = useState("");
  const [state, setState] = useState<"idle" | "sending" | "sent">("idle");
  const [err, setErr] = useState("");
  const set = (k: keyof typeof d) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => setD({ ...d, [k]: e.target.value });

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!d.make.trim() || !d.model.trim()) return setErr("Add your car's make and model.");
    if (!d.name.trim() || !phoneOk(d.phone)) return setErr("Add your name and a 10-digit mobile number.");
    setErr(""); setState("sending");
    const car = [d.year, d.make.trim(), d.model.trim()].filter(Boolean).join(" ");
    const r = await sendLead("sell", { name: d.name, phone: d.phone, car, km: d.km }, bot);
    track("sell_request", { brand: d.make.trim(), placement: "home" });
    if (r.ok) return setState("sent");
    setState("idle");
    if (r.offline) window.open(waSell(d), "_blank", "noopener");
    else setErr(r.error);
  }

  if (state === "sent") {
    return (
      <div className={`py-4 text-center ${className}`}>
        <span className="mx-auto grid h-12 w-12 place-items-center rounded-full bg-emerald-500/15 text-emerald-600"><CheckIcon size={22} /></span>
        <p className="mt-4 text-[20px] font-bold">Thanks, {d.name.trim().split(" ")[0]}.</p>
        <p className="mx-auto mt-2 max-w-xs text-[15px] text-muted">We&apos;ll call you with an offer. Photos help: send a few on WhatsApp.</p>
        <a href={waSell(d)} target="_blank" rel="noopener" className="mt-5 inline-flex h-12 items-center gap-2 rounded-full bg-wa px-6 text-[15px] font-semibold text-white"><WhatsAppIcon size={18} /> Send photos</a>
      </div>
    );
  }

  return (
    <form onSubmit={submit} noValidate className={`relative grid gap-4 sm:grid-cols-2 ${className}`}>
      <input {...HONEYPOT} value={bot} onChange={(e) => setBot(e.target.value)} />
      <L t="Make"><input value={d.make} onChange={set("make")} placeholder="e.g. Honda" className="field" /></L>
      <L t="Model"><input value={d.model} onChange={set("model")} placeholder="e.g. City" className="field" /></L>
      <L t="Year">
        <select value={d.year} onChange={set("year")} className="field appearance-none"><option value="">Select</option>{YEARS.map((y) => <option key={y}>{y}</option>)}</select>
      </L>
      <L t="Kilometres"><input inputMode="numeric" value={d.km} onChange={set("km")} placeholder="e.g. 45,000" className="field" /></L>
      <L t="Your name"><input autoComplete="name" value={d.name} onChange={set("name")} placeholder="Name" className="field" /></L>
      <L t="Mobile number"><input type="tel" inputMode="tel" autoComplete="tel" value={d.phone} onChange={set("phone")} placeholder="10 digits" className="field" /></L>
      <div className="sm:col-span-2">
        {err && <p role="alert" className="mb-3 text-[13px] font-semibold text-accent">{err}</p>}
        <button type="submit" disabled={state === "sending"} className="ink-btn w-full">
          {state === "sending" ? "Sending…" : <>Get a quote <ArrowRight size={18} /></>}
        </button>
        <p className="mt-2.5 text-center text-[12px] text-muted">We&apos;ll call you back with an offer.</p>
      </div>
    </form>
  );
}
