"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { CarImage } from "@/components/shared/car-bits";
import { PlusIcon, XIcon } from "@/components/shared/icons";
import { type Car, getCar } from "@/lib/cars";
import { COMPARE_ROWS, isBest } from "@/lib/compare-rows";
import { waShortlist } from "@/lib/site";
import { compareHref } from "@/lib/links";
import { CarPicker } from "./picker";

/** Up to three cars side by side; the better value in each row is marked. */
export function ComparePage() {
  const sp = useSearchParams();
  const router = useRouter();
  const [pick, setPick] = useState(false);
  const list = (sp.get("cars") ?? "").split(",").map((s) => getCar(s)).filter(Boolean) as Car[];
  const set = (slugs: string[]) => router.replace(slugs.length ? compareHref(slugs) : "/compare/", { scroll: false });
  const cols = Math.max(list.length + (list.length < 3 ? 1 : 0), 2);

  return (
    <main className="wrap pb-28 pt-24 md:pt-32">
      <h1 className="font-display text-[34px] leading-[1.05] md:text-[48px]">Compare cars</h1>
      <p className="mt-2 max-w-lg text-[15px] text-muted">Up to three cars. The better value in each row is highlighted.</p>

      <div className="no-scrollbar -mx-5 mt-12 overflow-x-auto px-5 md:mx-0 md:px-0">
        <div className="grid min-w-[640px] gap-4" style={{ gridTemplateColumns: `140px repeat(${cols}, minmax(0,1fr))` }}>
          <div />
          {list.map((c) => (
            <div key={c.slug} className="relative">
              <Link href={`/buy/${c.slug}/`}><CarImage car={c} className="aspect-[4/3] w-full rounded-[var(--radius)]" sizes="30vw" /></Link>
              <button onClick={() => set(list.filter((x) => x.slug !== c.slug).map((x) => x.slug))} aria-label={`Remove ${c.name}`} className="absolute right-2 top-2 grid h-8 w-8 place-items-center rounded-full bg-black/55 text-white"><XIcon size={14} /></button>
              <p className="mt-3 text-[16px] font-bold">{c.year} {c.name}</p>
              <p className="text-[13px] text-muted">{c.variant}</p>
            </div>
          ))}
          {list.length < 3 && (
            <button onClick={() => setPick(true)} className="grid aspect-[4/3] place-items-center rounded-[var(--radius)] border border-dashed border-fg/25 bg-soft transition hover:border-fg">
              <span className="grid justify-items-center gap-2"><span className="grid h-12 w-12 place-items-center rounded-full bg-accent text-accent-fg"><PlusIcon size={20} /></span><span className="text-[16px] font-bold">Add a car</span></span>
            </button>
          )}
          {list.length === 0 && <div />}

          {list.length > 0 && COMPARE_ROWS.map((r) => (
            <div key={r.k} className="contents">
              <div className="border-t border-line py-4 text-[14px] text-muted">{r.k}</div>
              {list.map((c) => (
                <div key={c.slug} className={`border-t border-line py-4 text-[15px] tnum ${isBest(r, c, list) ? "font-bold text-accent" : ""}`}>{r.v(c)}</div>
              ))}
              {list.length < 3 && <div className="border-t border-line" />}
            </div>
          ))}
        </div>
      </div>
      {list.length > 1 && (
        <a href={waShortlist(list, "/buy")} target="_blank" rel="noopener" className="ink-btn mt-10">Ask about these on WhatsApp</a>
      )}
      <CarPicker open={pick} onClose={() => setPick(false)} exclude={list.map((c) => c.slug)} onPick={(c) => { set([...list.map((x) => x.slug), c.slug]); setPick(false); }} />
    </main>
  );
}
