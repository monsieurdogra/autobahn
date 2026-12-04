"use client";

import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";
import { EmptyState } from "@/components/shared/contact";
import { SlidersIcon, XIcon } from "@/components/shared/icons";
import { BODIES, FUELS } from "@/lib/cars";
import { useFilters, useRememberList } from "@/lib/hooks";
import { PRESETS } from "@/lib/presets";
import { type Filters, SORTS, type Sort, countActive, describe } from "@/lib/query";
import { BudgetSlider, CountUp, budgetFilters, indexFor } from "./budget";
import { ShowMore, usePaged } from "@/components/shared/more";
import { BCard } from "./card";

const LAST_STEP = 22;
const same = (a: Filters, b: Filters) => JSON.stringify(a) === JSON.stringify(b);
const toggle = <T,>(list: T[] | undefined, v: T) => (list?.includes(v) ? list.filter((x) => x !== v) : [...(list ?? []), v]);

export function BBrowse() {
  const { filters, results, setFilters } = useFilters();
  const [open, setOpen] = useState(false);
  useRememberList("night");
  const { visible, more, showMore } = usePaged(results);
  const lo = indexFor(filters.min, 0);
  const hi = filters.max ? indexFor(filters.max, LAST_STEP) : LAST_STEP;
  const set = (patch: Partial<Filters>) => setFilters({ ...filters, ...patch });
  const pill = (on: boolean) =>
    `whitespace-nowrap rounded-full border px-4 py-2 text-sm transition ${on ? "border-accent bg-accent text-accent-fg" : "border-line hover:border-fg"}`;
  const chips = describe(filters);
  const oneBrand = filters.brands?.length === 1 && countActive(filters) === 1 ? filters.brands[0] : null;

  return (
    <>
      <div className="sticky top-16 z-30 border-b border-line bg-bg/95 backdrop-blur">
        <div className="mx-auto max-w-[1400px] px-5 py-4 md:px-10">
          <div className="flex items-center gap-4">
            <div className="no-scrollbar -mx-1 flex flex-1 gap-2 overflow-x-auto px-1">
              {PRESETS.map((p) => {
                const on = Object.entries(p.filters).every(([k, v]) => JSON.stringify((filters as Record<string, unknown>)[k]) === JSON.stringify(v));
                return (
                  <button key={p.id} onClick={() => setFilters(on ? { sort: filters.sort } : { ...p.filters, sort: filters.sort })} className={pill(on)}>
                    {p.label}
                  </button>
                );
              })}
            </div>
            <button onClick={() => setOpen(!open)} aria-expanded={open}
              className={`inline-flex shrink-0 items-center gap-2 rounded-full border px-4 py-2 text-sm ${open ? "border-fg" : "border-line"}`}>
              <SlidersIcon size={16} /> <span className="hidden sm:inline">Filters</span>{countActive(filters) ? <span className="text-accent tnum">{countActive(filters)}</span> : null}
            </button>
          </div>

          <AnimatePresence initial={false}>
            {open && (
              <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="overflow-hidden">
                <div className="grid max-h-[70vh] gap-8 overflow-y-auto pb-2 pt-6 md:grid-cols-2 lg:grid-cols-4">
                  <div className="md:col-span-2">
                    <p className="mb-3 text-xs uppercase tracking-[0.2em] text-muted">Budget</p>
                    <BudgetSlider compact lo={lo} hi={hi} onChange={(a, b) => set(budgetFilters(a, b))} />
                  </div>
                  <div>
                    <p className="mb-3 text-xs uppercase tracking-[0.2em] text-muted">Body</p>
                    <div className="flex flex-wrap gap-2">
                      {BODIES.map((b) => <button key={b} onClick={() => set({ bodies: toggle(filters.bodies, b) })} className={pill(!!filters.bodies?.includes(b))}>{b}</button>)}
                    </div>
                  </div>
                  <div>
                    <p className="mb-3 text-xs uppercase tracking-[0.2em] text-muted">Fuel & gearbox</p>
                    <div className="flex flex-wrap gap-2">
                      {FUELS.map((f) => <button key={f} onClick={() => set({ fuels: toggle(filters.fuels, f) })} className={pill(!!filters.fuels?.includes(f))}>{f}</button>)}
                      {(["Automatic", "Manual"] as const).map((t) => <button key={t} onClick={() => set({ trans: filters.trans === t ? undefined : t })} className={pill(filters.trans === t)}>{t}</button>)}
                    </div>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      <div className="mx-auto max-w-[1400px] px-5 pt-10 md:px-10">
        {oneBrand && <p className="text-xs uppercase tracking-[0.2em] text-accent">{oneBrand}</p>}
        <div className="mt-2 flex flex-wrap items-end justify-between gap-6">
          <h1 className="font-display leading-none">
            <CountUp value={results.length} className="text-7xl text-accent md:text-8xl" />
            <span className="ml-3 text-3xl md:text-4xl">{results.length === 1 ? "car" : "cars"}</span>
          </h1>
          <label className="flex items-center gap-2 text-sm text-muted">
            Sort
            <select value={filters.sort ?? "new"} onChange={(e) => set({ sort: e.target.value as Sort })}
              className="rounded-ui border border-line bg-card px-3 py-2 text-fg">
              {SORTS.map((s) => <option key={s.id} value={s.id}>{s.label}</option>)}
            </select>
          </label>
        </div>
        {chips.length > 0 && (
          <div className="mt-6 flex flex-wrap gap-2">
            {chips.map((c) => (
              <button key={c.label} onClick={() => setFilters(c.without)} className="inline-flex items-center gap-1.5 rounded-full bg-card px-3 py-1.5 text-sm hover:text-accent">
                {c.label} <XIcon size={12} />
              </button>
            ))}
            {!same(filters, {}) && <button onClick={() => setFilters({})} className="px-2 text-sm text-muted underline underline-offset-4 hover:text-fg">Clear all</button>}
          </div>
        )}

        <h2 className="sr-only">Results</h2>
        {results.length ? (
          <motion.div layout className="mt-10 grid gap-x-6 gap-y-12 sm:grid-cols-2 2xl:grid-cols-3">
            <AnimatePresence mode="popLayout" initial={false}>
              {visible.map((c) => (
                <motion.div key={c.slug} layout initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, scale: 0.95 }}>
                  <BCard car={c} />
                </motion.div>
              ))}
            </AnimatePresence>
          </motion.div>
        ) : (
          <EmptyState filters={filters} onReset={() => setFilters({})} />
        )}
        {results.length > 0 && (
          <ShowMore more={more} onClick={showMore} className="uppercase tracking-[0.14em]" />
        )}
      </div>
    </>
  );
}
