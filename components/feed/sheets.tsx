"use client";

import { AnimatePresence, motion } from "motion/react";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { BudgetSlider, budgetFilters, indexFor } from "@/components/night/budget";
import { CarImage, factList, SpecTable } from "@/components/shared/car-bits";
import { CompareTable } from "@/components/shared/compare";
import { EMIWidget } from "@/components/shared/emi";
import { SearchIcon, WhatsAppIcon, XIcon } from "@/components/shared/icons";
import { BODIES, type Car, FUELS, cars, formatKm, formatPrice } from "@/lib/cars";
import { formatMonthly } from "@/lib/finance";
import { useShortlist } from "@/lib/hooks";
import { parseSearch } from "@/lib/parse-search";
import { type Filters, describe, filterCars } from "@/lib/query";
import { SITE, tel, waCar, waShortlist, waTestDrive } from "@/lib/site";
import { BrandStories } from "./stories";

export function Sheet({ open, onClose, title, children, footer, bare }: { open: boolean; onClose: () => void; title: string; children: React.ReactNode; footer?: React.ReactNode; bare?: boolean }) {
  useEffect(() => {
    const k = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    if (open) { window.addEventListener("keydown", k); document.documentElement.dataset.sheet = "open"; }
    return () => { window.removeEventListener("keydown", k); delete document.documentElement.dataset.sheet; };
  }, [open, onClose]);
  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.div className="fixed inset-0 z-[60] bg-black/60" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose} />
          <motion.div role="dialog" aria-modal aria-label={title}
            className="fixed inset-x-0 bottom-0 z-[61] flex max-h-[90svh] flex-col rounded-t-[26px] border-t border-line bg-[#0c0c0e] lg:inset-y-0 lg:left-auto lg:right-0 lg:max-h-none lg:w-[440px] lg:rounded-none lg:border-l lg:border-t-0"
            initial={{ y: "100%" }} animate={{ y: 0 }} exit={{ y: "100%" }} transition={{ type: "spring", stiffness: 340, damping: 36 }}
            drag="y" dragConstraints={{ top: 0, bottom: 0 }} dragElastic={{ top: 0, bottom: 0.6 }} dragListener={false}>
            <motion.div className="mx-auto mt-2.5 h-1.5 w-10 shrink-0 cursor-grab rounded-full bg-white/25 lg:hidden"
              onPan={(_, i) => { if (i.offset.y > 90) onClose(); }} aria-hidden />
            <div className="flex items-center justify-between px-5 pb-2 pt-3">
              <p className="font-display text-[22px]">{title}</p>
              <button onClick={onClose} aria-label="Close" className="grid h-10 w-10 place-items-center rounded-full bg-white/10"><XIcon size={18} /></button>
            </div>
            {bare ? children : <div className="flex-1 overflow-y-auto px-5 pb-6">{children}</div>}
            {footer && <div className="border-t border-line p-4 pb-[max(env(safe-area-inset-bottom),16px)]">{footer}</div>}
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}

/** Everything about one car: used in the Details sheet (phones) and the right panel (wide screens). */
export function DetailsBody({ car }: { car: Car }) {
  const path = `/feed/cars/${car.slug}/`;
  return (
    <div>
      <p className="mono text-[11px] uppercase tracking-[0.12em] text-muted">{car.brand} · {car.year} · {car.body}</p>
      <h3 className="mt-1 font-display text-[26px] leading-tight">{car.name}</h3>
      <p className="text-sm text-muted">{car.variant}</p>
      <p className="mt-3 font-display text-[28px] leading-none text-accent tnum">{formatPrice(car.price)}</p>
      <p className="mt-1 text-[13px] text-muted">or about {formatMonthly(car.price)} a month</p>
      <dl className="mt-5 grid grid-cols-3 gap-2">
        {factList(car).map((f) => (
          <div key={f.label} className="rounded-xl bg-white/[0.06] px-3 py-2.5">
            <dt className="text-[11px] text-muted">{f.label}</dt>
            <dd className="mt-0.5 text-[14px] font-semibold tnum">{f.value}</dd>
          </div>
        ))}
      </dl>
      <div className="mt-5 grid gap-2">
        <a href={waCar(car, path)} target="_blank" rel="noopener" className="flex h-12 items-center justify-center gap-2 rounded-full bg-wa text-[15px] font-semibold text-white"><WhatsAppIcon size={18} /> Is it still available?</a>
        <div className="grid grid-cols-2 gap-2">
          <a href={waTestDrive(car, path)} target="_blank" rel="noopener" className="flex h-12 items-center justify-center rounded-full bg-white/10 text-sm font-semibold">Book a test drive</a>
          <a href={tel} className="flex h-12 items-center justify-center rounded-full bg-white/10 text-sm font-semibold">Call us</a>
        </div>
      </div>
      <h4 className="mt-8 font-semibold">The details</h4>
      <SpecTable car={car} className="mt-2" />
      <h4 className="mt-8 font-semibold">Pay monthly</h4>
      <EMIWidget price={car.price} className="mt-3 rounded-2xl bg-white/[0.06] p-4" />
      <p className="mt-6 text-[13px] text-muted">On the floor at {SITE.addressShort}. {SITE.hours}.</p>
    </div>
  );
}

/** Explore: type what you want or tap; the count updates before you apply. */
export function ExploreBody({ initial, onApply, onClose }: { initial: Filters; onApply: (f: Filters) => void; onClose: () => void }) {
  const [draft, setDraft] = useState<Filters>(initial);
  const [text, setText] = useState("");
  const count = useMemo(() => filterCars(draft).length, [draft]);
  const set = (p: Partial<Filters>) => setDraft((d) => ({ ...d, ...p }));
  const toggle = <T,>(list: T[] | undefined, v: T) => (list?.includes(v) ? list.filter((x) => x !== v) : [...(list ?? []), v]);
  const lo = indexFor(draft.min, 0);
  const hi = draft.max ? indexFor(draft.max, 22) : 22;
  const chip = (on: boolean) => `rounded-full px-3.5 py-2 text-[13px] font-semibold transition ${on ? "bg-accent text-accent-fg" : "bg-white/10 hover:bg-white/15"}`;
  const apply = () => { onApply(draft); onClose(); };

  return (
    <>
      <div className="flex-1 space-y-7 overflow-y-auto px-5 pb-6">
        <form onSubmit={(e) => { e.preventDefault(); apply(); }} className="flex h-12 items-center gap-2 rounded-full bg-white/10 px-4">
          <SearchIcon size={18} className="text-muted" />
          <input value={text} onChange={(e) => { setText(e.target.value); const { filters } = parseSearch(e.target.value); setDraft({ ...filters }); }}
            placeholder="Try “SUV under 20 lakh”" aria-label="Search in your own words" className="min-w-0 flex-1 bg-transparent text-[15px] outline-none placeholder:text-muted" />
        </form>
        {describe(draft).length > 0 && (
          <div className="-mt-4 flex flex-wrap gap-1.5">
            {describe(draft).map((c) => (
              <button key={c.label} onClick={() => setDraft(c.without)} className="inline-flex items-center gap-1 rounded-full border border-accent/50 px-2.5 py-1 text-[12px] text-accent">{c.label} <XIcon size={11} /></button>
            ))}
          </div>
        )}
        <div>
          <p className="mb-3 text-[13px] font-semibold text-muted">Makes</p>
          <BrandStories active={draft.brands?.[0]} onPick={(b) => set({ brands: draft.brands?.[0] === b ? undefined : [b] })} />
        </div>
        <div>
          <p className="mb-3 text-[13px] font-semibold text-muted">Budget</p>
          <BudgetSlider lo={lo} hi={hi} onChange={(a, b) => set(budgetFilters(a, b))} />
        </div>
        <div>
          <p className="mb-3 text-[13px] font-semibold text-muted">Body</p>
          <div className="flex flex-wrap gap-2">{BODIES.map((b) => <button key={b} onClick={() => set({ bodies: toggle(draft.bodies, b) })} className={chip(!!draft.bodies?.includes(b))}>{b}</button>)}</div>
        </div>
        <div>
          <p className="mb-3 text-[13px] font-semibold text-muted">Fuel, gearbox, seats</p>
          <div className="flex flex-wrap gap-2">
            {FUELS.map((f) => <button key={f} onClick={() => set({ fuels: toggle(draft.fuels, f) })} className={chip(!!draft.fuels?.includes(f))}>{f}</button>)}
            {(["Automatic", "Manual"] as const).map((t) => <button key={t} onClick={() => set({ trans: draft.trans === t ? undefined : t })} className={chip(draft.trans === t)}>{t}</button>)}
            <button onClick={() => set({ seats: draft.seats ? undefined : 6 })} className={chip(!!draft.seats)}>6+ seats</button>
          </div>
        </div>
      </div>
      <div className="grid grid-cols-[auto_1fr] gap-2 border-t border-line p-4 pb-[max(env(safe-area-inset-bottom),16px)]">
        <button onClick={() => { setDraft({}); setText(""); }} className="h-12 rounded-full bg-white/10 px-5 text-sm font-semibold">Reset</button>
        <button onClick={apply} disabled={!count} className="h-12 rounded-full bg-accent text-[15px] font-semibold text-accent-fg disabled:opacity-40">
          {count ? `Show ${count} ${count === 1 ? "car" : "cars"}` : "No cars match"}
        </button>
      </div>
    </>
  );
}

/** Saved cars: list, compare, or send them all to the showroom. */
export function SavedBody({ onJump }: { onJump: (slug: string) => void }) {
  const { slugs, remove, clear } = useShortlist();
  const list = slugs.map((s) => cars.find((c) => c.slug === s)).filter(Boolean) as Car[];
  const [compare, setCompare] = useState(false);
  if (!list.length)
    return <p className="py-10 text-center text-muted">Nothing saved yet.<br />Double-tap a car, or tap the heart, to save it here.</p>;
  return (
    <div>
      <a href={waShortlist(list, "/feed")} target="_blank" rel="noopener" className="flex items-center justify-between gap-3 rounded-2xl bg-wa px-4 py-3.5 text-white">
        <span><span className="block font-semibold">Send all {list.length} to the showroom</span><span className="text-[13px] opacity-90">One WhatsApp message with links</span></span>
        <WhatsAppIcon size={24} />
      </a>
      <div className="mt-4 flex gap-2">
        <button onClick={() => setCompare(false)} className={`rounded-full px-4 py-2 text-[13px] font-semibold ${!compare ? "bg-white text-black" : "bg-white/10"}`}>List</button>
        <button onClick={() => setCompare(true)} disabled={list.length < 2} className={`rounded-full px-4 py-2 text-[13px] font-semibold disabled:opacity-40 ${compare ? "bg-white text-black" : "bg-white/10"}`}>Compare</button>
      </div>
      {compare && list.length > 1 ? (
        <div className="mt-4"><CompareTable list={list} base="/feed" onRemove={remove} win="text-accent" /></div>
      ) : (
        <ul className="mt-3 divide-y divide-line">
          {list.map((c) => (
            <li key={c.slug} className="flex items-center gap-3 py-3">
              <button onClick={() => onJump(c.slug)} className="flex min-w-0 flex-1 items-center gap-3 text-left">
                <CarImage car={c} className="aspect-[4/3] w-24 shrink-0 rounded-xl" sizes="96px" />
                <span className="min-w-0">
                  <span className="block truncate font-semibold">{c.year} {c.name}</span>
                  <span className="block truncate text-[12px] text-muted">{formatKm(c.km)} · {c.fuel} · {c.transmission}</span>
                  <span className="block text-[14px] font-semibold text-accent tnum">{formatPrice(c.price)}</span>
                </span>
              </button>
              <button onClick={() => remove(c.slug)} aria-label={`Remove ${c.name}`} className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-white/10"><XIcon size={15} /></button>
            </li>
          ))}
        </ul>
      )}
      <button onClick={clear} className="mt-4 text-[13px] text-muted underline underline-offset-4">Clear saved</button>
      <p className="mt-6 text-[13px] text-muted">Or <Link href="/feed/visit/" className="underline underline-offset-4">come and see them</Link>, open every day.</p>
    </div>
  );
}
