"use client";

import { CarImage } from "@/components/shared/car-bits";
import { brandStats } from "@/lib/brands";

const STATS = brandStats();

/** Makes as story circles: tap one to fill the feed with that make. */
export function BrandStories({ onPick, active, layout = "row" }: { onPick: (b: string) => void; active?: string; layout?: "row" | "list" }) {
  if (layout === "list")
    return (
      <ul className="grid gap-1">
        {STATS.map((b) => (
          <li key={b.brand}>
            <button onClick={() => onPick(b.brand)} className={`flex w-full items-center gap-3 rounded-xl px-2 py-1.5 text-left text-sm transition hover:bg-white/5 ${active === b.brand ? "bg-white/10" : ""}`}>
              <span className={`rounded-full p-[2px] ${active === b.brand ? "bg-accent" : "bg-gradient-to-tr from-accent/70 to-white/30"}`}>
                <span className="block overflow-hidden rounded-full border-2 border-black"><CarImage car={b.cover} alt="" className="h-8 w-8" sizes="32px" /></span>
              </span>
              <span className="flex-1 truncate">{b.brand}</span>
              <span className="mono text-[11px] text-muted tnum">{b.count}</span>
            </button>
          </li>
        ))}
      </ul>
    );
  return (
    <div className="no-scrollbar -mx-5 flex gap-3 overflow-x-auto px-5">
      {STATS.map((b) => (
        <button key={b.brand} onClick={() => onPick(b.brand)} className="flex w-[68px] shrink-0 flex-col items-center gap-1.5">
          <span className={`rounded-full p-[2.5px] ${active === b.brand ? "bg-accent" : "bg-gradient-to-tr from-accent to-white/40"}`}>
            <span className="block overflow-hidden rounded-full border-[3px] border-black"><CarImage car={b.cover} alt="" className="h-14 w-14" sizes="56px" /></span>
          </span>
          <span className="w-full truncate text-center text-[11px]">{b.brand.replace("Maruti Suzuki", "Maruti").replace("Mercedes-Benz", "Mercedes")}</span>
        </button>
      ))}
    </div>
  );
}
