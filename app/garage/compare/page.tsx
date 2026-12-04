"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { CompareTable } from "@/components/shared/compare";
import { WhatsAppIcon } from "@/components/shared/icons";
import { type Car, cars } from "@/lib/cars";
import { useShortlist } from "@/lib/hooks";
import { waShortlist } from "@/lib/site";

export default function GarageCompare() {
  const { slugs, remove } = useShortlist();
  const [ready, setReady] = useState(false);
  useEffect(() => setReady(true), []);
  const list = slugs.map((s) => cars.find((c) => c.slug === s)).filter(Boolean) as Car[];
  if (!ready) return <main className="min-h-[60vh]" />;
  return (
    <main className="mx-auto max-w-[1320px] px-4 pt-8 md:px-8 md:pt-12">
      <h1 className="font-display text-[44px] leading-none md:text-[64px]">Side by side</h1>
      {list.length < 2 ? (
        <div className="mt-6 max-w-md">
          <p className="text-muted">Park at least two cars in your garage to compare them. Tap + on any car.</p>
          <Link href="/garage/cars/" className="mt-6 inline-flex h-12 items-center rounded-full bg-fg px-6 text-sm font-semibold text-bg">Shop all cars</Link>
        </div>
      ) : (
        <>
          <p className="mt-3 text-muted">The better figure in each row is ticked.</p>
          <div className="mt-8 rounded-[22px] bg-card p-4 md:p-6"><CompareTable list={list} base="/garage" onRemove={remove} win="text-accent" /></div>
          <a href={waShortlist(list, "/garage")} target="_blank" rel="noopener" className="mt-6 inline-flex h-14 items-center gap-2 rounded-full bg-wa px-6 text-[15px] font-semibold text-white">
            <WhatsAppIcon size={18} /> Ask about these {list.length} on WhatsApp
          </a>
        </>
      )}
    </main>
  );
}
