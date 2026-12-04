"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { CarImage } from "@/components/shared/car-bits";
import { ArrowRight, PlusIcon, XIcon } from "@/components/shared/icons";
import { lakh } from "@/lib/brands";
import { type Car, formatKm, getCar } from "@/lib/cars";
import { COMPARE_ROWS, isBest } from "@/lib/compare-rows";
import { compareHref } from "@/lib/links";
import { CarPicker } from "./picker";

type Pair = [Car | null, Car | null];

/** Two empty slots, a car picker for each, and the jump to the side-by-side page. Each home draws it its own way. */
function useCompare() {
  const router = useRouter();
  const [cars, setCars] = useState<Pair>([null, null]);
  const [slot, setSlot] = useState<number | null>(null);
  const set = (i: number, c: Car | null) => setCars((l) => l.map((x, j) => (j === i ? c : x)) as Pair);
  const [a, b] = cars;
  const ready = !!(a && b);
  const go = () => a && b && router.push(compareHref([a.slug, b.slug]));
  const fill = ([x, y]: [string, string]) => setCars([getCar(x) ?? null, getCar(y) ?? null]);
  const picker = (
    <CarPicker open={slot !== null} onClose={() => setSlot(null)} exclude={cars.filter(Boolean).map((c) => c!.slug)}
      onPick={(c) => { if (slot !== null) set(slot, c); setSlot(null); }} title={slot === 0 ? "Choose a car" : "Choose another car"} />
  );
  return { cars, a, b, ready, set, open: setSlot, go, fill, picker };
}

const chooseLabel = (i: number) => (i === 0 ? "Choose a car" : "Choose another car");

/** Home 2: two rows, "Choose a car" in each, then Compare. */
export function CompareSlots() {
  const { cars, ready, set, open, go, picker } = useCompare();
  return (
    <div className="grid gap-3">
      {cars.map((c, i) => (
        <div key={i} className="flex items-center gap-3 rounded-2xl border border-line bg-card p-3">
          {c ? (
            <>
              <CarImage car={c} className="h-14 w-20 shrink-0 rounded-xl" sizes="80px" />
              <span className="min-w-0 flex-1">
                <span className="block truncate text-[15px] font-bold">{c.year} {c.name}</span>
                <span className="block text-[13px] text-muted tnum">{lakh(c.price)}</span>
              </span>
              <button onClick={() => set(i, null)} aria-label={`Remove ${c.name}`} className="grid h-9 w-9 place-items-center rounded-full bg-soft"><XIcon size={15} /></button>
            </>
          ) : (
            <button onClick={() => open(i)} className="flex w-full items-center gap-3 text-left">
              <span className="grid h-14 w-20 shrink-0 place-items-center rounded-xl border border-dashed border-fg/25 text-muted"><PlusIcon size={20} /></span>
              <span className="text-[15px] font-semibold">{chooseLabel(i)}</span>
            </button>
          )}
        </div>
      ))}
      <button disabled={!ready} onClick={go} className="ink-btn mt-1 w-full">Compare <ArrowRight size={18} /></button>
      {picker}
    </div>
  );
}

const QUICK_ROWS = COMPARE_ROWS.filter((r) => ["Price", "Year", "Kilometres", "Fuel", "Gearbox", "Ownership"].includes(r.k));

/** Home 1: two photo tiles with VS between them, and the key rows filling in as you pick. */
export function CompareVs({ pairs }: { pairs: [string, string][] }) {
  const { cars, a, b, ready, set, open, go, fill, picker } = useCompare();
  const list = cars.filter(Boolean) as Car[];
  return (
    <div className="grid grid-cols-1 gap-4 lg:grid-cols-[1.15fr_1fr] lg:gap-6">
      <div>
        <div className="relative grid grid-cols-2 gap-3 md:gap-4">
          {cars.map((c, i) => (
            <div key={i} className="relative aspect-[4/5] overflow-hidden rounded-[var(--radius)] sm:aspect-[4/3]">
              {c ? (
                <>
                  <button onClick={() => open(i)} aria-label={`Change ${c.name}`} className="group absolute inset-0">
                    <CarImage car={c} className="h-full w-full transition duration-700 group-hover:scale-105" sizes="(min-width: 1024px) 26vw, 46vw" />
                    <span className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/10 to-transparent" />
                    <span className="absolute inset-x-0 bottom-0 p-3 text-left text-white md:p-4">
                      <span className="block truncate text-[14px] font-bold md:text-[16px]">{c.brand} {c.model}</span>
                      <span className="block text-[13px] text-white/75 tnum md:text-[14px]">{c.year} · {lakh(c.price)}</span>
                    </span>
                  </button>
                  <button onClick={() => set(i, null)} aria-label={`Remove ${c.name}`} className="absolute right-2.5 top-2.5 grid h-8 w-8 place-items-center rounded-full bg-black/60 text-white backdrop-blur"><XIcon size={14} /></button>
                </>
              ) : (
                <button onClick={() => open(i)} className="grid h-full w-full place-items-center rounded-[var(--radius)] border border-dashed border-fg/25 bg-card transition hover:border-accent hover:bg-soft">
                  <span className="grid justify-items-center gap-3 px-3 text-center">
                    <span className="grid h-12 w-12 place-items-center rounded-full bg-accent text-accent-fg md:h-14 md:w-14"><PlusIcon size={22} /></span>
                    <span className="text-[14px] font-bold md:text-[16px]">{chooseLabel(i)}</span>
                  </span>
                </button>
              )}
            </div>
          ))}
          <span className="pointer-events-none absolute left-1/2 top-1/2 grid h-11 w-11 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-fg text-[12px] font-extrabold text-bg ring-4 ring-[var(--bg)] md:h-12 md:w-12">VS</span>
        </div>
        {!!pairs.length && (
          <div className="mt-4 flex flex-wrap items-center gap-2">
            <span className="mr-1 text-[13px] font-semibold text-muted">Popular</span>
            {pairs.map((p) => {
              const [x, y] = p.map((s) => getCar(s));
              return x && y ? (
                <button key={p.join()} onClick={() => fill(p)} className="rounded-full bg-soft px-3.5 py-2 text-[13px] font-semibold transition hover:bg-accent hover:text-accent-fg">
                  {x.model} <span className="font-medium opacity-60">vs</span> {y.model}
                </button>
              ) : null;
            })}
          </div>
        )}
      </div>

      <div className="surface flex flex-col p-5 md:p-6">
        <dl className="grid grid-cols-[minmax(0,0.9fr)_minmax(0,1fr)_minmax(0,1fr)] text-[14px]">
          <dt className="sr-only">Car</dt>
          <dd className="col-start-2 truncate pb-3 pr-2 text-[13px] font-bold">{a ? `${a.brand} ${a.model}` : <span className="text-muted">First car</span>}</dd>
          <dd className="truncate pb-3 text-[13px] font-bold">{b ? `${b.brand} ${b.model}` : <span className="text-muted">Second car</span>}</dd>
          {QUICK_ROWS.map((r) => (
            <div key={r.k} className="contents">
              <dt className="border-t border-line py-3 text-muted">{r.k}</dt>
              {cars.map((c, i) => (
                <dd key={i} className={`border-t border-line py-3 pr-2 tnum ${c && isBest(r, c, list) ? "font-bold text-accent" : "font-semibold"}`}>
                  {c ? r.v(c) : <span className="text-muted">—</span>}
                </dd>
              ))}
            </div>
          ))}
        </dl>
        <div className="flex-1" />
        <button disabled={!ready} onClick={go} className="ink-btn mt-5 w-full">Compare <ArrowRight size={18} /></button>
      </div>
      {picker}
    </div>
  );
}

/** Home 3: two big photo panels edge to edge, VS on the seam, Compare underneath. */
export function CompareSplit({ pairs }: { pairs: [string, string][] }) {
  const { cars, ready, set, open, go, fill, picker } = useCompare();
  return (
    <div>
      <div className="relative grid grid-cols-2 gap-px overflow-hidden rounded-[var(--radius)] bg-line">
        {cars.map((c, i) => (
          <div key={i} className="relative aspect-[3/4] bg-card sm:aspect-[4/3] lg:aspect-[16/10]">
            {c ? (
              <>
                <button onClick={() => open(i)} aria-label={`Change ${c.name}`} className="group absolute inset-0 text-left">
                  <CarImage car={c} className="h-full w-full transition duration-700 group-hover:scale-[1.03]" sizes="50vw" />
                  <span className="absolute inset-0 bg-gradient-to-t from-black via-black/20 to-transparent" />
                  <span className="absolute inset-x-0 bottom-0 p-4 text-white md:p-8">
                    <span className="block truncate text-[17px] font-semibold tracking-[-0.02em] md:text-[30px]">{c.brand} {c.model}</span>
                    <span className="mt-1 block truncate text-[12px] text-white/65 md:text-[14px]">{c.year} · {formatKm(c.km)} · {c.fuel}</span>
                    <span className="mt-2 block text-[18px] font-semibold tnum md:mt-3 md:text-[26px]">{lakh(c.price)}</span>
                  </span>
                </button>
                <button onClick={() => set(i, null)} aria-label={`Remove ${c.name}`} className="absolute right-3 top-3 grid h-9 w-9 place-items-center rounded-full bg-black/60 text-white backdrop-blur md:right-5 md:top-5"><XIcon size={15} /></button>
              </>
            ) : (
              <button onClick={() => open(i)} className="group grid h-full w-full place-items-center transition hover:bg-soft">
                <span className="grid justify-items-center gap-4 px-3 text-center">
                  <span className="grid h-14 w-14 place-items-center rounded-full border border-fg/25 transition group-hover:border-accent group-hover:bg-accent group-hover:text-accent-fg md:h-20 md:w-20"><PlusIcon size={26} /></span>
                  <span className="text-[15px] font-semibold md:text-[20px]">{chooseLabel(i)}</span>
                </span>
              </button>
            )}
          </div>
        ))}
        <span className="pointer-events-none absolute left-1/2 top-1/2 grid h-12 w-12 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-accent text-[13px] font-bold text-accent-fg md:h-16 md:w-16 md:text-[15px]">VS</span>
      </div>
      <div className="mt-4 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div className="flex flex-wrap gap-2">
          {pairs.map((p) => {
            const [x, y] = p.map((s) => getCar(s));
            return x && y ? (
              <button key={p.join()} onClick={() => fill(p)} className="rounded-[var(--btn-radius)] border border-line px-3.5 py-2 text-[13px] font-medium transition hover:border-fg">
                {x.model} <span className="text-muted">vs</span> {y.model}
              </button>
            ) : null;
          })}
        </div>
        <button disabled={!ready} onClick={go} className="ink-btn md:min-w-[220px]">Compare <ArrowRight size={18} /></button>
      </div>
      {picker}
    </div>
  );
}
