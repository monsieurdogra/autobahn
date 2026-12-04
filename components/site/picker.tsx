"use client";

import { AnimatePresence, motion } from "motion/react";
import { useEffect, useMemo, useState } from "react";
import { createPortal } from "react-dom";
import { CarImage } from "@/components/shared/car-bits";
import { SearchIcon, XIcon } from "@/components/shared/icons";
import { lakh } from "@/lib/brands";
import { type Car, cars } from "@/lib/cars";
import { filterCars } from "@/lib/query";
import { parseSearch } from "@/lib/parse-search";

/** Choose a car from stock: type a make, model or "suv under 20 lakh". */
export function CarPicker({ open, onClose, onPick, exclude = [], title = "Choose a car" }: {
  open: boolean; onClose: () => void; onPick: (c: Car) => void; exclude?: string[]; title?: string;
}) {
  const [q, setQ] = useState("");
  useEffect(() => { if (!open) setQ(""); }, [open]);
  useEffect(() => {
    const k = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    if (open) window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
  }, [open, onClose]);
  const list = useMemo(() => {
    const base = q.trim() ? filterCars(parseSearch(q).filters) : [...cars].sort((a, b) => a.brand.localeCompare(b.brand) || b.price - a.price);
    return base.filter((c) => !exclude.includes(c.slug)).slice(0, 60);
  }, [q, exclude]);

  const ui = (
    <AnimatePresence>
      {open && (
        <>
          <motion.div className="fixed inset-0 z-[70] bg-black/50" onClick={onClose} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} />
          <motion.div role="dialog" aria-modal="true" aria-label={title}
            className="fixed inset-x-0 bottom-0 z-[71] flex max-h-[86svh] flex-col rounded-t-[22px] bg-bg text-fg md:inset-x-auto md:left-1/2 md:top-1/2 md:bottom-auto md:h-[640px] md:w-[560px] md:-translate-x-1/2 md:-translate-y-1/2 md:rounded-[22px]"
            initial={{ opacity: 0, y: 40 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 40 }} transition={{ type: "spring", damping: 30, stiffness: 320 }}>
            <div className="flex items-center justify-between px-5 pt-5">
              <p className="font-display text-[22px] leading-none">{title}</p>
              <button onClick={onClose} aria-label="Close" className="grid h-9 w-9 place-items-center rounded-full border border-line"><XIcon size={16} /></button>
            </div>
            <label className="mx-5 mt-4 flex h-12 items-center gap-2 rounded-full border border-line bg-card px-4 focus-within:border-fg">
              <SearchIcon size={17} className="text-muted" />
              <input autoFocus value={q} onChange={(e) => setQ(e.target.value)} placeholder="Make, model, or “sedan under 30 lakh”" aria-label="Search cars to compare" className="min-w-0 flex-1 bg-transparent text-[15px] outline-none" />
            </label>
            <ul className="mt-3 flex-1 overflow-y-auto px-3 pb-5">
              {list.map((c) => (
                <li key={c.slug}>
                  <button onClick={() => onPick(c)} className="flex w-full items-center gap-3 rounded-xl p-2 text-left hover:bg-soft">
                    <CarImage car={c} className="h-12 w-16 shrink-0 rounded-lg" sizes="64px" />
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-[14px] font-medium">{c.year} {c.name}</span>
                      <span className="block truncate text-[12px] text-muted">{c.variant} · {c.fuel} · {c.transmission}</span>
                    </span>
                    <span className="text-[15px] font-bold tnum">{lakh(c.price)}</span>
                  </button>
                </li>
              ))}
              {!list.length && <li className="p-4 text-[14px] text-muted">No car in stock matches that.</li>}
            </ul>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
  // Rendered at the page root so it takes the home's own colours, not those of a dark band it was opened from.
  const root = typeof document === "undefined" ? null : document.querySelector(".theme-site");
  return root ? createPortal(ui, root) : ui;
}
