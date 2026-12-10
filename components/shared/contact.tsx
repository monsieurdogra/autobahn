"use client";

import type { Car } from "@/lib/cars";
import type { Filters } from "@/lib/query";
import { tel, waCar, waLooking } from "@/lib/site";
import { PhoneIcon, WhatsAppIcon } from "./icons";

const btn = "inline-flex items-center justify-center gap-2 rounded-ui px-5 py-3 text-sm font-medium transition active:scale-[0.98]";

/** Mobile-only bar that stays on screen on car pages. */
export function StickyCarBar({ car, path, price }: { car: Car; path: string; price: string }) {
  return (
    <div className="fixed inset-x-0 bottom-0 z-40 border-t border-line bg-bg/95 px-4 pb-[max(env(safe-area-inset-bottom),12px)] pt-3 backdrop-blur md:hidden">
      <div className="flex items-center gap-3">
        <div className="min-w-0 flex-1">
          <p className="truncate text-xs text-muted">{car.year} {car.name}</p>
          <p className="font-display text-lg tnum leading-tight">{price}</p>
        </div>
        <a href={tel} aria-label="Call the showroom" className="grid h-12 w-12 place-items-center rounded-ui border border-line"><PhoneIcon /></a>
        <a href={waCar(car, path)} target="_blank" rel="noopener" className={`${btn} h-12 shrink-0 bg-wa !px-4 text-white`}><WhatsAppIcon /> Check availability</a>
      </div>
    </div>
  );
}

/** No-results state: turns a dead end into a WhatsApp lead with the buyer's filters prefilled. */
export function EmptyState({ filters, onReset, className = "" }: { filters: Filters; onReset?: () => void; className?: string }) {
  return (
    <div className={`mx-auto max-w-md py-16 text-center ${className}`}>
      <p className="font-display text-2xl">Nothing in the showroom matches that right now.</p>
      <p className="mt-3 text-muted">New cars arrive every week. Tell us what you&apos;re after and we&apos;ll message you when one comes in.</p>
      <div className="mt-6 flex flex-wrap justify-center gap-3">
        <a href={waLooking(filters)} target="_blank" rel="noopener" className={`${btn} bg-wa text-white`}><WhatsAppIcon /> Tell us what you want</a>
        {onReset && <button onClick={onReset} className={`${btn} border border-line`}>Clear filters</button>}
      </div>
    </div>
  );
}
