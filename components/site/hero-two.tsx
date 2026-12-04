"use client";

import { AnimatePresence, motion } from "motion/react";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { ArrowLeft, ArrowRight, ArrowUpRight, ChevronDown, SearchIcon } from "@/components/shared/icons";
import { brandStats, lakh } from "@/lib/brands";
import { BODIES, type Body, type Car, heroPhoto, heroSrcSet } from "@/lib/cars";
import { formatMonthly } from "@/lib/finance";
import { buyHref } from "@/lib/links";
import { BUDGET_BANDS } from "@/lib/presets";
import type { Filters } from "@/lib/query";
import { SiteSearch } from "./search";
import { CarChips } from "./ui";

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="relative block">
      <span className="mb-1.5 block text-[13px] font-semibold">{label}</span>
      {children}
      <ChevronDown size={16} className="pointer-events-none absolute bottom-[18px] right-3.5 text-muted" />
    </label>
  );
}

/** Home 2's search: plain-words search with live suggestions, or four dropdowns and a Search button. */
export function SearchPanel() {
  const [band, setBand] = useState(-1);
  const [body, setBody] = useState<Body | "">("");
  const [brand, setBrand] = useState("");
  const [trans, setTrans] = useState<"" | "Automatic" | "Manual">("");
  const makes = useMemo(() => brandStats().map((m) => m.brand).sort(), []);
  const f: Filters = {
    ...(band >= 0 ? { min: BUDGET_BANDS[band].min, max: BUDGET_BANDS[band].max } : {}),
    ...(body ? { bodies: [body] } : {}),
    ...(brand ? { brands: [brand] } : {}),
    ...(trans ? { trans } : {}),
  };
  const sel = "field appearance-none pr-10";

  return (
    <div className="lite surface border-t-4 !border-t-accent p-5 md:p-6">
      <SiteSearch size="lg" />
      <div className="my-5 flex items-center gap-3 text-[12px] font-semibold text-muted"><span className="hair flex-1" />or filter<span className="hair flex-1" /></div>
      <div className="grid grid-cols-2 gap-3">
        <Field label="Budget">
          <select value={band} onChange={(e) => setBand(+e.target.value)} className={sel}>
            <option value={-1}>Any budget</option>
            {BUDGET_BANDS.map((b, i) => <option key={b.label} value={i}>{b.label}</option>)}
          </select>
        </Field>
        <Field label="Body type">
          <select value={body} onChange={(e) => setBody(e.target.value as Body | "")} className={sel}>
            <option value="">Any type</option>
            {BODIES.map((b) => <option key={b}>{b}</option>)}
          </select>
        </Field>
        <Field label="Brand">
          <select value={brand} onChange={(e) => setBrand(e.target.value)} className={sel}>
            <option value="">Any brand</option>
            {makes.map((m) => <option key={m}>{m}</option>)}
          </select>
        </Field>
        <Field label="Gearbox">
          <select value={trans} onChange={(e) => setTrans(e.target.value as typeof trans)} className={sel}>
            <option value="">Any</option>
            <option>Automatic</option>
            <option>Manual</option>
          </select>
        </Field>
      </div>
      <Link href={buyHref(f)} className="ink-btn mt-5 w-full"><SearchIcon size={18} /> Search</Link>
    </div>
  );
}

/** The car on the right: one of the cars with big photos, changing every few seconds. */
export function FeaturedCar({ list }: { list: Car[] }) {
  const [i, setI] = useState(0);
  const [hold, setHold] = useState(false);
  useEffect(() => {
    if (hold) return;
    const t = setTimeout(() => setI((v) => (v + 1) % list.length), 6000);
    return () => clearTimeout(t);
  }, [i, hold, list.length]);
  const car = list[i];
  const go = (d: number) => setI((v) => (v + d + list.length) % list.length);
  const arrow = "grid h-9 w-9 place-items-center rounded-full border border-line transition hover:border-fg hover:bg-fg hover:text-bg";

  return (
    <div className="relative h-full min-h-[460px] overflow-hidden rounded-[24px] bg-soft md:min-h-[560px]" onMouseEnter={() => setHold(true)} onMouseLeave={() => setHold(false)}>
      <AnimatePresence initial={false}>
        <motion.div key={car.slug} className="absolute inset-0" initial={{ opacity: 0, scale: 1.04 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.9, ease: [0.2, 0.7, 0.2, 1] }}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={heroPhoto(car)} srcSet={heroSrcSet(car)} sizes="(min-width: 1024px) 58vw, 100vw" alt={`${car.year} ${car.name}`} className="h-full w-full object-cover" fetchPriority={i === 0 ? "high" : undefined} />
        </motion.div>
      </AnimatePresence>
      <div className="absolute inset-0 bg-gradient-to-t from-black/45 via-transparent to-black/10" />
      <span className="absolute left-4 top-4 rounded-full bg-accent px-3 py-1.5 text-[12px] font-bold text-accent-fg shadow md:left-6 md:top-6">Featured</span>
      <div className="absolute right-4 top-5 flex gap-1.5 md:right-6 md:top-7">
        {list.map((c, j) => (
          <button key={c.slug} onClick={() => setI(j)} aria-label={`Show ${c.name}`} className={`h-2 rounded-full transition-all ${j === i ? "w-6 bg-accent" : "w-2 bg-white/70 hover:bg-white"}`} />
        ))}
      </div>
      <AnimatePresence mode="wait">
        <motion.div key={car.slug} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 8 }} transition={{ duration: 0.4 }}
          className="lite absolute inset-x-3 bottom-3 rounded-[18px] bg-white p-4 shadow-[0_20px_50px_-20px_rgba(0,0,0,.6)] md:inset-x-auto md:bottom-6 md:left-6 md:w-[400px] md:p-5">
          <div className="flex items-start gap-3">
            <div className="min-w-0 flex-1">
              <p className="line-clamp-2 text-[17px] font-bold leading-snug">{car.year} {car.name}</p>
              <p className="truncate text-[13px] text-muted">{car.variant}</p>
            </div>
            <div className="flex shrink-0 gap-1.5">
              <button onClick={() => go(-1)} aria-label="Previous car" className={arrow}><ArrowLeft size={16} /></button>
              <button onClick={() => go(1)} aria-label="Next car" className={arrow}><ArrowRight size={16} /></button>
            </div>
          </div>
          <CarChips car={car} className="mt-3" />
          <div className="mt-4 flex items-end justify-between gap-3 border-t border-line pt-4">
            <div>
              <p className="text-[24px] font-extrabold leading-none tracking-[-0.02em] tnum">{lakh(car.price)}</p>
              <p className="mt-1.5 text-[12px] text-muted tnum">EMI {formatMonthly(car.price)}/mo</p>
            </div>
            <Link href={`/buy/${car.slug}/`} className="ink-btn h-11 px-5 text-[14px]">View <ArrowUpRight size={16} /></Link>
          </div>
        </motion.div>
      </AnimatePresence>
    </div>
  );
}

export function HeroCtas() {
  return (
    <div className="mt-4 grid grid-cols-2 gap-3">
      <Link href="/buy/" className="ink-btn">Explore <ArrowRight size={17} /></Link>
      <Link href="#sell" className="ghost-btn">Sell</Link>
    </div>
  );
}
