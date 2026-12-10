"use client";

import { AnimatePresence, motion } from "motion/react";
import Link from "next/link";
import { useState } from "react";
import { ArrowRight, BoltIcon, FuelIcon, GearIcon } from "@/components/shared/icons";
import type { Body } from "@/lib/cars";
import { BodyIcon } from "./body-icons";

export type FinderData = {
  budget: { label: string; href: string; img?: string }[];
  body: { body: Body; label: string; href: string }[];
  fuel: { label: string; href: string }[];
  gearbox: { label: string; href: string }[];
};

const TABS = [
  { id: "budget", label: "Budget" },
  { id: "body", label: "Body type" },
  { id: "fuel", label: "Fuel" },
  { id: "gearbox", label: "Gearbox" },
] as const;

/** "Find your dream car" on the home page: four tabs of big tiles, each a link to the filtered list. */
export function FinderTabs({ data }: { data: FinderData }) {
  const [tab, setTab] = useState<(typeof TABS)[number]["id"]>("budget");
  const tile = "surface group flex items-center justify-between gap-4 p-5 transition hover:border-accent hover:bg-soft md:p-6";
  return (
    <div>
      <div role="tablist" aria-label="Find by" className="no-scrollbar -mx-5 flex gap-2 overflow-x-auto px-5 md:mx-0 md:px-0">
        {TABS.map((t) => (
          <button key={t.id} role="tab" aria-selected={tab === t.id} onClick={() => setTab(t.id)}
            className={`h-11 shrink-0 rounded-[var(--btn-radius)] border px-5 text-[14px] font-semibold transition ${tab === t.id ? "border-fg bg-fg text-bg" : "border-line bg-card text-fg/75 hover:border-fg/40 hover:text-fg"}`}>
            {t.label}
          </button>
        ))}
      </div>
      <AnimatePresence mode="wait">
        <motion.div key={tab} role="tabpanel" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }} transition={{ duration: 0.25 }}
          className={`mt-6 grid gap-3 md:gap-4 ${tab === "budget" ? "sm:grid-cols-2 lg:grid-cols-3" : "grid-cols-2 lg:grid-cols-4"}`}>
          {tab === "budget" && data.budget.map((b) => (
            <Link key={b.label} href={b.href} className={tile}>
              <span>
                <span className="block text-[18px] font-bold tracking-[-0.01em]">{b.label}</span>
                <span className="mt-1 inline-flex items-center gap-1 text-[13px] font-semibold text-muted transition group-hover:text-accent">Explore <ArrowRight size={14} /></span>
              </span>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              {b.img && <img src={b.img} alt="" loading="lazy" className="h-16 w-24 shrink-0 rounded-xl object-cover md:h-[72px] md:w-28" />}
            </Link>
          ))}
          {tab === "body" && data.body.map((b) => (
            <Link key={b.body} href={b.href} className={`${tile} flex-col !items-start !justify-start`}>
              <BodyIcon body={b.body} className="h-10 text-muted transition group-hover:text-accent md:h-12" />
              <span className="flex w-full items-center justify-between text-[17px] font-bold">{b.label}<ArrowRight size={16} className="text-muted group-hover:text-accent" /></span>
            </Link>
          ))}
          {tab === "fuel" && data.fuel.map((f) => (
            <Link key={f.label} href={f.href} className={`${tile} flex-col !items-start !justify-start`}>
              {f.label === "Electric" ? <BoltIcon size={30} className="text-muted group-hover:text-accent" /> : <FuelIcon size={30} className="text-muted group-hover:text-accent" />}
              <span className="flex w-full items-center justify-between text-[17px] font-bold">{f.label}<ArrowRight size={16} className="text-muted group-hover:text-accent" /></span>
            </Link>
          ))}
          {tab === "gearbox" && data.gearbox.map((g) => (
            <Link key={g.label} href={g.href} className={`${tile} flex-col !items-start !justify-start`}>
              <GearIcon size={30} className="text-muted group-hover:text-accent" />
              <span className="flex w-full items-center justify-between text-[17px] font-bold">{g.label}<ArrowRight size={16} className="text-muted group-hover:text-accent" /></span>
            </Link>
          ))}
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
