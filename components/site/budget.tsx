"use client";

import { useMemo } from "react";
import { cars } from "@/lib/cars";
import { BUDGET_STEPS, stepLabel } from "@/lib/presets";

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
