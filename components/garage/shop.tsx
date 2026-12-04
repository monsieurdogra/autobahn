"use client";

import { PriceSwitch } from "./store";
import { AnimatePresence, motion } from "motion/react";
import { useEffect, useState } from "react";
import { BudgetSlider, budgetFilters, indexFor } from "@/components/night/budget";
import { EmptyState } from "@/components/shared/contact";
import { SlidersIcon, XIcon } from "@/components/shared/icons";
import { ShowMore, usePaged } from "@/components/shared/more";
import { BODIES, FUELS, brands } from "@/lib/cars";
import { useFilters, useRememberList } from "@/lib/hooks";
import { type Filters, SORTS, countActive, describe, filterCars } from "@/lib/query";
import { ProductCard } from "./card";

const CATS: { label: string; f: Filters }[] = [
  { label: "All", f: {} },
  { label: "SUVs", f: { bodies: ["SUV"] } },
  { label: "Sedans", f: { bodies: ["Sedan"] } },
  { label: "Hatchbacks", f: { bodies: ["Hatchback"] } },
  { label: "MPVs", f: { bodies: ["MPV"] } },
  { label: "Luxury", f: { luxury: true } },
  { label: "Under ₹10 L", f: { max: 10e5 } },
  { label: "Automatic", f: { trans: "Automatic" } },
  { label: "Electric", f: { fuels: ["Electric"] } },
];
const strip = (f: Filters) => { const { sort, ...rest } = f; void sort; return rest; };
const same = (a: Filters, b: Filters) => JSON.stringify(strip(a)) === JSON.stringify(strip(b));
const toggle = <T,>(list: T[] | undefined, v: T) => (list?.includes(v) ? list.filter((x) => x !== v) : [...(list ?? []), v]);

export function GarageShop() {
  const { filters, results, setFilters } = useFilters();
  const [open, setOpen] = useState(false);
  useRememberList("garage");
  const { visible, more, showMore } = usePaged(results);
  const set = (p: Partial<Filters>) => setFilters({ ...filters, ...p });
  const chips = describe(filters);
  const n = countActive(filters);
  const oneBrand = filters.brands?.length === 1 && n === 1 ? filters.brands[0] : null;
  const cat = CATS.find((c) => same(c.f, filters) && Object.keys(c.f).length);
  const lo = indexFor(filters.min, 0);
  const hi = filters.max ? indexFor(filters.max, 22) : 22;
  useEffect(() => { document.body.style.overflow = open ? "hidden" : ""; return () => { document.body.style.overflow = ""; }; }, [open]);
  const pill = (on: boolean) => `rounded-full border px-4 py-2 text-[13px] font-semibold transition ${on ? "border-fg bg-fg text-bg" : "border-line bg-card hover:border-fg"}`;

  return (
    <div className="mx-auto max-w-[1320px] px-4 pt-8 md:px-8 md:pt-12">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <h1 className="font-display text-[44px] leading-none md:text-[64px]">
          {oneBrand ?? cat?.label ?? (n ? "Your search" : "Shop all cars")} <span className="text-muted tnum">{results.length}</span>
        </h1>
        <PriceSwitch className="inline-flex sm:hidden" />
      </div>

      <div className="sticky top-[64px] z-30 -mx-4 mt-6 bg-bg/90 px-4 py-3 backdrop-blur-md md:top-[70px] md:-mx-8 md:px-8">
        <div className="flex items-center gap-2">
          <button onClick={() => setOpen(true)} className="inline-flex h-10 shrink-0 items-center gap-2 rounded-full bg-fg px-4 text-[13px] font-semibold text-bg">
            <SlidersIcon size={15} /> Filter &amp; sort{n ? <span className="grid h-5 min-w-5 place-items-center rounded-full bg-accent px-1 text-[11px] tnum">{n}</span> : null}
          </button>
          <div className="no-scrollbar -mr-4 flex gap-2 overflow-x-auto pr-4 md:mr-0 md:pr-0">
            {CATS.map((c) => {
              const on = Object.keys(c.f).length ? same(c.f, filters) : n === 0;
              return <button key={c.label} onClick={() => setFilters({ ...c.f, sort: filters.sort })} className={`shrink-0 ${pill(on)}`} aria-pressed={on}>{c.label}</button>;
            })}
          </div>
        </div>
        {chips.length > 0 && !cat && (
          <div className="mt-3 flex flex-wrap gap-2">
            {chips.map((c) => (
              <button key={c.label} onClick={() => setFilters(c.without)} className="inline-flex items-center gap-1.5 rounded-full bg-accent/10 px-3 py-1.5 text-[13px] font-medium text-accent">
                {c.label} <XIcon size={12} />
              </button>
            ))}
            <button onClick={() => setFilters({ sort: filters.sort })} className="px-2 text-[13px] text-muted underline underline-offset-4">Clear all</button>
          </div>
        )}
      </div>

      <h2 className="sr-only">Results</h2>
      {results.length ? (
        <>
          <div className="mt-4 grid grid-cols-2 gap-x-3 gap-y-8 md:grid-cols-3 md:gap-x-4 md:gap-y-10 xl:grid-cols-4">
            {visible.map((c, i) => <ProductCard key={c.slug} car={c} eager={i < 4} className="rise" />)}
          </div>
          <ShowMore more={more} onClick={showMore} className="rounded-full bg-card" />
        </>
      ) : (
        <EmptyState filters={filters} onReset={() => setFilters({})} />
      )}

      <AnimatePresence>
        {open && (
          <>
            <motion.div className="fixed inset-0 z-[60] bg-black/40" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setOpen(false)} />
            <motion.div role="dialog" aria-modal aria-label="Filter and sort"
              className="fixed inset-x-0 bottom-0 z-[61] flex max-h-[88svh] flex-col rounded-t-[26px] bg-bg md:inset-y-0 md:left-auto md:right-0 md:max-h-none md:w-[420px] md:rounded-none"
              initial={{ y: "100%" }} animate={{ y: 0 }} exit={{ y: "100%" }} transition={{ type: "spring", stiffness: 320, damping: 34 }}>
              <div className="flex items-center justify-between border-b border-line px-5 py-4">
                <p className="font-display text-2xl">Filter &amp; sort</p>
                <button onClick={() => setOpen(false)} aria-label="Close" className="grid h-10 w-10 place-items-center rounded-full hover:bg-fg/5"><XIcon size={20} /></button>
              </div>
              <div className="flex-1 space-y-7 overflow-y-auto px-5 py-6">
                <div>
                  <p className="mb-3 font-semibold">Sort by</p>
                  <div className="flex flex-wrap gap-2">{SORTS.map((s) => <button key={s.id} onClick={() => set({ sort: s.id })} className={pill((filters.sort ?? "new") === s.id)}>{s.label}</button>)}</div>
                </div>
                <div>
                  <p className="mb-3 font-semibold">Price</p>
                  <BudgetSlider compact lo={lo} hi={hi} onChange={(a, b) => set(budgetFilters(a, b))} />
                </div>
                <div>
                  <p className="mb-3 font-semibold">Body</p>
                  <div className="flex flex-wrap gap-2">{BODIES.map((b) => <button key={b} onClick={() => set({ bodies: toggle(filters.bodies, b) })} className={pill(!!filters.bodies?.includes(b))}>{b} <span className="opacity-50 tnum">{filterCars({ bodies: [b] }).length}</span></button>)}</div>
                </div>
                <div>
                  <p className="mb-3 font-semibold">Make</p>
                  <div className="flex flex-wrap gap-2">{brands.map((b) => <button key={b} onClick={() => set({ brands: toggle(filters.brands, b) })} className={pill(!!filters.brands?.includes(b))}>{b}</button>)}</div>
                </div>
                <div>
                  <p className="mb-3 font-semibold">Fuel &amp; gearbox</p>
                  <div className="flex flex-wrap gap-2">
                    {FUELS.map((f) => <button key={f} onClick={() => set({ fuels: toggle(filters.fuels, f) })} className={pill(!!filters.fuels?.includes(f))}>{f}</button>)}
                    {(["Automatic", "Manual"] as const).map((t) => <button key={t} onClick={() => set({ trans: filters.trans === t ? undefined : t })} className={pill(filters.trans === t)}>{t}</button>)}
                  </div>
                </div>
                <div>
                  <p className="mb-3 font-semibold">Seats</p>
                  <div className="flex flex-wrap gap-2">{[5, 6, 7].map((s) => <button key={s} onClick={() => set({ seats: filters.seats === s ? undefined : s })} className={pill(filters.seats === s)}>{s}+</button>)}</div>
                </div>
              </div>
              <div className="grid grid-cols-[auto_1fr] gap-2 border-t border-line p-4 pb-[max(env(safe-area-inset-bottom),16px)]">
                <button onClick={() => setFilters({ sort: filters.sort })} className="h-14 rounded-full border border-line px-5 text-sm font-semibold">Clear</button>
                <button onClick={() => setOpen(false)} className="h-14 rounded-full bg-fg text-[15px] font-semibold text-bg">Show {results.length} {results.length === 1 ? "car" : "cars"}</button>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}
