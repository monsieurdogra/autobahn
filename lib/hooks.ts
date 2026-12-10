"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useCallback, useEffect, useMemo, useState } from "react";
import { type Filters, filterCars, parseFilters, toSearch } from "./query";

/** Filters read from and written to the URL, so every view is a shareable link. */
export function useFilters() {
  const sp = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();
  const filters = useMemo(() => parseFilters(new URLSearchParams(sp.toString())), [sp]);
  const results = useMemo(() => filterCars(filters), [filters]);
  const setFilters = useCallback(
    (f: Filters, opts: { path?: string; push?: boolean } = {}) => {
      const href = (opts.path ?? pathname) + toSearch(f);
      if (opts.push || (opts.path && opts.path !== pathname)) router.push(href, { scroll: !!opts.path && opts.path !== pathname });
      else router.replace(href, { scroll: false });
    },
    [pathname, router],
  );
  return { filters, results, setFilters };
}

export function useScrolled(px = 24) {
  const [s, set] = useState(false);
  useEffect(() => {
    const on = () => set(window.scrollY > px);
    on();
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, [px]);
  return s;
}
