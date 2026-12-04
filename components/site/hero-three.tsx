"use client";

import { motion } from "motion/react";
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { ArrowLeft, ArrowRight, CalendarIcon, FuelIcon, GaugeIcon, GearIcon } from "@/components/shared/icons";
import { lakh } from "@/lib/brands";
import { type Car, formatKm, heroPhoto, heroSrcSet } from "@/lib/cars";
import { formatMonthly } from "@/lib/finance";
import { BrandLogo } from "./logos";

/**
 * Home 3's first screen, a D2C product hero: one trending car at a time on white.
 * The photo bleeds off the right edge and fades into the page; name, facts, price and the two buttons on the left;
 * a strip of the trending cars along the bottom doubles as the progress bar.
 */
export function HeroThree({ list }: { list: Car[] }) {
  // the previous photo stays fully visible underneath while the next one fades in over it: no dip, no flash
  const [[i, prev], setPair] = useState<[number, number]>([0, -1]);
  const [paused, setPaused] = useState(false);
  const car = list[i];
  const show = useCallback((j: number) => setPair(([v, p]) => (j === v ? [v, p] : [j, v])), []);
  const go = useCallback((d: number) => setPair(([v]) => [(v + d + list.length) % list.length, v]), [list.length]);
  useEffect(() => {
    const k = (e: KeyboardEvent) => {
      if ((e.target as HTMLElement)?.closest("input, textarea, select, [role=dialog]")) return;
      if (e.key === "ArrowRight") go(1);
      if (e.key === "ArrowLeft") go(-1);
    };
    window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
  }, [go]);

  const facts = [
    { icon: CalendarIcon, v: String(car.year) },
    { icon: GaugeIcon, v: formatKm(car.km) },
    { icon: FuelIcon, v: car.fuel },
    { icon: GearIcon, v: car.transmission },
  ];
  const arrow = "grid h-11 w-11 shrink-0 place-items-center rounded-full border border-line bg-bg transition hover:border-accent hover:bg-accent hover:text-accent-fg";

  return (
    <section aria-roledescription="carousel" aria-label="Trending cars"
      className={`relative overflow-hidden bg-bg lg:h-[100svh] lg:max-h-[960px] lg:min-h-[680px] ${paused ? "paused" : ""}`}
      onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)}>
      {/* photo: full width on phones, the right 62% on desktop, fading into the page */}
      <div className="relative aspect-[4/3] w-full overflow-hidden bg-soft lg:absolute lg:inset-y-0 lg:right-0 lg:aspect-auto lg:w-[62%]">
        {list.map((c, j) => (
          // eslint-disable-next-line @next/next/no-img-element
          <img key={c.slug} src={heroPhoto(c)} srcSet={heroSrcSet(c)} sizes="(min-width: 1024px) 62vw, 100vw" alt={j === i ? `${c.year} ${c.name}` : ""} aria-hidden={j !== i || undefined}
            fetchPriority={j === 0 ? "high" : undefined} loading={j === 0 ? "eager" : "lazy"}
            className={`absolute inset-0 h-full w-full object-cover ${j === i ? "z-20 scale-100 opacity-100 transition-[opacity,transform] duration-[1000ms] ease-out" : j === prev ? "z-10 opacity-100" : "z-0 scale-[1.04] opacity-0"}`} />
        ))}
        <div className="absolute inset-0 z-30 bg-gradient-to-t from-bg via-transparent to-transparent lg:bg-gradient-to-r lg:from-bg lg:via-bg/10 lg:to-transparent" />
        <div className="absolute inset-x-0 bottom-0 z-30 hidden h-40 bg-gradient-to-t from-bg to-transparent lg:block" />
      </div>

      <div className="wrap relative z-40 -mt-12 flex flex-col pb-6 lg:mt-0 lg:h-full lg:pb-8 lg:pt-[72px]">
        <motion.div key={car.slug} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, ease: [0.2, 0.7, 0.2, 1] }}
          className="max-w-[600px] lg:my-auto">
          <BrandLogo brand={car.brand} className="h-8 w-auto max-w-[110px] md:h-10" />
          <div className="mt-4 flex min-h-[1.96em] items-end font-display text-[40px] leading-[0.98] md:text-[60px]">
            <h1 className="line-clamp-2">{car.brand} {car.model.replace(/-/g, "\u2011")}</h1>
          </div>
          <p className="mt-3 truncate text-[15px] text-muted md:text-[17px]">{car.variant}</p>
          <ul className="mt-6 flex flex-wrap gap-x-6 gap-y-3 text-[14px] md:text-[15px]">
            {facts.map((f) => <li key={f.v} className="flex items-center gap-2 tnum"><f.icon size={17} className="text-accent" />{f.v}</li>)}
          </ul>
          <div className="mt-7 flex items-end gap-5 border-t border-line pt-6">
            <p className="text-[40px] font-semibold leading-none tracking-[-0.03em] tnum md:text-[52px]">{lakh(car.price)}</p>
            <p className="pb-1 text-[14px] text-muted tnum">EMI {formatMonthly(car.price)}/mo</p>
          </div>
          <div className="mt-7 grid grid-cols-2 gap-2.5 sm:flex">
            <Link href={`/buy/${car.slug}/`} className="ink-btn sm:px-8">View car</Link>
            <Link href="/buy/" className="ghost-btn sm:px-8">Explore <ArrowRight size={17} /></Link>
          </div>
        </motion.div>

        <div className="mt-10 flex items-end gap-4 lg:mt-0">
          <div className="no-scrollbar flex min-w-0 flex-1 gap-3 overflow-x-auto md:gap-4">
            {list.map((c, j) => (
              <button key={c.slug} onClick={() => show(j)} aria-label={`Show ${c.brand} ${c.model}`} aria-current={j === i}
                className="group w-[88px] shrink-0 text-left md:w-auto md:min-w-0 md:flex-1">
                <span className="block h-[2px] overflow-hidden bg-fg/15">
                  {j < i && <span className="block h-full w-full bg-fg/60" />}
                  {j === i && <span key={car.slug} className="bar-fill block h-full w-full bg-accent" style={{ "--t": "7s" } as React.CSSProperties} onAnimationEnd={() => go(1)} />}
                </span>
                <span className={`mt-3 block truncate text-[12px] font-medium transition md:text-[13px] ${j === i ? "text-fg" : "text-muted group-hover:text-fg"}`}>{c.model}</span>
              </button>
            ))}
          </div>
          <div className="hidden gap-2 sm:flex">
            <button onClick={() => go(-1)} aria-label="Previous car" className={arrow}><ArrowLeft size={18} /></button>
            <button onClick={() => go(1)} aria-label="Next car" className={arrow}><ArrowRight size={18} /></button>
          </div>
        </div>
      </div>
      {/* phones: arrows sit on the photo */}
      <div className="absolute right-4 top-20 z-40 flex gap-2 sm:hidden">
        <button onClick={() => go(-1)} aria-label="Previous car" className={arrow}><ArrowLeft size={18} /></button>
        <button onClick={() => go(1)} aria-label="Next car" className={arrow}><ArrowRight size={18} /></button>
      </div>
    </section>
  );
}
