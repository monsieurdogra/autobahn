"use client";

import { AnimatePresence, motion } from "motion/react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import {
  ArrowRight, ChevronDown, CompareIcon, FileCheckIcon, KeyIcon, MenuIcon, PhoneIcon, PinIcon, SearchIcon, ShieldCheckIcon, WalletIcon, WhatsAppIcon, XIcon,
} from "@/components/shared/icons";
import { useScrolled } from "@/lib/hooks";
import { SITE, tel, waGeneral } from "@/lib/site";
import { QUICK, buyHref } from "@/lib/links";
import { SiteSearch } from "./search";

type NavLink = { href: string; label: string; note?: string; icon?: (p: { size?: number; className?: string }) => React.ReactNode };
export type NavItem = NavLink | { label: string; items: NavLink[] };

export const NAV: NavItem[] = [
  { href: "/buy/", label: "Buy" },
  { href: "/sell/", label: "Sell" },
  {
    label: "Resources",
    items: [
      { href: "/compare/", label: "Compare", note: "Pick cars and see them side by side", icon: CompareIcon },
      { href: "/finance/", label: "Finance", note: "Check your EMI and ask about a loan", icon: WalletIcon },
      { href: "/finance/eligibility/", label: "Loan eligibility", note: "See how much you could borrow", icon: FileCheckIcon },
    ],
  },
  {
    label: "About",
    items: [
      { href: "/about/", label: "Our story", note: "Who we are and how we work", icon: KeyIcon },
      { href: "/inspection/", label: "Inspection process", note: "The checks every car passes before it's listed", icon: ShieldCheckIcon },
      { href: "/visit/", label: "Visit us", note: `${SITE.addressShort} · ${SITE.hours}`, icon: PinIcon },
    ],
  },
];

/** The showroom's own logo (public/brand/logo.png): the red square with the road. */
export function Logo({ className = "h-12 w-12" }: { className?: string }) {
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img src="/brand/logo-160.webp" alt="Autobahn Cars" width={160} height={160} className={`block rounded-[3px] object-contain ${className}`} />
  );
}

/**
 * The name beside the logo, as on the showroom's own lockup: "autobahn", a thin rule in the logo's maroon, and
 * "CARS & WHEELS" spaced out in the same maroon. Decorative: the link around it carries the name.
 */
export function Wordmark({ large = false }: { large?: boolean }) {
  return (
    <span aria-hidden className="inline-flex flex-col">
      <span className={`font-bold leading-none tracking-[-0.02em] ${large ? "text-[30px]" : "text-[21px] md:text-[25px]"}`}>autobahn</span>
      <span className={`border-t border-[#7a1a1c] font-semibold uppercase leading-none text-[#8e1d20] ${large ? "mt-2 pt-2 text-[12.5px] tracking-[0.3em]" : "mt-1.5 pt-1.5 text-[9.5px] tracking-[0.28em] md:text-[11px]"}`}>
        Cars &amp; Wheels
      </span>
    </span>
  );
}

const isOn = (path: string, href: string) => path.startsWith(href);

/** A top-level menu with a small panel: opens on hover or click, closes on Escape or a click elsewhere. */
function NavMenu({ label, items, path, overlay }: { label: string; items: NavLink[]; path: string; overlay: boolean }) {
  const [open, setOpen] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const hovered = useRef(false); // opened by the mouse just now: a click then keeps it open instead of closing it
  const active = items.some((i) => isOn(path, i.href));
  useEffect(() => setOpen(false), [path]);
  useEffect(() => {
    if (!open) return;
    const away = (e: PointerEvent) => { if (!box.current?.contains(e.target as Node)) setOpen(false); };
    const esc = (e: KeyboardEvent) => { if (e.key === "Escape") setOpen(false); };
    document.addEventListener("pointerdown", away);
    document.addEventListener("keydown", esc);
    return () => { document.removeEventListener("pointerdown", away); document.removeEventListener("keydown", esc); };
  }, [open]);
  const enter = () => { clearTimeout(timer.current); if (!open) hovered.current = true; setOpen(true); };
  const leave = () => { timer.current = setTimeout(() => { hovered.current = false; setOpen(false); }, 140); };
  const click = () => {
    if (hovered.current) { hovered.current = false; return setOpen(true); }
    setOpen((o) => !o);
  };
  return (
    <div ref={box} className="relative" onPointerEnter={(e) => e.pointerType === "mouse" && enter()} onPointerLeave={(e) => e.pointerType === "mouse" && leave()}
      onBlur={(e) => { if (!box.current?.contains(e.relatedTarget as Node)) setOpen(false); }}>
      <button type="button" aria-expanded={open} onClick={click}
        className={`flex items-center gap-1 transition ${active ? "text-accent" : open ? "opacity-100" : "opacity-75 hover:opacity-100"}`}>
        {label}<ChevronDown size={15} className={`transition ${open ? "rotate-180" : ""}`} />
      </button>
      <AnimatePresence>
        {open && (
          <motion.div initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 6 }} transition={{ duration: 0.16 }}
            className="absolute left-1/2 top-full z-50 w-[340px] -translate-x-1/2 pt-4">
            <ul className={`grid gap-1 rounded-2xl border border-line bg-card p-2 text-fg shadow-[0_24px_60px_-20px_rgba(0,0,0,.55)] ${overlay ? "inv" : ""}`}>
              {items.map((it) => {
                const I = it.icon;
                return (
                  <li key={it.href}>
                    <Link href={it.href} className={`group flex items-start gap-3.5 rounded-xl p-3 transition hover:bg-soft ${path === it.href ? "bg-soft" : ""}`}>
                      {I && <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-accent/15 text-accent"><I size={19} /></span>}
                      <span className="min-w-0">
                        <span className="block text-[15px] font-semibold">{it.label}</span>
                        {it.note && <span className="mt-0.5 block text-[13px] font-normal leading-snug text-muted">{it.note}</span>}
                      </span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export function SiteHeader() {
  const path = usePathname();
  const scrolled = useScrolled(40);
  const [menu, setMenu] = useState(false);
  const [find, setFind] = useState(false);
  useEffect(() => { setMenu(false); setFind(false); }, [path]);

  const overlay = path === "/" && !scrolled; // sits on the dark headlight hero

  return (
    <>
      <header className={`fixed inset-x-0 top-0 z-40 transition-[background,border-color,color] duration-300 ${overlay ? "border-b border-transparent text-white" : "site-bar border-b border-line bg-bg/85 text-fg backdrop-blur-xl"}`}>
        <div className="mx-auto flex h-16 max-w-[1360px] items-center gap-6 px-5 md:h-[72px] md:px-10">
          <Link href="/" aria-label="Autobahn Cars & Wheels, home" className="flex shrink-0 items-center gap-3"><Logo className="h-11 w-11 md:h-[52px] md:w-[52px]" /><Wordmark /></Link>

          <div className="hidden min-w-0 flex-1 justify-center xl:flex">
            <SiteSearch tone={overlay ? "dark" : "light"} className="w-full max-w-[420px]" />
          </div>

          <nav aria-label="Main" className="hidden items-center gap-7 text-[14px] font-medium lg:ml-auto lg:flex xl:ml-0">
            {NAV.map((n) => "items" in n
              ? <NavMenu key={n.label} label={n.label} items={n.items} path={path} overlay={overlay} />
              : <Link key={n.href} href={n.href} className={`transition ${isOn(path, n.href) ? "text-accent" : "opacity-75 hover:opacity-100"}`}>{n.label}</Link>)}
          </nav>

          <a href={waGeneral()} target="_blank" rel="noopener"
            className={`ink-btn hidden h-10 px-4 text-[14px] lg:inline-flex ${overlay ? "!bg-white !text-black" : ""}`}>
            <WhatsAppIcon size={16} /> Talk to us
          </a>

          <div className="ml-auto flex items-center gap-1 lg:ml-0 xl:hidden">
            <button onClick={() => setFind(true)} aria-label="Search cars" className="grid h-10 w-10 place-items-center rounded-full"><SearchIcon size={20} /></button>
            <button onClick={() => setMenu(true)} aria-label="Open menu" className="grid h-10 w-10 place-items-center rounded-full lg:hidden"><MenuIcon size={22} /></button>
          </div>
        </div>
      </header>

      {/* mobile: search sheet */}
      <AnimatePresence>
        {find && (
          <motion.div className="fixed inset-0 z-[60] bg-bg p-4 pt-[calc(env(safe-area-inset-top)+12px)] text-fg xl:hidden"
            initial={{ opacity: 0, y: -12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -12 }} transition={{ duration: 0.2 }}>
            <div className="flex items-center gap-2">
              <SiteSearch autoFocus className="flex-1" onDone={() => setFind(false)} />
              <button onClick={() => setFind(false)} className="px-2 text-[14px] font-medium">Cancel</button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* mobile: side nav */}
      <AnimatePresence>
        {menu && (
          <>
            <motion.div className="fixed inset-0 z-[60] bg-black/50 lg:hidden" onClick={() => setMenu(false)}
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} />
            <motion.nav aria-label="Menu" role="dialog" aria-modal="true"
              className="inv fixed inset-y-0 right-0 z-[61] flex w-[86%] max-w-sm flex-col px-6 pb-[calc(env(safe-area-inset-bottom)+24px)] pt-[calc(env(safe-area-inset-top)+16px)] lg:hidden"
              initial={{ x: "100%" }} animate={{ x: 0 }} exit={{ x: "100%" }} transition={{ type: "spring", damping: 32, stiffness: 320 }}>
              <div className="flex items-center justify-between">
                <Logo className="h-11 w-11" />
                <button onClick={() => setMenu(false)} aria-label="Close menu" className="grid h-10 w-10 place-items-center rounded-full border border-line"><XIcon size={18} /></button>
              </div>
              <ul className="mt-6 grid">
                {NAV.map((n, i) => (
                  <motion.li key={n.label} initial={{ opacity: 0, x: 24 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.05 * i + 0.08 }}>
                    {"items" in n ? (
                      <div className="border-b border-line py-4">
                        <p className="text-[13px] font-semibold text-muted">{n.label}</p>
                        <ul className="mt-2 grid gap-0.5">
                          {n.items.map((it) => (
                            <li key={it.href}>
                              <Link href={it.href} onClick={() => setMenu(false)} className="flex items-center justify-between py-1.5 text-[18px] font-semibold">
                                {it.label}<ArrowRight size={16} className="text-muted" />
                              </Link>
                            </li>
                          ))}
                        </ul>
                      </div>
                    ) : (
                      <Link href={n.href} onClick={() => setMenu(false)} className="flex items-center justify-between border-b border-line py-4 text-[22px] font-bold tracking-[-0.02em]">
                        {n.label}<ArrowRight size={18} className="text-muted" />
                      </Link>
                    )}
                  </motion.li>
                ))}
              </ul>
              <p className="mt-8 text-[13px] font-semibold text-muted">Popular searches</p>
              <div className="mt-3 flex flex-wrap gap-2">
                {QUICK.slice(0, 5).map((q) => (
                  <Link key={q.label} href={buyHref(q.f)} onClick={() => setMenu(false)} className="rounded-full bg-soft px-3.5 py-2 text-[13px] font-medium">{q.label}</Link>
                ))}
              </div>
              <div className="mt-auto grid gap-2 pt-8">
                <a href={waGeneral()} target="_blank" rel="noopener" className="flex h-12 items-center justify-center gap-2 rounded-full bg-wa font-semibold text-white"><WhatsAppIcon size={18} /> WhatsApp us</a>
                <a href={tel} className="flex h-12 items-center justify-center gap-2 rounded-full border border-line font-semibold"><PhoneIcon size={16} /> {SITE.phone}</a>
                <p className="mt-2 text-center text-[12px] text-muted">{SITE.addressShort} · {SITE.hours}</p>
              </div>
            </motion.nav>
          </>
        )}
      </AnimatePresence>
    </>
  );
}
