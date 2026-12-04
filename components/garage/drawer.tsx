"use client";

import { AnimatePresence, motion } from "motion/react";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { CarImage } from "@/components/shared/car-bits";
import { ArrowLeft, ArrowRight, CompareIcon, WhatsAppIcon, XIcon } from "@/components/shared/icons";
import { type Car, cars, formatKm } from "@/lib/cars";
import { useShortlist } from "@/lib/hooks";
import { waShortlist, waViewing } from "@/lib/site";
import { Price, useGarage } from "./store";

const TIMES = ["11 am", "1 pm", "4 pm", "6 pm"];

/** The garage: like a cart, but "checkout" books a viewing on WhatsApp. */
export function GarageDrawer() {
  const { drawer, setDrawer } = useGarage();
  const { slugs, remove } = useShortlist();
  const list = slugs.map((s) => cars.find((c) => c.slug === s)).filter(Boolean) as Car[];
  const [step, setStep] = useState<"list" | "book">("list");
  const [day, setDay] = useState(0);
  const [time, setTime] = useState(TIMES[0]);
  const [name, setName] = useState("");
  const days = useMemo(() => {
    if (!drawer) return [];
    const out: { label: string; long: string }[] = [];
    for (let i = 0; i < 7; i++) {
      const d = new Date(); d.setDate(d.getDate() + i);
      out.push({
        label: i === 0 ? "Today" : i === 1 ? "Tomorrow" : d.toLocaleDateString("en-IN", { weekday: "short", day: "numeric" }),
        long: d.toLocaleDateString("en-IN", { weekday: "long", day: "numeric", month: "long" }),
      });
    }
    return out;
  }, [drawer]);

  useEffect(() => { if (!drawer) setStep("list"); }, [drawer]);
  useEffect(() => {
    const k = (e: KeyboardEvent) => e.key === "Escape" && setDrawer(false);
    window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
  }, [setDrawer]);

  return (
    <AnimatePresence>
      {drawer && (
        <>
          <motion.div className="fixed inset-0 z-[60] bg-black/40" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setDrawer(false)} />
          <motion.aside role="dialog" aria-modal aria-label="Your garage"
            className="fixed inset-y-0 right-0 z-[61] flex w-full max-w-md flex-col bg-bg shadow-2xl"
            initial={{ x: "100%" }} animate={{ x: 0 }} exit={{ x: "100%" }} transition={{ type: "spring", stiffness: 320, damping: 34 }}>
            <div className="flex items-center justify-between border-b border-line px-5 py-4">
              {step === "book" ? (
                <button onClick={() => setStep("list")} className="inline-flex items-center gap-2 text-sm font-semibold"><ArrowLeft size={16} /> Your garage</button>
              ) : (
                <p className="font-display text-2xl">Your garage <span className="text-muted tnum">{list.length}</span></p>
              )}
              <button onClick={() => setDrawer(false)} aria-label="Close" className="grid h-10 w-10 place-items-center rounded-full hover:bg-fg/5"><XIcon size={20} /></button>
            </div>

            {!list.length ? (
              <div className="flex flex-1 flex-col items-center justify-center px-8 text-center">
                <p className="font-display text-3xl">Nothing parked yet.</p>
                <p className="mt-3 text-muted">Tap <span className="font-semibold text-fg">+</span> on any car to park it here. Then compare them, or book one viewing for all of them.</p>
                <Link href="/garage/cars/" onClick={() => setDrawer(false)} className="mt-6 rounded-full bg-fg px-6 py-3.5 text-sm font-semibold text-bg">Shop all cars</Link>
              </div>
            ) : step === "list" ? (
              <>
                <ul className="flex-1 divide-y divide-line overflow-y-auto px-5">
                  {list.map((c) => (
                    <li key={c.slug} className="flex gap-4 py-4">
                      <Link href={`/garage/cars/${c.slug}/`} onClick={() => setDrawer(false)} className="shrink-0">
                        <CarImage car={c} className="aspect-[4/3] w-28 rounded-xl" sizes="112px" />
                      </Link>
                      <div className="min-w-0 flex-1">
                        <p className="truncate font-semibold">{c.year} {c.name}</p>
                        <p className="truncate text-[13px] text-muted">{formatKm(c.km)} · {c.fuel} · {c.transmission}</p>
                        <Price price={c.price} className="mt-1 block font-semibold" sub={false} />
                      </div>
                      <button onClick={() => remove(c.slug)} aria-label={`Remove ${c.name}`} className="grid h-8 w-8 shrink-0 place-items-center rounded-full text-muted hover:bg-fg/5 hover:text-fg"><XIcon size={16} /></button>
                    </li>
                  ))}
                </ul>
                <div className="grid gap-2 border-t border-line p-5">
                  <button onClick={() => setStep("book")} className="flex h-14 items-center justify-center gap-2 rounded-full bg-fg text-[15px] font-semibold text-bg transition hover:bg-accent">
                    Book a viewing <ArrowRight size={18} />
                  </button>
                  <div className="grid grid-cols-2 gap-2">
                    <Link href="/garage/compare/" onClick={() => setDrawer(false)}
                      className={`flex h-12 items-center justify-center gap-2 rounded-full border border-line text-sm font-semibold ${list.length < 2 ? "pointer-events-none opacity-40" : "hover:border-fg"}`}>
                      <CompareIcon size={16} /> Compare
                    </Link>
                    <a href={waShortlist(list, "/garage")} target="_blank" rel="noopener" className="flex h-12 items-center justify-center gap-2 rounded-full border border-line text-sm font-semibold hover:border-fg">
                      <WhatsAppIcon size={16} /> Send list
                    </a>
                  </div>
                </div>
              </>
            ) : (
              <>
                <div className="flex-1 overflow-y-auto px-5 py-6">
                  <p className="font-display text-3xl leading-tight">When can you come in?</p>
                  <p className="mt-2 text-sm text-muted">We&apos;ll have {list.length === 1 ? "the car" : `all ${list.length} cars`} out and ready. BTM Layout, open every day.</p>
                  <p className="mt-6 text-[12px] font-semibold uppercase tracking-[0.14em] text-muted">Day</p>
                  <div className="no-scrollbar -mx-5 mt-2 flex gap-2 overflow-x-auto px-5">
                    {days.map((d, i) => (
                      <button key={d.long} onClick={() => setDay(i)} className={`shrink-0 rounded-2xl border px-4 py-3 text-sm font-semibold transition ${day === i ? "border-fg bg-fg text-bg" : "border-line bg-card hover:border-fg"}`}>{d.label}</button>
                    ))}
                  </div>
                  <p className="mt-6 text-[12px] font-semibold uppercase tracking-[0.14em] text-muted">Time</p>
                  <div className="mt-2 grid grid-cols-4 gap-2">
                    {TIMES.map((t) => (
                      <button key={t} onClick={() => setTime(t)} className={`rounded-2xl border py-3 text-sm font-semibold transition ${time === t ? "border-fg bg-fg text-bg" : "border-line bg-card hover:border-fg"}`}>{t}</button>
                    ))}
                  </div>
                  <label className="mt-6 block text-[12px] font-semibold uppercase tracking-[0.14em] text-muted">Your name <span className="normal-case tracking-normal">(optional)</span>
                    <input value={name} onChange={(e) => setName(e.target.value)} className="mt-2 h-12 w-full rounded-2xl border border-line bg-card px-4 text-[15px] font-normal normal-case tracking-normal text-fg outline-none focus:border-fg" />
                  </label>
                </div>
                <div className="border-t border-line p-5">
                  <a href={days[day] ? waViewing(list, "/garage", `${days[day].long}, around ${time}`, name.trim() || undefined) : "#"} target="_blank" rel="noopener"
                    className="flex h-14 items-center justify-center gap-2 rounded-full bg-wa text-[15px] font-semibold text-white">
                    <WhatsAppIcon size={18} /> Confirm on WhatsApp
                  </a>
                  <p className="mt-2 text-center text-[12px] text-muted">Opens WhatsApp with your cars, day and time filled in.</p>
                </div>
              </>
            )}
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}
