"use client";

import Link from "next/link";
import { CarImage } from "@/components/shared/car-bits";
import { type Car, formatKm } from "@/lib/cars";
import { badgesFor } from "./badges";
export { badgesFor };
import { AddButton } from "./add-button";
import { Price } from "./store";

/** Product tile: second photo on hover, quick "+" to the garage, price that follows the Price / Per month switch. */
export function ProductCard({ car, eager, className = "" }: { car: Car; eager?: boolean; className?: string }) {
  return (
    <Link href={`/garage/cars/${car.slug}/`} className={`group block ${className}`}>
      <div className="relative overflow-hidden rounded-[18px] bg-card">
        <CarImage car={car} eager={eager} className="aspect-[4/3] w-full transition duration-500 group-hover:scale-[1.03]" sizes="(min-width: 1280px) 25vw, (min-width: 768px) 33vw, 50vw" />
        {car.photos > 1 && (
          <CarImage car={car} i={1} alt="" className="absolute inset-0 hidden h-full w-full opacity-0 transition duration-500 group-hover:opacity-100 md:block" sizes="(min-width: 1280px) 25vw, 33vw" />
        )}
        <div className="absolute left-2.5 top-2.5 flex flex-wrap gap-1.5 md:left-3 md:top-3">
          {badgesFor(car).map((b) => (
            <span key={b} className={`rounded-full px-2.5 py-1 text-[11px] font-semibold ${b === "Just in" ? "bg-accent text-accent-fg" : b === "Reserved" ? "bg-fg text-bg" : "bg-white/95 text-fg"}`}>{b}</span>
          ))}
        </div>
        <AddButton slug={car.slug} name={car.name} className="absolute bottom-2.5 right-2.5 md:bottom-3 md:right-3" />
      </div>
      <div className="px-1 pt-3">
        <p className="text-[12px] text-muted">{car.year} · {formatKm(car.km)} · {car.transmission === "Automatic" ? "Auto" : "Manual"}</p>
        <h3 className="mt-0.5 truncate text-[15px] font-semibold leading-snug md:text-base">{car.name}</h3>
        <Price price={car.price} className="mt-1 block font-display text-[19px] leading-tight md:text-[21px]" />
      </div>
    </Link>
  );
}
