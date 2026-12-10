"use client";

import { motion, useReducedMotion, useScroll, useTransform } from "motion/react";
import Link from "next/link";
import { useRef } from "react";
import { ArrowRight } from "@/components/shared/icons";

/*
 * Stock photos in public/stock/ (1400px and 2400px webp). All free for commercial use, no attribution needed:
 * see README → Images. Only makes the showroom sells; no showroom or people shots, so nothing passes for theirs.
 */
export const STOCK = {
  tan: { alt: "Audi cabin with tan leather seats", pos: "50% 55%" },
  wheel: { alt: "A hand on a Mercedes-Benz steering wheel", pos: "50% 50%" },
  seats: { alt: "Quilted black leather seats", pos: "50% 45%" },
  gear: { alt: "Automatic gear selector", pos: "50% 50%" },
  cabin: { alt: "Audi Q7 cabin from the back seat", pos: "50% 55%" },
  amg: { alt: "White Mercedes-AMG GT outside a glass building", pos: "62% 60%" },
  audi: { alt: "White Audi Sportback on a country road in daylight", pos: "22% 60%" },
  bmw5: { alt: "White BMW 5 Series sedan parked among trees", pos: "50% 62%" },
} as const;
export type StockName = keyof typeof STOCK;

export function StockImg({ name, className = "", sizes = "100vw", priority }: { name: StockName; className?: string; sizes?: string; priority?: boolean }) {
  const s = STOCK[name];
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={`/stock/${name}-1400.webp`} srcSet={`/stock/${name}-1400.webp 1400w, /stock/${name}-2400.webp 2400w`} sizes={sizes}
      alt={s.alt} loading={priority ? "eager" : "lazy"} fetchPriority={priority ? "high" : undefined}
      className={`h-full w-full object-cover ${className}`} style={{ objectPosition: s.pos }} />
  );
}

/**
 * A full-width photo between sections. It drifts a little slower than the page as you scroll.
 * Optional caption card (title, one line, one-word link) sits on its lower left.
 */
export function PhotoBand({ name, title, body, href, cta = "Explore", className = "" }: {
  name: StockName; title?: string; body?: string; href?: string; cta?: string; className?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const y = useTransform(scrollYProgress, [0, 1], ["-8%", "8%"]);
  return (
    <section ref={ref} className={`relative h-[62svh] min-h-[380px] overflow-hidden md:h-[78svh] ${className}`}>
      <motion.div className="absolute inset-x-0 -inset-y-[10%]" style={reduce ? undefined : { y }}>
        <StockImg name={name} />
      </motion.div>
      <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(180deg,rgba(10,10,11,.35)_0%,transparent_18%,transparent_62%,rgba(10,10,11,.55)_100%)]" />
      {title && (
        <div className="wrap relative flex h-full items-end pb-8 md:pb-14">
          <div className="max-w-md rounded-[22px] border border-white/15 bg-black/40 p-6 text-white backdrop-blur-xl md:p-8">
            <h2 className="font-display text-[28px] leading-[1.05] md:text-[36px]">{title}</h2>
            {body && <p className="mt-3 text-[15px] leading-relaxed text-white/75">{body}</p>}
            {href && (
              <Link href={href} className="group mt-5 inline-flex items-center gap-1.5 text-[15px] font-semibold text-white">
                {cta} <ArrowRight size={17} className="transition group-hover:translate-x-1" />
              </Link>
            )}
          </div>
        </div>
      )}
    </section>
  );
}

/** A plain photo header for inner pages: the photo, a shade, and the page title on it. */
export function PhotoHeader({ name, title, sub, children }: { name: StockName; title: string; sub?: string; children?: React.ReactNode }) {
  return (
    <header className="relative flex min-h-[64svh] items-end overflow-hidden text-white md:min-h-[72svh]">
      <div className="absolute inset-0"><StockImg name={name} priority /></div>
      <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(180deg,rgba(0,0,0,.55)_0%,rgba(0,0,0,.1)_35%,rgba(0,0,0,.6)_78%,rgba(0,0,0,.8)_100%)]" />
      <div className="wrap relative w-full pb-12 pt-32 md:pb-16">
        <h1 className="font-display text-[44px] leading-[0.98] md:text-[76px]">{title}</h1>
        {sub && <p className="mt-4 max-w-xl text-[16px] leading-relaxed text-white/80 md:text-[19px]">{sub}</p>}
        {children}
      </div>
    </header>
  );
}
