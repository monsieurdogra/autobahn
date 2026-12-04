import Link from "next/link";
import { CardSlides } from "@/components/shared/card-slides";
import { ArrowUpRight } from "@/components/shared/icons";
import { lakh } from "@/lib/brands";
import type { Car } from "@/lib/cars";
import { formatMonthly } from "@/lib/finance";
import { CarChips } from "./ui";

/** Photo, name, three spec chips, and the price picked out at the bottom. Colours and corners follow the home's theme. */
export function SiteCard({ car, eager, sizes = "(min-width: 1280px) 30vw, (min-width: 768px) 45vw, 88vw", className = "" }: {
  car: Car; eager?: boolean; sizes?: string; className?: string;
}) {
  return (
    <Link href={`/buy/${car.slug}/`} className={`surface group flex flex-col overflow-hidden transition duration-300 hover:-translate-y-1 hover:shadow-[var(--shadow-lg)] ${className}`}>
      <div className="relative">
        <CardSlides car={car} eager={eager} sizes={sizes} className="aspect-[4/3]" />
        {car.status === "reserved" && <span className="absolute left-3 top-3 z-10 rounded-full bg-black/75 px-2.5 py-1 text-[11px] font-semibold text-white backdrop-blur">Reserved</span>}
      </div>
      <div className="flex flex-1 flex-col p-4 md:p-5">
        <h3 className="truncate text-[16px] font-bold leading-tight">{car.year} {car.name}</h3>
        <p className="mt-1 truncate text-[13px] text-muted">{car.variant || car.body}</p>
        <CarChips car={car} className="mt-3" />
        <div className="flex-1" />
        <div className="mt-4 flex items-end justify-between gap-3 border-t border-line pt-4">
          <div>
            <p className="text-[22px] font-extrabold leading-none tracking-[-0.02em] tnum">{lakh(car.price)}</p>
            <p className="mt-1.5 text-[12px] text-muted tnum">EMI {formatMonthly(car.price)}/mo</p>
          </div>
          <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-accent text-accent-fg transition group-hover:rotate-45"><ArrowUpRight size={18} /></span>
        </div>
      </div>
    </Link>
  );
}
