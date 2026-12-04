"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { GarageIcon } from "@/components/shared/icons";
import { useShortlist } from "@/lib/hooks";
import { PriceSwitch, useGarage } from "./store";

const NAV = [
  { href: "/garage/cars/", label: "Shop all" },
  { href: "/garage/cars/?body=suv", label: "SUVs" },
  { href: "/garage/cars/?body=sedan", label: "Sedans" },
  { href: "/garage/cars/?body=hatchback", label: "Hatchbacks" },
  { href: "/garage/cars/?lux=1", label: "Luxury" },
  { href: "/garage/cars/?max=10", label: "Under ₹10 L" },
  { href: "/garage/#makes", label: "Makes" },
  { href: "/garage/sell/", label: "Sell yours" },
];

export function Announcement({ items }: { items: string[] }) {
  const row = [...items, ...items];
  return (
    <div className="overflow-hidden bg-fg py-2 text-[12px] font-medium text-bg" aria-label={items.join(". ")}>
      <div className="marquee flex w-max gap-10 whitespace-nowrap" aria-hidden>
        {[...row, ...row].map((t, i) => <span key={i} className="flex items-center gap-10">{t}<span className="text-accent">●</span></span>)}
      </div>
    </div>
  );
}

export function GarageHeader() {
  const { slugs } = useShortlist();
  const { setDrawer } = useGarage();
  const path = usePathname();
  return (
    <header className="sticky top-0 z-40 border-b border-line bg-bg/90 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-[1320px] items-center gap-4 px-4 md:h-[70px] md:px-8">
        <Link href="/garage/" className="font-display text-[26px] leading-none md:text-[30px]" aria-label="Autobahn Cars, home">
          autobahn<span className="text-accent">.</span>
        </Link>
        <nav className="ml-6 hidden items-center gap-1 text-[14px] font-medium lg:flex" aria-label="Shop">
          {NAV.slice(0, 7).map((n) => (
            <Link key={n.href} href={n.href} className="rounded-full px-3 py-2 transition hover:bg-fg/[0.06]">{n.label}</Link>
          ))}
        </nav>
        <div className="ml-auto flex items-center gap-2">
          <PriceSwitch className="hidden sm:inline-flex" />
          <Link href="/garage/sell/" className="hidden rounded-full px-3 py-2 text-[14px] font-medium hover:bg-fg/[0.06] xl:block">Sell yours</Link>
          <button onClick={() => setDrawer(true)} aria-label={`Your garage, ${slugs.length} ${slugs.length === 1 ? "car" : "cars"}`}
            className="relative inline-flex h-11 items-center gap-2 rounded-full bg-fg pl-3.5 pr-4 text-[14px] font-semibold text-bg transition hover:bg-accent">
            <GarageIcon size={18} /> Garage
            <span className={`grid h-5 min-w-5 place-items-center rounded-full px-1 text-[11px] tnum ${slugs.length ? "bg-accent text-accent-fg" : "bg-bg/20"}`}>{slugs.length}</span>
          </button>
        </div>
      </div>
      {!/\/garage\/cars\//.test(path) && (
        <nav className="no-scrollbar flex gap-2 overflow-x-auto px-4 pb-3 lg:hidden" aria-label="Shop categories">
          <PriceSwitch className="inline-flex sm:hidden" />
          {NAV.map((n) => (
            <Link key={n.href} href={n.href} className="shrink-0 rounded-full border border-line bg-card px-3.5 py-1.5 text-[13px] font-medium">{n.label}</Link>
          ))}
        </nav>
      )}
    </header>
  );
}
