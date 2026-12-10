"use client";

import { AnimatePresence, motion } from "motion/react";
import { useEffect, useId, useState } from "react";
import { track } from "@/lib/analytics";
import { HONEYPOT, phoneOk, sendLead } from "@/lib/leads";
import { CheckIcon, WhatsAppIcon, XIcon } from "./icons";

const SLOTS = ["Morning (10 am – 12 pm)", "Afternoon (12 – 4 pm)", "Evening (4 – 8 pm)"];
const today = () => new Date(Date.now() + 5.5 * 3600e3).toISOString().slice(0, 10); // India date

/**
 * "Test drive" on a car page: a small form (name, mobile, day, time of day) that lands in the dashboard's
 * Test drives. With no backend (local builds) it opens WhatsApp with the request instead.
 */
export function TestDriveButton({ slug, title, waHref, className = "", children }: {
  slug: string; title: string; waHref: string; className?: string; children: React.ReactNode;
}) {
  const [open, setOpen] = useState(false);
  const [f, setF] = useState({ name: "", phone: "", day: "", slot: SLOTS[0] });
  const [bot, setBot] = useState("");
  const [s, setS] = useState<{ s: "idle" | "sending" | "sent"; err?: string }>({ s: "idle" });
  const id = useId();
  useEffect(() => {
    if (!open) return;
    const esc = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("keydown", esc);
    return () => document.removeEventListener("keydown", esc);
  }, [open]);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!f.name.trim() || !phoneOk(f.phone)) return setS({ s: "idle", err: "Add your name and a 10-digit mobile number." });
    setS({ s: "sending" });
    const when = f.day ? `${new Date(`${f.day}T12:00:00`).toLocaleDateString("en-IN", { weekday: "short", day: "numeric", month: "short" })} · ${f.slot}` : f.slot;
    const r = await sendLead("drive", { name: f.name, phone: f.phone, vehicle: title, slug, preferred: when }, bot);
    track("test_drive_request", { car: slug });
    if (r.ok) return setS({ s: "sent" });
    if (r.offline) { window.open(waHref, "_blank", "noopener"); setOpen(false); return setS({ s: "idle" }); }
    setS({ s: "idle", err: r.error });
  }

  const label = "mb-1.5 block text-[13px] font-semibold text-muted";
  return (
    <>
      <button type="button" onClick={() => setOpen(true)} className={className}>{children}</button>
      <AnimatePresence>
        {open && (
          <motion.div className="fixed inset-0 z-[70] grid place-items-end bg-black/60 p-0 sm:place-items-center sm:p-6" onClick={() => setOpen(false)}
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <motion.div role="dialog" aria-modal="true" aria-labelledby={id} onClick={(e) => e.stopPropagation()}
              className="relative w-full max-w-md rounded-t-[24px] border border-line bg-bg p-6 pb-[max(env(safe-area-inset-bottom),24px)] text-fg sm:rounded-[24px]"
              initial={{ y: 40 }} animate={{ y: 0 }} exit={{ y: 40 }} transition={{ type: "spring", damping: 30, stiffness: 340 }}>
              <button onClick={() => setOpen(false)} aria-label="Close" className="absolute right-4 top-4 grid h-9 w-9 place-items-center rounded-full border border-line"><XIcon size={16} /></button>
              {s.s === "sent" ? (
                <div className="py-6 text-center">
                  <span className="mx-auto grid h-12 w-12 place-items-center rounded-full bg-emerald-500/15 text-emerald-500"><CheckIcon size={22} /></span>
                  <p className="mt-4 text-[20px] font-bold">Request sent</p>
                  <p className="mt-2 text-[15px] text-muted">We&apos;ll call you to confirm the time.</p>
                  <button onClick={() => setOpen(false)} className="ink-btn mt-6 h-12 w-full">Done</button>
                </div>
              ) : (
                <form onSubmit={submit} noValidate className="relative grid gap-4">
                  <div className="pr-10">
                    <h2 id={id} className="text-[22px] font-bold">Book a test drive</h2>
                    <p className="mt-1 text-[14px] text-muted">{title}</p>
                  </div>
                  <input {...HONEYPOT} value={bot} onChange={(e) => setBot(e.target.value)} />
                  <label><span className={label}>Your name</span><input autoComplete="name" value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} className="field" /></label>
                  <label><span className={label}>Mobile number</span><input type="tel" inputMode="tel" autoComplete="tel" value={f.phone} onChange={(e) => setF({ ...f, phone: e.target.value })} className="field" /></label>
                  <div className="grid gap-3 sm:grid-cols-2">
                    <label><span className={label}>Day</span><input type="date" min={today()} value={f.day} onChange={(e) => setF({ ...f, day: e.target.value })} className="field" /></label>
                    <label><span className={label}>Time</span>
                      <select value={f.slot} onChange={(e) => setF({ ...f, slot: e.target.value })} className="field appearance-none">{SLOTS.map((x) => <option key={x}>{x}</option>)}</select>
                    </label>
                  </div>
                  {s.err && <p role="alert" className="text-[13px] font-semibold text-accent">{s.err}</p>}
                  <button disabled={s.s === "sending"} className="ink-btn h-12 w-full">{s.s === "sending" ? "Sending…" : "Book"}</button>
                  <a href={waHref} target="_blank" rel="noopener" className="flex items-center justify-center gap-1.5 text-[13px] font-semibold text-muted hover:text-fg"><WhatsAppIcon size={14} /> Or ask on WhatsApp</a>
                </form>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
