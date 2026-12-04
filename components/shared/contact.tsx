"use client";

import { useState } from "react";
import type { Car } from "@/lib/cars";
import type { Filters } from "@/lib/query";
import { SITE, tel, waCar, waLooking, waSell, waTestDrive, waVisit } from "@/lib/site";
import { ClockIcon, PhoneIcon, PinIcon, WhatsAppIcon } from "./icons";

const btn = "inline-flex items-center justify-center gap-2 rounded-ui px-5 py-3 text-sm font-medium transition active:scale-[0.98]";

export function WhatsAppCarButton({ car, path, className = "", label = "Ask on WhatsApp" }: { car: Car; path: string; className?: string; label?: string }) {
  return (
    <a href={waCar(car, path)} target="_blank" rel="noopener" className={`${btn} bg-wa text-white hover:brightness-110 ${className}`}>
      <WhatsAppIcon /> {label}
    </a>
  );
}

/** Primary actions on a car page: WhatsApp (prefilled), test drive, call. */
export function CarActions({ car, path, className = "" }: { car: Car; path: string; className?: string }) {
  return (
    <div className={`grid gap-2 ${className}`}>
      <WhatsAppCarButton car={car} path={path} label="Check availability" />
      <div className="grid grid-cols-2 gap-2">
        <a href={waTestDrive(car, path)} target="_blank" rel="noopener" className={`${btn} border border-line hover:border-fg`}>Book a test drive</a>
        <a href={tel} className={`${btn} border border-line hover:border-fg`}><PhoneIcon size={16} /> Call</a>
      </div>
    </div>
  );
}

/** Mobile-only bar that stays on screen on car pages. */
export function StickyCarBar({ car, path, price }: { car: Car; path: string; price: string }) {
  return (
    <div className="fixed inset-x-0 bottom-0 z-40 border-t border-line bg-bg/95 px-4 pb-[max(env(safe-area-inset-bottom),12px)] pt-3 backdrop-blur md:hidden">
      <div className="flex items-center gap-3">
        <div className="min-w-0 flex-1">
          <p className="truncate text-xs text-muted">{car.year} {car.name}</p>
          <p className="font-display text-lg tnum leading-tight">{price}</p>
        </div>
        <a href={tel} aria-label="Call the showroom" className="grid h-12 w-12 place-items-center rounded-ui border border-line"><PhoneIcon /></a>
        <a href={waCar(car, path)} target="_blank" rel="noopener" className={`${btn} h-12 shrink-0 bg-wa !px-4 text-white`}><WhatsAppIcon /> Check availability</a>
      </div>
    </div>
  );
}

/** No-results state: turns a dead end into a WhatsApp lead with the buyer's filters prefilled. */
export function EmptyState({ filters, onReset, className = "" }: { filters: Filters; onReset?: () => void; className?: string }) {
  return (
    <div className={`mx-auto max-w-md py-16 text-center ${className}`}>
      <p className="font-display text-2xl">Nothing in the showroom matches that right now.</p>
      <p className="mt-3 text-muted">New cars arrive every week. Tell us what you&apos;re after and we&apos;ll message you when one comes in.</p>
      <div className="mt-6 flex flex-wrap justify-center gap-3">
        <a href={waLooking(filters)} target="_blank" rel="noopener" className={`${btn} bg-wa text-white`}><WhatsAppIcon /> Tell us what you want</a>
        {onReset && <button onClick={onReset} className={`${btn} border border-line`}>Clear filters</button>}
      </div>
    </div>
  );
}

/** Sell-your-car: four fields, then WhatsApp opens with them filled in. No backend. */
export function SellForm({ className = "", field = "", button = "" }: { className?: string; field?: string; button?: string }) {
  const [d, setD] = useState({ make: "", model: "", year: "", km: "", name: "" });
  const set = (k: keyof typeof d) => (e: React.ChangeEvent<HTMLInputElement>) => setD({ ...d, [k]: e.target.value });
  const input = `w-full rounded-ui border border-line bg-transparent px-4 py-3 outline-none focus:border-fg ${field}`;
  const ready = d.make && d.model;
  return (
    <form className={`grid gap-3 sm:grid-cols-2 ${className}`}
      onSubmit={(e) => { e.preventDefault(); if (ready) window.open(waSell(d), "_blank", "noopener"); }}>
      <label className="grid gap-1 text-sm"><span className="text-muted">Make</span><input required value={d.make} onChange={set("make")} placeholder="e.g. Honda" className={input} /></label>
      <label className="grid gap-1 text-sm"><span className="text-muted">Model</span><input required value={d.model} onChange={set("model")} placeholder="e.g. City" className={input} /></label>
      <label className="grid gap-1 text-sm"><span className="text-muted">Year</span><input inputMode="numeric" value={d.year} onChange={set("year")} placeholder="e.g. 2019" className={input} /></label>
      <label className="grid gap-1 text-sm"><span className="text-muted">Kilometres</span><input inputMode="numeric" value={d.km} onChange={set("km")} placeholder="e.g. 45,000" className={input} /></label>
      <label className="grid gap-1 text-sm sm:col-span-2"><span className="text-muted">Your name (optional)</span><input value={d.name} onChange={set("name")} className={input} /></label>
      <button type="submit" disabled={!ready} className={`${btn} mt-2 bg-wa text-white disabled:opacity-50 sm:col-span-2 ${button}`}>
        <WhatsAppIcon /> Get a free quote on WhatsApp
      </button>
      <p className="text-xs text-muted sm:col-span-2">Opens WhatsApp with these details filled in. Send a few photos and we&apos;ll reply with an offer, usually the same day.</p>
    </form>
  );
}

export function VisitDetails({ className = "", map = true, mapClass = "" }: { className?: string; map?: boolean; mapClass?: string }) {
  return (
    <div className={`grid gap-8 md:grid-cols-2 ${className}`}>
      <div className="grid content-start gap-6 text-sm">
        <div className="flex gap-3"><PinIcon className="mt-0.5 shrink-0 text-muted" /><div><p className="font-medium">Autobahn Cars showroom</p><p className="mt-1 text-muted leading-relaxed">{SITE.address}</p></div></div>
        <div className="flex gap-3"><ClockIcon className="mt-0.5 shrink-0 text-muted" /><p>{SITE.hours}</p></div>
        <div className="flex gap-3"><PhoneIcon className="mt-0.5 shrink-0 text-muted" /><a href={tel} className="underline-offset-4 hover:underline">{SITE.phone}</a></div>
        <div className="flex flex-wrap gap-3 pt-2">
          <a href={SITE.maps} target="_blank" rel="noopener" className={`${btn} border border-line hover:border-fg`}><PinIcon size={16} /> Directions</a>
          <a href={waVisit()} target="_blank" rel="noopener" className={`${btn} bg-wa text-white`}><WhatsAppIcon /> Plan a visit</a>
        </div>
      </div>
      {map && (
        <iframe title="Map to the Autobahn Cars showroom" src={SITE.mapEmbed} loading="lazy" referrerPolicy="no-referrer-when-downgrade"
          className={`h-72 w-full rounded-ui border border-line grayscale-[0.4] md:h-full md:min-h-72 ${mapClass}`} />
      )}
    </div>
  );
}
