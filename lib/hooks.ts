"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useCallback, useEffect, useMemo, useState, useSyncExternalStore } from "react";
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

// ---------- shortlist (saved on this device) ----------
const KEY = "autobahn-shortlist";
const EVT = "autobahn-shortlist";
const read = (): string[] => {
  try { return JSON.parse(localStorage.getItem(KEY) ?? "[]"); } catch { return []; }
};
let cache: string[] | null = null;
const snapshot = () => (cache ??= read());
const subscribe = (cb: () => void) => {
  const on = () => { cache = read(); cb(); };
  window.addEventListener(EVT, on);
  window.addEventListener("storage", on);
  return () => { window.removeEventListener(EVT, on); window.removeEventListener("storage", on); };
};
const EMPTY: string[] = [];

export function useShortlist() {
  const slugs = useSyncExternalStore(subscribe, snapshot, () => EMPTY);
  const write = (next: string[]) => {
    localStorage.setItem(KEY, JSON.stringify(next));
    window.dispatchEvent(new Event(EVT));
  };
  return {
    slugs,
    has: (s: string) => slugs.includes(s),
    toggle: (s: string) => write(slugs.includes(s) ? slugs.filter((x) => x !== s) : [...slugs, s]),
    remove: (s: string) => write(slugs.filter((x) => x !== s)),
    clear: () => write([]),
  };
}

// ---------- "back to your results" ----------
/** Call on a list page so car pages can link back to the exact filtered view. */
export function useRememberList(key: string) {
  const sp = useSearchParams();
  const pathname = usePathname();
  useEffect(() => {
    sessionStorage.setItem(`list-${key}`, pathname + (sp.toString() ? `?${sp}` : ""));
  }, [key, pathname, sp]);
}
export function useBackHref(key: string, fallback: string) {
  const [href, setHref] = useState(fallback);
  useEffect(() => {
    const v = sessionStorage.getItem(`list-${key}`);
    if (v) setHref(v);
  }, [key]);
  return href;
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
