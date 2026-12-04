"use client";

import { AnimatePresence, motion } from "motion/react";
import { useMemo, useState } from "react";
import { BudgetSlider, budgetFilters, indexFor } from "@/components/night/budget";
import { EmptyState } from "@/components/shared/contact";
import { SlidersIcon, XIcon } from "@/components/shared/icons";
import { ShowMore, usePaged } from "@/components/shared/more";
import { brandStats } from "@/lib/brands";
import { BODIES, type Body, FUELS } from "@/lib/cars";
import { useFilters } from "@/lib/hooks";
import { BUDGET_STEPS } from "@/lib/presets";
import { type Filters, SORTS, type Sort, countActive, describe } from "@/lib/query";
import { plural } from "@/lib/site-data";
import { SiteCard } from "./card";

const LAST = BUDGET_STEPS.length - 1;

function FilterPanel({ f, set }: { f: Filters; set: (f: Filters) => void }) {
  const [allMakes, setAllMakes] = useState(false);
  const makes = useMemo(() => brandStats(), []);
  const toggle = <T,>(list: T[] | undefined, v: T) => (list?.includes(v) ? list.filter((x) => x !== v) : [...(list ?? []), v]);
  const chip = (on: boolean) => `rounded-full border px-3.5 py-1.5 text-[13px] font-medium transition ${on ? "border-accent bg-accent text-accent-fg" : "border-line bg-card hover:border-fg/40"}`;
  const H = ({ children }: { children: React.ReactNode }) => <p className="mb-3 text-[14px] font-bold">{children}</p>;

  return (
    <div className="grid gap-8">
      <div>
        <H>Budget</H>
        <BudgetSlider lo={indexFor(f.min, 0)} hi={indexFor(f.max, LAST)} onChange={(lo, hi) => set({ ...f, ...budgetFilters(lo, hi) })} />
      </div>
      <div>
        <H>Brand</H>
        <ul className="grid gap-0.5">
          {(allMakes ? makes : makes.slice(0, 8)).map((m) => {
            const on = !!f.brands?.includes(m.brand);
            return (
              <li key={m.brand}>
                <label className="flex cursor-pointer items-center gap-3 rounded-lg px-1 py-1.5 text-[14px] hover:bg-fg/5">
                  <input type="checkbox" checked={on} onChange={() => set({ ...f, brands: toggle(f.brands, m.brand) })} className="h-4 w-4 accent-[var(--accent)]" />
                  <span className="flex-1">{m.brand}</span>
                </label>
              </li>
            );
          })}
        </ul>
        {makes.length > 8 && <button onClick={() => setAllMakes(!allMakes)} className="link-u mt-2 text-[13px] text-muted">{allMakes ? "Show fewer" : "Show all brands"}</button>}
      </div>
      <div>
        <H>Body type</H>
        <div className="flex flex-wrap gap-2">
          {BODIES.map((b) => (
            <button key={b} aria-pressed={!!f.bodies?.includes(b)} onClick={() => set({ ...f, bodies: toggle<Body>(f.bodies, b) })} className={chip(!!f.bodies?.includes(b))}>
              {b}
            </button>
          ))}
        </div>
      </div>
      <div>
        <H>Fuel</H>
        <div className="flex flex-wrap gap-2">
          {FUELS.map((x) => <button key={x} aria-pressed={!!f.fuels?.includes(x)} onClick={() => set({ ...f, fuels: toggle(f.fuels, x) })} className={chip(!!f.fuels?.includes(x))}>{x}</button>)}
        </div>
      </div>
      <div>
        <H>Gearbox</H>
        <div className="flex flex-wrap gap-2">
          {(["Automatic", "Manual"] as const).map((t) => <button key={t} aria-pressed={f.trans === t} onClick={() => set({ ...f, trans: f.trans === t ? undefined : t })} className={chip(f.trans === t)}>{t}</button>)}
        </div>
      </div>
      <div>
        <H>Seats</H>
        <div className="flex flex-wrap gap-2">
          {[5, 6, 7].map((s) => <button key={s} aria-pressed={f.seats === s} onClick={() => set({ ...f, seats: f.seats === s ? undefined : s })} className={chip(f.seats === s)}>{s}+</button>)}
          <button aria-pressed={!!f.luxury} onClick={() => set({ ...f, luxury: f.luxury ? undefined : true })} className={chip(!!f.luxury)}>Luxury only</button>
        </div>
      </div>
    </div>
  );
}

/** The full stock: filters on the left (a sheet on phones), results on the right. Everything lives in the URL. */
export function BuyList() {
  const { filters, results, setFilters } = useFilters();
  const [sheet, setSheet] = useState(false);
  const { visible, more, showMore } = usePaged(results, 18);
  const chips = describe(filters);
  const n = countActive(filters);
  const oneBrand = filters.brands?.length === 1 && n === 1 ? filters.brands[0] : null;
  const oneBody = filters.bodies?.length === 1 && n === 1 ? filters.bodies[0] : null;

  return (
    <main className="wrap pb-24 pt-24 md:pt-32">
      <div className="flex flex-wrap items-baseline gap-x-4 gap-y-1">
        <h1 className="font-display text-[34px] leading-[1.05] md:text-[48px]">{oneBrand ?? (oneBody ? plural(oneBody) : n ? "Search results" : "All cars")}</h1>
        <p className="text-[15px] text-muted tnum">{results.length} {results.length === 1 ? "car" : "cars"}</p>
      </div>

      <div className="mt-10 grid gap-10 lg:grid-cols-[280px_minmax(0,1fr)] lg:gap-14">
        <aside className="hidden lg:block">
          <div className="sticky top-28 max-h-[calc(100vh-8rem)] overflow-y-auto pb-8 pr-2">
            <FilterPanel f={filters} set={setFilters} />
          </div>
        </aside>

        <div>
          <div className="sticky top-16 z-20 -mx-5 flex items-center gap-2 border-b border-line bg-bg/90 px-5 py-3 backdrop-blur md:static md:mx-0 md:border-0 md:bg-transparent md:px-0 md:py-0">
            <button onClick={() => setSheet(true)} className="inline-flex h-10 shrink-0 items-center gap-2 rounded-full bg-accent px-4 text-[14px] font-semibold text-accent-fg lg:hidden">
              <SlidersIcon size={16} /> Filters{n ? ` · ${n}` : ""}
            </button>
            <div className="no-scrollbar flex min-w-0 flex-1 gap-2 overflow-x-auto">
              {chips.map((c) => (
                <button key={c.label} onClick={() => setFilters({ ...c.without, sort: filters.sort })} className="inline-flex h-10 shrink-0 items-center gap-1.5 rounded-full bg-soft px-3.5 text-[13px] font-medium hover:bg-accent hover:text-accent-fg">
                  {c.label} <XIcon size={13} />
                </button>
              ))}
              {n > 1 && <button onClick={() => setFilters({ sort: filters.sort })} className="link-u shrink-0 px-2 text-[13px] text-muted">Clear all</button>}
            </div>
            <label className="relative shrink-0">
              <span className="sr-only">Sort</span>
              <select value={filters.sort ?? "new"} onChange={(e) => setFilters({ ...filters, sort: e.target.value as Sort })}
                className="h-10 appearance-none rounded-full border border-line bg-card pl-4 pr-9 text-[13px] font-medium outline-none hover:border-fg">
                {SORTS.map((s) => <option key={s.id} value={s.id}>{s.label}</option>)}
              </select>
              <span aria-hidden className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 text-[11px] text-muted">▾</span>
            </label>
          </div>

          {results.length ? (
            <>
              <div className="mt-6 grid gap-4 sm:grid-cols-2 md:gap-6 2xl:grid-cols-3">
                {visible.map((c, i) => <SiteCard key={c.slug} car={c} eager={i < 3} sizes="(min-width: 1536px) 26vw, (min-width: 640px) 40vw, 92vw" />)}
              </div>
              <ShowMore more={more} onClick={showMore} className="rounded-full" />
            </>
          ) : (
            <EmptyState filters={filters} onReset={() => setFilters({})} />
          )}
        </div>
      </div>

      <AnimatePresence>
        {sheet && (
          <>
            <motion.div className="fixed inset-0 z-[60] bg-black/45 lg:hidden" onClick={() => setSheet(false)} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} />
            <motion.div role="dialog" aria-modal="true" aria-label="Filters" className="fixed inset-x-0 bottom-0 z-[61] flex max-h-[88svh] flex-col rounded-t-[22px] bg-bg lg:hidden"
              initial={{ y: "100%" }} animate={{ y: 0 }} exit={{ y: "100%" }} transition={{ type: "spring", damping: 32, stiffness: 320 }}>
              <div className="flex items-center justify-between px-5 py-4">
                <p className="font-display text-[24px] leading-none">Filters</p>
                <button onClick={() => setSheet(false)} aria-label="Close" className="grid h-9 w-9 place-items-center rounded-full border border-line"><XIcon size={16} /></button>
              </div>
              <div className="flex-1 overflow-y-auto px-5 pb-6"><FilterPanel f={filters} set={setFilters} /></div>
              <div className="grid grid-cols-[auto_1fr] gap-2 border-t border-line p-4 pb-[calc(env(safe-area-inset-bottom)+16px)]">
                <button onClick={() => setFilters({ sort: filters.sort })} className="ghost-btn">Clear</button>
                <button onClick={() => setSheet(false)} className="ink-btn">Show results</button>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </main>
  );
}

