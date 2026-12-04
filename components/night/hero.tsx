"use client";

import { motion, useReducedMotion, useScroll, useTransform } from "motion/react";
import Link from "next/link";

/**
 * Scroll-driven hero on a stock photo: the picture settles from slightly zoomed to framed while
 * the showroom's own tagline slides in once, line by line.
 */
export function BHero({ img, srcSet, lines, facts }: { img: string; srcSet: string; lines: string[]; facts: string[] }) {
  const reduce = useReducedMotion();
  const { scrollYProgress: p } = useScroll();
  const scale = useTransform(p, [0, 0.25], [1.18, 1]);
  const shade = useTransform(p, [0, 0.12, 0.25], [0.3, 0.5, 0.7]);
  const cue = useTransform(p, [0, 0.03], [1, 0]);

  return (
    <section className={reduce ? "relative h-[100svh]" : "relative h-[200svh]"}>
      <div className="sticky top-0 h-[100svh] overflow-hidden">
        <motion.div className="absolute inset-0" style={reduce ? undefined : { scale }}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={img} srcSet={srcSet} sizes="100vw" alt="" fetchPriority="high" className="h-full w-full object-cover object-[45%_60%]" />
        </motion.div>
        <motion.div className="absolute inset-0 bg-black" style={{ opacity: reduce ? 0.55 : shade }} />
        <div className="absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-black/80 to-transparent" />

        <div className="relative mx-auto flex h-full max-w-[1400px] flex-col justify-end px-5 pb-10 md:px-10 md:pb-14">
          <h1 className="font-display text-[15vw] leading-[0.86] md:text-[8.4vw] xl:text-[8vw]">
            {lines.map((l, i) => (
              <Line key={l} i={i} last={i === lines.length - 1} reduce={!!reduce}>{l}</Line>
            ))}
          </h1>
          <div className="mt-8 flex flex-col gap-6 border-t border-white/20 pt-6 md:flex-row md:items-center md:justify-between">
            <ul className="flex flex-wrap gap-x-6 gap-y-2 text-xs uppercase tracking-[0.16em] text-white/80 md:gap-x-8 md:text-sm">
              {facts.map((s) => <li key={s} className="flex items-center gap-2"><span className="h-1.5 w-1.5 rounded-full bg-accent" />{s}</li>)}
            </ul>
            <div className="flex gap-3">
              <Link href="/night/cars/" className="rounded-ui bg-accent px-7 py-4 text-sm font-bold uppercase tracking-[0.14em] text-accent-fg transition hover:brightness-110">Explore →</Link>
              <Link href="/night/sell/" className="rounded-ui border border-white/40 px-7 py-4 text-sm font-bold uppercase tracking-[0.14em] text-white transition hover:border-white">Sell</Link>
            </div>
          </div>
        </div>

        {!reduce && (
          <motion.div style={{ opacity: cue }} className="absolute bottom-4 left-1/2 hidden -translate-x-1/2 text-[11px] uppercase tracking-[0.3em] text-white/60 md:block" aria-hidden>
            Scroll
          </motion.div>
        )}
      </div>
    </section>
  );
}

function Line({ i, last, reduce, children }: { i: number; last: boolean; reduce: boolean; children: React.ReactNode }) {
  const cls = `block ${last ? "text-accent" : ""}`;
  if (reduce) return <span className={cls}>{children}</span>;
  return (
    <motion.span className={cls} initial={{ opacity: 0, x: -50 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.8, delay: 0.15 + i * 0.16, ease: [0.2, 0.8, 0.2, 1] }}>
      {children}
    </motion.span>
  );
}
