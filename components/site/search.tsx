"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useId, useMemo, useRef, useState } from "react";
import { CarImage } from "@/components/shared/car-bits";
import { SearchIcon, XIcon } from "@/components/shared/icons";
import { brandStats, lakh } from "@/lib/brands";
import { formatKm } from "@/lib/cars";
import { BrandLogo } from "./logos";
import { SITE } from "@/lib/site";
import { parseSearch } from "@/lib/parse-search";
import { QUICK, buyHref } from "@/lib/links";
import { filterCars, sortCars, summary } from "@/lib/query";
import { track } from "@/lib/analytics";


/**
 * Search the stock in plain words ("automatic suv under 20 lakh", "bmw", "7 seater diesel").
 * Results preview as you type; Enter or "See all" opens the list with those filters.
 */
export function SiteSearch({ tone = "light", size = "md", autoFocus, onDone, className = "" }: {
  tone?: "light" | "dark"; size?: "md" | "lg"; autoFocus?: boolean; onDone?: () => void; className?: string;
}) {
  const router = useRouter();
  const id = useId();
  const box = useRef<HTMLDivElement>(null);
  const [text, setText] = useState("");
  const [open, setOpen] = useState(false);
  const [hi, setHi] = useState(-1);

  const { filters } = useMemo(() => parseSearch(text), [text]);
  const results = useMemo(() => (text.trim() ? sortCars(filterCars(filters), "new") : []), [text, filters]);
  const makes = useMemo(() => brandStats().slice(0, 6), []);
  const top = results.slice(0, 5);

  useEffect(() => {
    const off = (e: MouseEvent) => { if (!box.current?.contains(e.target as Node)) setOpen(false); };
    document.addEventListener("mousedown", off);
    return () => document.removeEventListener("mousedown", off);
  }, []);

  const go = (href: string) => { setOpen(false); setText(""); onDone?.(); router.push(href); };
  const submit = () => {
    if (text.trim()) track("search", { search_term: text.trim().slice(0, 80) });
    if (hi >= 0 && top[hi]) return go(`/buy/${top[hi].slug}/`);
    go(buyHref(text.trim() ? filters : {}));
  };

  const dark = tone === "dark";
  return (
    <div ref={box} className={`relative ${className}`}>
      <form role="search" onSubmit={(e) => { e.preventDefault(); submit(); }}
        className={`flex items-center gap-2.5 rounded-full border transition ${size === "lg" ? "h-14 px-5" : "h-11 px-4"} ${dark ? "border-white/20 bg-white/10 text-white backdrop-blur-md focus-within:border-white/50" : "border-line bg-soft focus-within:border-fg focus-within:bg-card"}`}>
        <SearchIcon size={size === "lg" ? 20 : 17} className={dark ? "text-white/60" : "text-muted"} />
        <input
          value={text} autoFocus={autoFocus}
          onChange={(e) => { setText(e.target.value); setOpen(true); setHi(-1); }}
          onFocus={() => setOpen(true)}
          onKeyDown={(e) => {
            if (e.key === "ArrowDown") { e.preventDefault(); setHi((h) => Math.min(top.length - 1, h + 1)); }
            if (e.key === "ArrowUp") { e.preventDefault(); setHi((h) => Math.max(-1, h - 1)); }
            if (e.key === "Escape") setOpen(false);
          }}
          role="combobox" aria-expanded={open} aria-controls={id} aria-autocomplete="list" aria-label="Search cars"
          placeholder="Search make, model or budget"
          className={`min-w-0 flex-1 bg-transparent outline-none ${size === "lg" ? "text-[15px] md:text-[17px]" : "text-[14px]"} ${dark ? "placeholder:text-white/55" : "placeholder:text-muted"}`}
        />
        {text && <button type="button" aria-label="Clear" onClick={() => setText("")} className="opacity-60 hover:opacity-100"><XIcon size={16} /></button>}
      </form>

      {open && (
        <div id={id} role="listbox" aria-label="Suggestions"
          className="absolute inset-x-0 top-full z-50 mt-2 max-h-[70vh] overflow-y-auto rounded-2xl border border-line bg-card p-2 text-fg shadow-[0_24px_60px_-20px_rgba(0,0,0,.35)]">
          {!text.trim() ? (
            <div className="p-3">
              <p className="text-[12px] font-semibold text-muted">Popular searches</p>
              <div className="mt-3 flex flex-wrap gap-2">
                {QUICK.map((q) => (
                  <button key={q.label} type="button" onClick={() => go(buyHref(q.f))} className="rounded-full bg-soft px-3 py-1.5 text-[13px] font-medium transition hover:bg-accent hover:text-accent-fg">{q.label}</button>
                ))}
              </div>
              <p className="mt-5 text-[12px] font-semibold text-muted">Brands</p>
              <div className="mt-2 grid grid-cols-3 gap-1.5">
                {makes.map((m) => (
                  <button key={m.brand} type="button" onClick={() => go(buyHref({ brands: [m.brand] }))}
                    className="grid justify-items-center gap-1.5 rounded-xl border border-line px-2 py-3 text-center text-[12px] font-medium transition hover:border-fg">
                    <BrandLogo brand={m.brand} className="h-6 w-auto" />{m.brand}
                  </button>
                ))}
              </div>
            </div>
          ) : results.length ? (
            <>
              <p className="px-3 pb-1 pt-2 text-[12px] font-semibold text-muted">{summary(filters) || "Matches"}</p>
              {top.map((c, i) => (
                <Link key={c.slug} href={`/buy/${c.slug}/`} role="option" aria-selected={hi === i} onClick={() => { setOpen(false); onDone?.(); }}
                  className={`flex items-center gap-3 rounded-xl p-2 ${hi === i ? "bg-fg/[0.06]" : "hover:bg-fg/[0.04]"}`}>
                  <CarImage car={c} className="h-12 w-16 shrink-0 rounded-lg" sizes="64px" />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-[14px] font-medium">{c.year} {c.name}</span>
                    <span className="block truncate text-[12px] text-muted">{c.variant} · {formatKm(c.km)}</span>
                  </span>
                  <span className="text-[15px] font-bold tnum">{lakh(c.price)}</span>
                </Link>
              ))}
              <button type="button" onClick={() => go(buyHref(filters))} className="mt-1 flex w-full items-center justify-between rounded-xl bg-accent px-4 py-3 text-[14px] font-semibold text-accent-fg">
                See all results <span aria-hidden>→</span>
              </button>
            </>
          ) : (
            <div className="p-4 text-[14px]">
              <p>Nothing in stock matches “{text}” right now.</p>
              <p className="mt-1 text-muted">Tell us what you want and we&apos;ll look out for it.</p>
              <a className="mt-3 inline-block underline underline-offset-4" target="_blank" rel="noopener"
                href={`https://wa.me/${SITE.phoneRaw}?text=${encodeURIComponent(`Hi Autobahn Cars, I'm looking for: ${text}`)}`}>Ask on WhatsApp</a>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

