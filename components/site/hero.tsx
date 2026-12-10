"use client";

import { motion, useReducedMotion, useScroll, useTransform } from "motion/react";
import Link from "next/link";
import { ArrowRight } from "@/components/shared/icons";
import { Headlights } from "./headlights";

/**
 * The home page's first screen: the headlights come on, then the street lamps, then the line and the two buttons.
 * It stays pinned while the page scrolls up over it; the car drifts closer and dims as it goes.
 */
export function Hero() {
  const reduce = useReducedMotion();
  const { scrollY } = useScroll();
  const zoom = useTransform(scrollY, [0, 900], [1, 1.12]);
  const dim = useTransform(scrollY, [0, 700], [0, 0.7]);
  const fade = useTransform(scrollY, [0, 420], [1, 0]);
  const lift = useTransform(scrollY, [0, 420], [0, -50]);
  const d = (s: number) => ({ "--d": `${s}s` }) as React.CSSProperties;

  return (
    <section className="sticky top-0 h-[100svh] min-h-[600px] overflow-hidden text-white">
      <motion.div className="absolute inset-0" style={reduce ? undefined : { scale: zoom }}>
        <Headlights />
      </motion.div>
      {/* the menu stays readable at the top; the words sit on a soft shade at the bottom, over the bumper */}
      <div className="pointer-events-none absolute inset-x-0 top-0 h-36 bg-[linear-gradient(rgba(0,0,0,.55),transparent)]" />
      <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(transparent_50%,rgba(0,0,0,.55)_72%,rgba(0,0,0,.9))]" />
      <motion.div className="pointer-events-none absolute inset-0 bg-black" style={{ opacity: reduce ? 0 : dim }} />
      <motion.div style={reduce ? undefined : { opacity: fade, y: lift }}
        className="relative mx-auto flex h-full max-w-[1360px] flex-col items-center justify-end px-5 pb-28 text-center md:pb-32">
        <h1 className="s-rise font-display text-[46px] leading-[0.98] md:text-[84px]" style={d(3)}>Adding luxury <br className="md:hidden" />to life</h1>
        <p className="s-rise mt-4 max-w-2xl text-balance text-[16px] leading-relaxed text-white/75 md:text-[18px]" style={d(3.2)}>
          Pre-owned cars, hand-picked and inspected before they reach your home.
        </p>
        <div className="s-rise mt-8 flex gap-3" style={d(3.4)}>
          <Link href="/buy/" className="ink-btn h-12 px-7 md:h-14 md:px-9">Explore <ArrowRight size={18} /></Link>
          <Link href="/sell/" className="ghost-btn h-12 !border-white/35 px-7 hover:!border-white md:h-14 md:px-9">Sell</Link>
        </div>
      </motion.div>
    </section>
  );
}
