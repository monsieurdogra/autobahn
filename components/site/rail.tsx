"use client";

import { useRef } from "react";
import { ArrowLeft, ArrowRight } from "@/components/shared/icons";
import type { Car } from "@/lib/cars";
import { SiteCard } from "./card";
import { SectionHead, ViewAll } from "./ui";

/** A titled row of cars: swipe on phones, arrows on desktop. */
export function CarRail({ cars, title, href = "/buy/" }: { cars: Car[]; title: string; href?: string }) {
  const track = useRef<HTMLDivElement>(null);
  const nudge = (dir: number) => track.current?.scrollBy({ left: dir * track.current.clientWidth * 0.8, behavior: "smooth" });
  const arrow = "grid h-11 w-11 place-items-center rounded-full border border-line bg-card transition hover:border-fg";
  return (
    <div>
      <SectionHead title={title}>
        <div className="flex items-center gap-4">
          <ViewAll href={href} />
          <div className="hidden gap-2 md:flex">
            <button onClick={() => nudge(-1)} aria-label="Scroll back" className={arrow}><ArrowLeft size={18} /></button>
            <button onClick={() => nudge(1)} aria-label="Scroll on" className={arrow}><ArrowRight size={18} /></button>
          </div>
        </div>
      </SectionHead>
      <div ref={track} className="no-scrollbar -mx-5 mt-8 flex snap-x snap-mandatory scroll-px-5 gap-4 overflow-x-auto px-5 pb-6 pt-1 md:-mx-10 md:mt-10 md:scroll-px-10 md:gap-5 md:px-10">
        {cars.map((c) => (
          <SiteCard key={c.slug} car={c} className="w-[78vw] shrink-0 snap-start sm:w-[46vw] md:w-[31vw] xl:w-[300px]" sizes="(min-width: 1280px) 300px, (min-width: 768px) 31vw, 78vw" />
        ))}
      </div>
    </div>
  );
}
