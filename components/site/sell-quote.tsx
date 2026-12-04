"use client";

import { useState } from "react";
import { WhatsAppIcon } from "@/components/shared/icons";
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

/** Get a quote: a few boxed fields, then WhatsApp opens with them filled in. `row` lays the fields out in one line. */
export function SellQuote({ row, className = "" }: { row?: boolean; className?: string }) {
  const [d, setD] = useState({ make: "", model: "", year: "", km: "", name: "" });
  const set = (k: keyof typeof d) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => setD({ ...d, [k]: e.target.value });
  const ready = d.make.trim() && d.model.trim();
  return (
    <form onSubmit={(e) => { e.preventDefault(); if (ready) window.open(waSell(d), "_blank", "noopener"); }}
      className={`grid gap-4 ${row ? "sm:grid-cols-2 lg:grid-cols-[1fr_1fr_0.8fr_0.9fr_auto] lg:items-end" : "sm:grid-cols-2"} ${className}`}>
      <L t="Make"><input required value={d.make} onChange={set("make")} placeholder="e.g. Honda" className="field" /></L>
      <L t="Model"><input required value={d.model} onChange={set("model")} placeholder="e.g. City" className="field" /></L>
      <L t="Year">
        <select value={d.year} onChange={set("year")} className="field appearance-none"><option value="">Select</option>{YEARS.map((y) => <option key={y}>{y}</option>)}</select>
      </L>
      <L t="Kilometres"><input inputMode="numeric" value={d.km} onChange={set("km")} placeholder="e.g. 45,000" className="field" /></L>
      {!row && <L t="Your name (optional)" wide><input value={d.name} onChange={set("name")} placeholder="Name" className="field" /></L>}
      <div className={row ? "sm:col-span-2 lg:col-span-1" : "sm:col-span-2"}>
        <button type="submit" className="ink-btn w-full">
          <WhatsAppIcon size={18} /> Get a quote
        </button>
        {!row && <p className="mt-2.5 text-center text-[12px] text-muted">Opens WhatsApp with these details filled in.</p>}
      </div>
    </form>
  );
}
