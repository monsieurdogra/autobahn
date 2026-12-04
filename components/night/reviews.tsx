"use client";

import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";
import { REVIEWS } from "@/lib/site";

export function BReviews() {
  const [i, setI] = useState(0);
  const r = REVIEWS[i];
  return (
    <section className="mx-auto max-w-[1400px] px-5 md:px-10">
      <h2 className="font-display text-4xl leading-[0.9] md:text-6xl">Reviews</h2>
      <div className="mt-10 min-h-[16rem] md:min-h-[13rem]">
        <AnimatePresence mode="wait">
          <motion.figure key={r.name} initial={{ opacity: 0, x: 40 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -40 }}>
            <blockquote className="max-w-5xl text-2xl font-semibold leading-tight tracking-tight md:text-5xl">“{r.short}”</blockquote>
            <figcaption className="mt-6 text-sm uppercase tracking-[0.16em] text-muted">{r.name}{r.car ? ` · ${r.car}` : ""}</figcaption>
          </motion.figure>
        </AnimatePresence>
      </div>
      <div className="mt-8 flex gap-2">
        {REVIEWS.map((x, n) => (
          <button key={x.name} onClick={() => setI(n)} aria-label={`Review from ${x.name}`}
            className={`h-1.5 rounded-full transition-all ${n === i ? "w-12 bg-accent" : "w-6 bg-line hover:bg-muted"}`} />
        ))}
      </div>
    </section>
  );
}
