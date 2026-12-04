"use client";

import { AnimatePresence, animate, motion, useMotionValue, useTransform } from "motion/react";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { cars, formatPrice } from "@/lib/cars";
import { BUDGET_STEPS, stepLabel } from "@/lib/presets";
import { filterCars, toSearch } from "@/lib/query";
import { CarImage } from "@/components/shared/car-bits";

const LAST = BUDGET_STEPS.length - 1;
const toRupees = (i: number) => BUDGET_STEPS[i] * 1e5;
export const budgetFilters = (lo: number, hi: number) => ({
  min: lo > 0 ? toRupees(lo) : undefined,
  max: hi < LAST ? toRupees(hi) : undefined,
});
export const indexFor = (rupees: number | undefined, fallback: number) => {
  if (!rupees) return fallback;
  const l = rupees / 1e5;
  const i = BUDGET_STEPS.findIndex((s) => s >= l);
  return i < 0 ? LAST : i;
};

/** Two-thumb slider over a non-linear scale (most cars are under ₹20 L, a few reach ₹1 Cr). */
export function BudgetSlider({ lo, hi, onChange, compact }: { lo: number; hi: number; onChange: (lo: number, hi: number) => void; compact?: boolean }) {
  const pct = (i: number) => (i / LAST) * 100;
  // Histogram of the inventory along the slider, so you can see where the cars are.
  const bins = useMemo(() => {
    const b = Array(LAST).fill(0);
    for (const c of cars) {
      const l = c.price / 1e5;
      let i = BUDGET_STEPS.findIndex((s) => s >= l) - 1;
      i = Math.max(0, Math.min(LAST - 1, i));
      b[i]++;
    }
    return b;
  }, []);
  const peak = Math.max(...bins);

  return (
    <div>
      {!compact && (
        <div className="flex h-16 items-end gap-[3px]" aria-hidden>
          {bins.map((n, i) => (
            <div key={i} className={`flex-1 rounded-t-sm transition-colors ${i >= lo && i < hi ? "bg-accent" : "bg-line"}`} style={{ height: `${Math.max(4, (n / peak) * 100)}%` }} />
          ))}
        </div>
      )}
      <div className="dual-range mt-1">
        <div className="absolute inset-x-0 top-1/2 h-[3px] -translate-y-1/2 rounded bg-line" />
        <div className="absolute top-1/2 h-[3px] -translate-y-1/2 rounded bg-accent" style={{ left: `${pct(lo)}%`, right: `${100 - pct(hi)}%` }} />
        <input type="range" min={0} max={LAST} step={1} value={lo} aria-label="Minimum budget" aria-valuetext={stepLabel(BUDGET_STEPS[lo])}
          onChange={(e) => onChange(Math.min(+e.target.value, hi - 1), hi)} />
        <input type="range" min={0} max={LAST} step={1} value={hi} aria-label="Maximum budget" aria-valuetext={stepLabel(BUDGET_STEPS[hi], hi === LAST)}
          onChange={(e) => onChange(lo, Math.max(+e.target.value, lo + 1))} />
      </div>
      <div className="mt-3 flex justify-between text-sm tnum">
        <span>{lo === 0 ? "From ₹3 L" : stepLabel(BUDGET_STEPS[lo])}</span>
        <span>{hi === LAST ? "No limit" : `Up to ${stepLabel(BUDGET_STEPS[hi])}`}</span>
      </div>
    </div>
  );
}

export function CountUp({ value, className = "" }: { value: number; className?: string }) {
  const mv = useMotionValue(value);
  const rounded = useTransform(mv, (v) => Math.round(v).toString());
  useEffect(() => {
    const c = animate(mv, value, { duration: 0.5, ease: "easeOut" });
    return c.stop;
  }, [mv, value]);
  return <motion.span className={`tnum ${className}`}>{rounded}</motion.span>;
}

/** Home section: budget first, with a live count and the matching cars sliding in below. */
export function BudgetSection() {
  const [lo, setLo] = useState(0);
  const [hi, setHi] = useState(12); // ₹20 L: where most buyers start
  const f = budgetFilters(lo, hi);
  const results = useMemo(() => filterCars({ ...f, sort: "price-desc" }), [f.min, f.max]); // eslint-disable-line react-hooks/exhaustive-deps
  const preview = results.slice(0, 6);

  return (
    <section className="mx-auto max-w-[1400px] px-5 md:px-10">
      <div className="grid gap-10 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <h2 className="font-display text-[11vw] leading-[0.9] sm:text-5xl md:text-7xl">What&apos;s your budget?</h2>
          <p className="mt-6 max-w-sm text-muted">Drag either end. The bars show where the cars sit, and the matches change as you go.</p>
        </div>
        <div className="lg:col-span-7 lg:pt-6">
          <BudgetSlider lo={lo} hi={hi} onChange={(a, b) => { setLo(a); setHi(b); }} />
          <div className="mt-10 flex flex-wrap items-center justify-between gap-6 border-t border-line pt-8">
            <p className="font-display text-2xl leading-none md:text-3xl tnum">
              {lo === 0 ? "₹3 L" : stepLabel(BUDGET_STEPS[lo])} <span className="text-accent">–</span> {hi === LAST ? "and up" : stepLabel(BUDGET_STEPS[hi])}
            </p>
            <Link href={`/night/cars/${toSearch(f)}`} className="rounded-ui bg-accent px-6 py-4 text-sm font-bold uppercase tracking-[0.14em] text-accent-fg transition hover:brightness-110">
              {results.length ? "View cars →" : "Ask on WhatsApp →"}
            </Link>
          </div>
        </div>
      </div>

      <motion.div layout className="mt-12 grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-6">
        <AnimatePresence mode="popLayout" initial={false}>
          {preview.map((c) => (
            <motion.a key={c.slug} href={`/night/cars/${c.slug}/`} layout initial={{ opacity: 0, scale: 0.92 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.92 }}
              className="group block">
              <div className="overflow-hidden rounded-ui">
                <CarImage car={c} className="aspect-[4/3] w-full transition duration-500 group-hover:scale-105" sizes="(min-width: 1024px) 16vw, 50vw" />
              </div>
              <p className="mt-2 truncate text-xs text-muted">{c.year} {c.name}</p>
              <p className="text-sm font-bold text-accent tnum">{formatPrice(c.price)}</p>
            </motion.a>
          ))}
        </AnimatePresence>
      </motion.div>
    </section>
  );
}
