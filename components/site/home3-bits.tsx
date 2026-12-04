"use client";

import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";
import { ArrowLeft, ArrowRight, MinusIcon, PlusIcon, StarIcon } from "@/components/shared/icons";
import { REVIEWS, WHY } from "@/lib/site";
import { initials } from "@/lib/site-data";
import { WHY_ICON } from "./ui";

/** Home 3's "Why Autobahn": an accordion, first point open. */
export function WhyAccordion() {
  const [open, setOpen] = useState(0);
  return (
    <ul className="grid gap-2.5">
      {WHY.map((w, i) => {
        const I = WHY_ICON[w.id];
        const on = open === i;
        return (
          <li key={w.id} className={`surface overflow-hidden transition ${on ? "!border-accent/40" : ""}`}>
            <button onClick={() => setOpen(on ? -1 : i)} aria-expanded={on} className="flex w-full items-center gap-4 p-4 text-left md:p-5">
              <span className={`grid h-11 w-11 shrink-0 place-items-center rounded-full transition ${on ? "bg-accent text-accent-fg" : "bg-soft text-accent"}`}><I size={20} /></span>
              <span className="flex-1 text-[17px] font-semibold">{w.title}</span>
              {on ? <MinusIcon size={18} className="text-muted" /> : <PlusIcon size={18} className="text-muted" />}
            </button>
            <AnimatePresence initial={false}>
              {on && (
                <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.25 }}>
                  <p className="px-4 pb-5 pl-[76px] text-[15px] leading-relaxed text-muted md:px-5 md:pl-[80px]">{w.body}</p>
                </motion.div>
              )}
            </AnimatePresence>
          </li>
        );
      })}
    </ul>
  );
}

/** Home 3's reviews: one at a time, large. */
export function ReviewSlider() {
  const [i, setI] = useState(0);
  const r = REVIEWS[i];
  const go = (d: number) => setI((v) => (v + d + REVIEWS.length) % REVIEWS.length);
  const btn = "grid h-11 w-11 place-items-center rounded-full border border-line bg-card transition hover:bg-accent hover:text-accent-fg";
  return (
    <div className="surface relative overflow-hidden p-6 md:p-14">
      <div className="flex gap-1 text-accent" aria-label="5 out of 5 stars" role="img">{[0, 1, 2, 3, 4].map((s) => <StarIcon key={s} size={18} />)}</div>
      <AnimatePresence mode="wait">
        <motion.figure key={i} initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} transition={{ duration: 0.3 }}>
          <blockquote className="mt-5 max-w-4xl font-display text-[24px] leading-[1.2] md:text-[38px]">“{r.short}”</blockquote>
          <p className="mt-5 max-w-3xl text-[15px] leading-relaxed text-muted md:text-[16px]">{r.body}</p>
          <figcaption className="mt-8 flex items-center gap-3">
            <span className="grid h-12 w-12 place-items-center rounded-full bg-soft text-[14px] font-semibold">{initials(r.name)}</span>
            <span><span className="block text-[15px] font-semibold">{r.name}</span><span className="block text-[13px] text-muted">{r.car ? `Bought a ${r.car}` : "Customer"}</span></span>
          </figcaption>
        </motion.figure>
      </AnimatePresence>
      <div className="mt-8 flex items-center justify-between gap-4 md:absolute md:bottom-14 md:right-14 md:mt-0">
        <div className="flex gap-1.5">
          {REVIEWS.map((x, j) => <button key={x.name} onClick={() => setI(j)} aria-label={`Review from ${x.name}`} className={`h-[3px] transition-all ${j === i ? "w-8 bg-accent" : "w-4 bg-fg/25"}`} />)}
        </div>
        <div className="flex gap-2">
          <button onClick={() => go(-1)} aria-label="Previous review" className={btn}><ArrowLeft size={18} /></button>
          <button onClick={() => go(1)} aria-label="Next review" className={btn}><ArrowRight size={18} /></button>
        </div>
      </div>
    </div>
  );
}
