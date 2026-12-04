"use client";

import { animate, motion, useMotionValue, useTransform } from "motion/react";
import Link from "next/link";
import { useState } from "react";
import { CarImage } from "@/components/shared/car-bits";
import { PlusIcon, XIcon } from "@/components/shared/icons";
import { type Car, formatKm } from "@/lib/cars";
import { useShortlist } from "@/lib/hooks";
import { Price } from "./store";

/** Today's picks as a deck: swipe right (or tap +) to park one in your garage, left to see the next. */
export function PicksDeck({ cars }: { cars: Car[] }) {
  const [i, setI] = useState(0);
  const { has, toggle } = useShortlist();
  const x = useMotionValue(0);
  const rotate = useTransform(x, [-240, 240], [-14, 14]);
  const park = useTransform(x, [30, 110], [0, 1]);
  const skip = useTransform(x, [-110, -30], [1, 0]);
  const n = cars.length;
  const top = cars[i % n];

  const fly = async (dir: 1 | -1) => {
    if (dir === 1 && !has(top.slug)) toggle(top.slug);
    await animate(x, dir * 520, { duration: 0.28, ease: "easeIn" });
    x.set(0);
    setI((v) => v + 1);
  };

  return (
    <div className="flex flex-col items-center">
      <div className="relative h-[400px] w-full max-w-[340px] md:h-[440px] md:max-w-[360px]">
        {[2, 1].map((k) => {
          const c = cars[(i + k) % n];
          return (
            <div key={c.slug + k} className="absolute inset-0 overflow-hidden rounded-[22px] bg-card shadow-lg transition-transform duration-300"
              style={{ transform: `translateY(${k * 14}px) scale(${1 - k * 0.05}) rotate(${k === 1 ? 3 : -3}deg)` }} aria-hidden>
              <CarImage car={c} className="aspect-[4/3] w-full" sizes="360px" />
            </div>
          );
        })}
        <motion.div key={top.slug} drag="x" dragConstraints={{ left: 0, right: 0 }} dragElastic={0.9} style={{ x, rotate }}
          onDragEnd={(_, info) => { if (info.offset.x > 110) fly(1); else if (info.offset.x < -110) fly(-1); }}
          className="absolute inset-0 cursor-grab touch-pan-y overflow-hidden rounded-[22px] bg-card shadow-xl active:cursor-grabbing">
          <CarImage car={top} eager className="pointer-events-none aspect-[4/3] w-full select-none" sizes="360px" />
          <motion.span style={{ opacity: park }} className="absolute left-4 top-4 -rotate-6 rounded-xl border-2 border-accent bg-white/90 px-3 py-1 font-display text-xl text-accent">PARK IT</motion.span>
          <motion.span style={{ opacity: skip }} className="absolute right-4 top-4 rotate-6 rounded-xl border-2 border-fg bg-white/90 px-3 py-1 font-display text-xl">NEXT</motion.span>
          <div className="p-5">
            <p className="text-[12px] text-muted">{top.year} · {formatKm(top.km)} · {top.fuel} · {top.transmission}</p>
            <Link href={`/garage/cars/${top.slug}/`} className="mt-1 block font-display text-[26px] leading-[1.05] hover:text-accent">{top.name}</Link>
            <p className="truncate text-[13px] text-muted">{top.variant}</p>
            <Price price={top.price} className="mt-3 block font-display text-[24px]" />
          </div>
        </motion.div>
      </div>
      <div className="mt-8 flex items-center gap-4">
        <button onClick={() => fly(-1)} aria-label="Next car" className="grid h-14 w-14 place-items-center rounded-full border border-line bg-card shadow-sm transition hover:border-fg active:scale-90"><XIcon size={22} /></button>
        <p className="w-24 text-center text-[12px] text-muted tnum">{(i % n) + 1} of {n} picks</p>
        <button onClick={() => fly(1)} aria-label={`Add ${top.name} to your garage`} className="grid h-14 w-14 place-items-center rounded-full bg-accent text-accent-fg shadow-md transition hover:brightness-110 active:scale-90"><PlusIcon size={22} /></button>
      </div>
    </div>
  );
}
