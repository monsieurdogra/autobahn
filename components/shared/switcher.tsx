"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";

export const DIRS = [
  { id: "home-1", n: "1", name: "Lights on" },
  { id: "home-2", n: "2", name: "Search first" },
  { id: "night", n: "3", name: "Night Drive" },
] as const;
export type Dir = (typeof DIRS)[number]["id"];

/** Where a direction's equivalent of the current page lives. Car pages map onto car pages. */
function target(id: Dir, path: string) {
  const car = path.match(/^\/(?:buy|night\/cars|garage\/cars)\/([^/]+)\/?$/)?.[1];
  const list = /^\/(?:buy|night\/cars|garage\/cars)\/?$/.test(path);
  const sell = /^\/(?:night\/|garage\/)?sell\/?$/.test(path);
  if (id.startsWith("home")) return car ? `/buy/${car}/` : list ? "/buy/" : sell ? "/sell/" : `/${id}/`;
  return car ? `/${id}/cars/${car}/` : list ? `/${id}/cars/` : sell ? `/${id}/sell/` : `/${id}/`;
}

/** Prototype-only: jump between the three options. */
export function Switcher() {
  const path = usePathname();
  const [open, setOpen] = useState(false); // collapsed on phones so it doesn't cover the page
  if (process.env.NEXT_PUBLIC_PROTOTYPE === "0") return null;
  const current = DIRS.find((d) => path.startsWith(`/${d.id}`));
  return (
    <nav aria-label="Prototype directions"
      className="fixed bottom-24 left-3 z-50 flex items-center gap-1 rounded-full border border-black/10 bg-white/90 p-1 font-[system-ui] text-[12px] text-neutral-800 shadow-lg backdrop-blur md:bottom-4 md:left-4">
      <button onClick={() => setOpen(!open)} aria-expanded={open} aria-label={`${current?.n ?? "•"}: switch direction`}
        className={`h-8 min-w-8 rounded-full bg-neutral-900 px-2.5 font-semibold text-white md:hidden ${open ? "hidden" : ""}`}>
        {current?.n ?? "•"}
      </button>
      <div className={`${open ? "flex" : "hidden"} items-center gap-0.5 md:flex`}>
        <Link href="/" className="rounded-full px-2.5 py-1.5 text-neutral-500 hover:text-neutral-900" title="All options">⌂</Link>
        {DIRS.map((d) => (
          <Link key={d.id} href={target(d.id, path)} title={d.name}
            className={`rounded-full px-3 py-1.5 transition ${d.id === current?.id ? "bg-neutral-900 text-white" : "hover:bg-neutral-100"}`}>
            {d.id === "night" ? "Night Drive" : `Home ${d.n}`}
          </Link>
        ))}
      </div>
    </nav>
  );
}
