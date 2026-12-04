"use client";

import Link from "next/link";
import { useRef } from "react";
import type { Car } from "@/lib/cars";
import { BCard } from "./card";

/** Horizontal rail: swipe on touch, drag or shift-scroll with a mouse, arrows on desktop. Snaps to each car. */
export function BRail({ cars, title, href }: { cars: Car[]; title: string; href?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const drag = useRef({ down: false, x: 0, left: 0, moved: false });
  const by = (dir: number) => ref.current?.scrollBy({ left: dir * ref.current.clientWidth * 0.8, behavior: "smooth" });

  return (
    <section>
      <div className="mx-auto flex max-w-[1400px] items-end justify-between gap-6 px-5 md:px-10">
        <div>
          <h2 className="font-display text-4xl leading-[0.9] md:text-6xl">{title}</h2>
        </div>
        <div className="flex items-center gap-2">
          {href && <Link href={href} className="mr-2 shrink-0 text-sm font-bold uppercase tracking-[0.14em] transition hover:text-accent">View all →</Link>}
          <div className="hidden gap-2 md:flex">
          <button onClick={() => by(-1)} aria-label="Scroll left" className="grid h-12 w-12 place-items-center rounded-full border border-line transition hover:border-accent hover:text-accent">←</button>
          <button onClick={() => by(1)} aria-label="Scroll right" className="grid h-12 w-12 place-items-center rounded-full border border-line transition hover:border-accent hover:text-accent">→</button>
          </div>
        </div>
      </div>
      <div
        ref={ref}
        className="no-scrollbar mt-10 flex snap-x snap-mandatory gap-5 overflow-x-auto scroll-px-5 px-5 md:scroll-px-10 md:px-10 [&.dragging]:cursor-grabbing [&.dragging]:snap-none"
        onPointerDown={(e) => {
          if (e.pointerType !== "mouse" || !ref.current) return;
          drag.current = { down: true, x: e.clientX, left: ref.current.scrollLeft, moved: false };
        }}
        onPointerMove={(e) => {
          const d = drag.current;
          if (!d.down || !ref.current) return;
          const dx = e.clientX - d.x;
          if (Math.abs(dx) > 5) { d.moved = true; ref.current.classList.add("dragging"); }
          ref.current.scrollLeft = d.left - dx;
        }}
        onPointerUp={() => { drag.current.down = false; ref.current?.classList.remove("dragging"); }}
        onPointerLeave={() => { drag.current.down = false; ref.current?.classList.remove("dragging"); }}
        onClickCapture={(e) => { if (drag.current.moved) { e.preventDefault(); e.stopPropagation(); drag.current.moved = false; } }}
        onDragStart={(e) => e.preventDefault()}
      >
        {cars.map((c) => (
          <BCard key={c.slug} car={c} size="lg" className="w-[82vw] shrink-0 snap-start select-none sm:w-[46vw] lg:w-[30vw] xl:w-[26vw]" />
        ))}
      </div>
    </section>
  );
}
