"use client";

import { useEffect, useRef, useState } from "react";
import { type Car, photo } from "@/lib/cars";
import { CarImage } from "./car-bits";

const MAX = 6;
const STEP = 1100;

/**
 * A card's photo that becomes a slideshow while the mouse is over the card: the car's photos
 * crossfade one after another, with a thin progress line per photo. Touch screens keep the cover.
 * The extra photos only load on the first hover.
 */
export function CardSlides({ car, eager, sizes, className = "", imgClassName = "", style, dots = "bottom" }: {
  car: Car; eager?: boolean; sizes?: string; className?: string; imgClassName?: string; style?: React.CSSProperties; dots?: "top" | "bottom";
}) {
  const n = Math.min(car.photos, MAX);
  const [on, setOn] = useState(false);
  const [i, setI] = useState(0);
  const [armed, setArmed] = useState(false);
  const host = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // listen on the whole card (the nearest link), not just the photo
    const el: HTMLElement | null = host.current?.closest("a") ?? host.current;
    if (!el || n < 2) return;
    const enter = (e: PointerEvent) => { if (e.pointerType === "mouse") { setArmed(true); setOn(true); } };
    const leave = () => { setOn(false); setI(0); };
    el.addEventListener("pointerenter", enter);
    el.addEventListener("pointerleave", leave);
    return () => { el.removeEventListener("pointerenter", enter); el.removeEventListener("pointerleave", leave); };
  }, [n]);

  useEffect(() => {
    if (!on) return;
    const first = setTimeout(() => setI(1), 450);
    const t = setInterval(() => setI((v) => (v + 1) % n), STEP);
    return () => { clearTimeout(first); clearInterval(t); };
  }, [on, n]);

  return (
    <div ref={host} className={`relative overflow-hidden bg-soft ${className}`}>
      <CarImage car={car} eager={eager} sizes={sizes} style={style} className={`absolute inset-0 h-full w-full ${imgClassName}`} />
      {armed && Array.from({ length: n - 1 }, (_, k) => k + 1).map((k) => (
        // eslint-disable-next-line @next/next/no-img-element
        <img key={k} src={photo(car, k)} srcSet={`${photo(car, k, "sm")} 480w, ${photo(car, k)} 800w`} sizes={sizes} alt="" decoding="async"
          className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-500 ${i === k ? "opacity-100" : "opacity-0"}`} />
      ))}
      {n > 1 && (
        <div className={`pointer-events-none absolute inset-x-3 z-10 flex gap-1 ${dots === "top" ? "top-3" : "bottom-3"} transition-opacity duration-300 ${on ? "opacity-100" : "opacity-0"}`} aria-hidden>
          {Array.from({ length: n }, (_, k) => (
            <span key={k} className={`h-[3px] flex-1 rounded-full transition-colors duration-300 ${k === i ? "bg-white" : "bg-white/35"}`} />
          ))}
        </div>
      )}
    </div>
  );
}
