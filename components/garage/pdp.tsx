"use client";

import { WhatsAppIcon } from "@/components/shared/icons";
import type { Car } from "@/lib/cars";
import { waCar } from "@/lib/site";
import { AddButton } from "./add-button";
import { Price } from "./store";

/** Phone-only bar on the product page: price, add to garage, ask. */
export function GarageBuyBar({ car, path }: { car: Car; path: string }) {
  return (
    <div className="fixed inset-x-0 bottom-0 z-40 border-t border-line bg-bg/95 px-4 pb-[max(env(safe-area-inset-bottom),10px)] pt-2.5 backdrop-blur md:hidden">
      <div className="flex items-center gap-2">
        <Price price={car.price} className="min-w-0 flex-1 font-display text-[20px] leading-tight" />
        <a href={waCar(car, path)} target="_blank" rel="noopener" aria-label="Ask on WhatsApp" className="grid h-12 w-12 shrink-0 place-items-center rounded-full bg-wa text-white"><WhatsAppIcon size={20} /></a>
        <AddButton slug={car.slug} name={car.name} variant="full" className="h-12 px-5 text-[14px]" />
      </div>
    </div>
  );
}
