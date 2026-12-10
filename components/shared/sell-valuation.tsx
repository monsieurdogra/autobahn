"use client";

import { useEffect, useRef, useState } from "react";
import { addSellLead } from "@/lib/admin-data";
import { HONEYPOT, phoneOk, sendLead, sendLeadPhoto } from "@/lib/leads";
import { wa } from "@/lib/site";
import { ArrowRight, WhatsAppIcon, XIcon } from "./icons";
import { track } from "@/lib/analytics";

/*
 * Sell your car: the same fields as the live site's form (autobahncars.in/sell-your-car), in the same order.
 * The photos and the request go to the dashboard's Sell leads (functions/api/leads). With no backend (local
 * builds) it lands in the demo dashboard in this browser, and the visitor is offered WhatsApp with every detail.
 */
const FUELS = ["Petrol", "Diesel", "Hybrid", "Electric", "CNG"];
const GEARBOXES = ["Automatic", "Manual", "AMT", "CVT", "DCT"];
const OWNERS = ["1st", "2nd", "3rd", "4th+"];
const CONDITIONS = ["Excellent", "Good", "Average", "Needs Attention"];
const MAX_PHOTOS = 10;
const MAX_MB = 15;

const EMPTY = {
  name: "", phone: "", email: "", city: "",
  brand: "", model: "", variant: "", year: "", regYear: "", regNo: "", km: "",
  fuel: "Petrol", transmission: "Automatic", owner: "1st", colour: "", price: "", condition: "Good",
};
type Data = typeof EMPTY;

function F({ label, required, children, wide }: { label: string; required?: boolean; children: React.ReactNode; wide?: boolean }) {
  return (
    <label className={`block ${wide ? "sm:col-span-2" : ""}`}>
      <span className="mb-1.5 block text-[13px] font-semibold">{label}{required && <span className="text-accent"> *</span>}</span>
      {children}
    </label>
  );
}

function Group({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <fieldset>
      <legend className="mb-4 text-[17px] font-bold">{title}</legend>
      <div className="grid gap-4 sm:grid-cols-2">{children}</div>
    </fieldset>
  );
}

const message = (d: Data, photos: number) => {
  const opt = (label: string, v: string) => (v.trim() ? [`${label}: ${v.trim()}`] : []);
  return [
    "Hi, I'd like a valuation for my car.", "",
    `Name: ${d.name}`, `Phone: ${d.phone}`, `Email: ${d.email}`, ...opt("City", d.city), "",
    `Car: ${[d.year, d.brand, d.model, d.variant].filter(Boolean).join(" ")}`,
    ...opt("Registration year", d.regYear), ...opt("Registration number", d.regNo.toUpperCase()),
    `Kilometres: ${Number(d.km).toLocaleString("en-IN")}`, `Fuel: ${d.fuel}`, `Transmission: ${d.transmission}`, `Ownership: ${d.owner}`,
    ...opt("Colour", d.colour), ...(d.price ? [`Expected price: ₹${Number(d.price).toLocaleString("en-IN")}`] : []),
    `Condition: ${d.condition}`, "",
    photos ? `I'll send ${photos} photo${photos > 1 ? "s" : ""} here.` : "I can send photos here.",
  ].join("\n");
};

export function SellValuation({ className = "" }: { className?: string }) {
  const [d, setD] = useState<Data>(EMPTY);
  const [photos, setPhotos] = useState<{ url: string; name: string; file: File }[]>([]);
  const [bot, setBot] = useState("");
  const [busy, setBusy] = useState("");
  const [err, setErr] = useState("");
  const [viaWhatsApp, setViaWhatsApp] = useState(false);
  const [note, setNote] = useState("");
  const [over, setOver] = useState(false);
  const [sent, setSent] = useState(false);
  const fileInput = useRef<HTMLInputElement>(null);
  const set = (k: keyof Data) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => setD({ ...d, [k]: e.target.value });

  // free the previews when the form goes away (removing one photo frees its own preview)
  const live = useRef(photos);
  live.current = photos;
  useEffect(() => () => live.current.forEach((p) => URL.revokeObjectURL(p.url)), []);

  function add(files: FileList | null) {
    if (!files) return;
    const ok = [...files].filter((f) => /^image\/(jpeg|png|webp)$/.test(f.type) && f.size <= MAX_MB * 1024 * 1024);
    const room = MAX_PHOTOS - photos.length;
    setNote(ok.length < files.length ? `Only JPG, PNG or WEBP up to ${MAX_MB}MB each.` : ok.length > room ? `Up to ${MAX_PHOTOS} photos.` : "");
    setPhotos([...photos, ...ok.slice(0, room).map((f) => ({ url: URL.createObjectURL(f), name: f.name, file: f }))]);
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!phoneOk(d.phone)) return setErr("Add a 10-digit mobile number so we can call you.");
    setErr("");
    const car = [d.year, d.brand, d.model, d.variant].map((x) => x.trim()).filter(Boolean).join(" ");
    const lead = {
      name: d.name.trim(), phone: d.phone.trim(), email: d.email.trim(), city: d.city.trim(), car, regYear: d.regYear, regNo: d.regNo, colour: d.colour,
      km: Number(d.km) || 0, fuel: d.fuel, transmission: d.transmission, owner: d.owner, condition: d.condition, expected: Number(d.price) || 0,
    };
    const keys: string[] = [];
    for (const [i, p] of photos.entries()) {
      setBusy(`Uploading photo ${i + 1} of ${photos.length}…`);
      const k = await sendLeadPhoto(p.file);
      if (k) keys.push(k);
    }
    setBusy("Sending…");
    const r = await sendLead("sell", { ...lead, photos: keys }, bot);
    setBusy("");
    if (!r.ok && !r.offline) return setErr(r.error);
    if (!r.ok) { addSellLead(lead); setViaWhatsApp(true); } // no backend: demo dashboard + WhatsApp
    track("sell_request", { brand: d.brand.trim(), condition: d.condition, photos: photos.length });
    setSent(true);
  }

  if (sent) {
    return (
      <div className={`text-center ${className}`}>
        <p className="text-[22px] font-bold">Thanks, {d.name.split(" ")[0] || "we have it"}.</p>
        <p className="mx-auto mt-3 max-w-sm text-[15px] leading-relaxed text-muted">
          {viaWhatsApp
            ? "We'll get in touch with a transparent, no-pressure offer. To speed it up, send the photos on WhatsApp."
            : "We have your details and photos. We'll get in touch with a transparent, no-pressure offer."}
        </p>
        <a href={wa(message(d, viaWhatsApp ? photos.length : 0))} target="_blank" rel="noopener" className="mt-6 inline-flex h-12 items-center gap-2 rounded-full bg-wa px-6 text-[15px] font-bold text-white">
          <WhatsAppIcon size={18} /> {viaWhatsApp ? "Send on WhatsApp" : "Message us on WhatsApp"}
        </a>
        <button onClick={() => { setSent(false); setD(EMPTY); setPhotos([]); setViaWhatsApp(false); }} className="mt-4 block w-full text-[13px] font-semibold text-muted hover:text-fg">Value another car</button>
      </div>
    );
  }

  return (
    <form onSubmit={submit} className={`relative grid gap-9 ${className}`}>
      <input {...HONEYPOT} value={bot} onChange={(e) => setBot(e.target.value)} />
      <Group title="About you">
        <F label="Full Name" required><input required autoComplete="name" value={d.name} onChange={set("name")} className="field" /></F>
        <F label="Phone" required><input required type="tel" inputMode="tel" autoComplete="tel" value={d.phone} onChange={set("phone")} className="field" /></F>
        <F label="Email" required><input required type="email" autoComplete="email" value={d.email} onChange={set("email")} className="field" /></F>
        <F label="City / Location"><input autoComplete="address-level2" value={d.city} onChange={set("city")} className="field" /></F>
      </Group>

      <Group title="About your car">
        <F label="Brand" required><input required value={d.brand} onChange={set("brand")} className="field" /></F>
        <F label="Model" required><input required value={d.model} onChange={set("model")} className="field" /></F>
        <F label="Variant"><input value={d.variant} onChange={set("variant")} className="field" /></F>
        <F label="Manufacturing Year" required><input required type="number" inputMode="numeric" min={1980} max={2100} value={d.year} onChange={set("year")} className="field" /></F>
        <F label="Registration Year"><input type="number" inputMode="numeric" min={1980} max={2100} value={d.regYear} onChange={set("regYear")} className="field" /></F>
        <F label="Registration Number"><input value={d.regNo} onChange={set("regNo")} className="field uppercase" /></F>
        <F label="Kilometres" required><input required type="number" inputMode="numeric" min={0} value={d.km} onChange={set("km")} className="field" /></F>
        <F label="Fuel"><select value={d.fuel} onChange={set("fuel")} className="field">{FUELS.map((x) => <option key={x}>{x}</option>)}</select></F>
        <F label="Transmission"><select value={d.transmission} onChange={set("transmission")} className="field">{GEARBOXES.map((x) => <option key={x}>{x}</option>)}</select></F>
        <F label="Ownership"><select value={d.owner} onChange={set("owner")} className="field">{OWNERS.map((x) => <option key={x}>{x}</option>)}</select></F>
        <F label="Colour"><input value={d.colour} onChange={set("colour")} className="field" /></F>
        <F label="Expected Price (₹)"><input type="number" inputMode="numeric" min={0} value={d.price} onChange={set("price")} className="field" /></F>
      </Group>

      <fieldset>
        <legend className="mb-4 text-[17px] font-bold">Vehicle condition</legend>
        <span className="mb-1.5 block text-[13px] font-semibold">Condition</span>
        <div className="grid grid-cols-2 gap-2 md:grid-cols-4" role="radiogroup" aria-label="Condition">
          {CONDITIONS.map((c) => (
            <button key={c} type="button" role="radio" aria-checked={d.condition === c} onClick={() => setD({ ...d, condition: c })}
              className={`h-12 rounded-[12px] border text-[14px] font-semibold transition ${d.condition === c ? "border-accent bg-accent text-accent-fg" : "border-line bg-card hover:border-fg/40"}`}>
              {c}
            </button>
          ))}
        </div>
      </fieldset>

      <div>
        <span className="mb-1.5 block text-[13px] font-semibold">Photos ({photos.length}/{MAX_PHOTOS})</span>
        <button type="button" onClick={() => fileInput.current?.click()}
          onDragOver={(e) => { e.preventDefault(); setOver(true); }} onDragLeave={() => setOver(false)}
          onDrop={(e) => { e.preventDefault(); setOver(false); add(e.dataTransfer.files); }}
          disabled={photos.length >= MAX_PHOTOS}
          className={`grid w-full place-items-center rounded-[14px] border-2 border-dashed px-4 py-8 text-center transition disabled:opacity-50 ${over ? "border-accent bg-soft" : "border-line hover:border-accent"}`}>
          <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-accent" aria-hidden>
            <path d="M12 13v8" /><path d="M4 14.9A7 7 0 1 1 15.7 8h1.8a4.5 4.5 0 0 1 2.5 8.2" /><path d="m8 17 4-4 4 4" />
          </svg>
          <span className="mt-2 text-[14px] font-semibold">Click or drag images here</span>
          <span className="mt-0.5 text-[12px] text-muted">JPG, PNG, WEBP · up to {MAX_MB}MB each · max {MAX_PHOTOS} photos</span>
        </button>
        <input ref={fileInput} type="file" accept="image/jpeg,image/png,image/webp" multiple hidden onChange={(e) => { add(e.target.files); e.target.value = ""; }} />
        {note && <p className="mt-2 text-[12px] text-accent">{note}</p>}
        {!!photos.length && (
          <div className="mt-3 grid grid-cols-4 gap-2 sm:grid-cols-5">
            {photos.map((p, i) => (
              <div key={p.url} className="relative aspect-square overflow-hidden rounded-[10px] border border-line">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={p.url} alt={p.name} className="h-full w-full object-cover" />
                <button type="button" aria-label={`Remove ${p.name}`} onClick={() => { URL.revokeObjectURL(p.url); setPhotos(photos.filter((_, j) => j !== i)); }}
                  className="absolute right-1 top-1 grid h-6 w-6 place-items-center rounded-full bg-black/70 text-white"><XIcon size={12} /></button>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="grid gap-3">
        {err && <p role="alert" className="text-[14px] font-semibold text-accent">{err}</p>}
        <button type="submit" disabled={!!busy} className="ink-btn h-14 w-full md:w-auto md:justify-self-start md:px-10">
          {busy || <>Request Valuation <ArrowRight size={18} /></>}
        </button>
      </div>
    </form>
  );
}
