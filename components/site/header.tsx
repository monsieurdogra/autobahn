"use client";

import { AnimatePresence, motion } from "motion/react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useLayoutEffect, useState } from "react";
import { ArrowRight, MenuIcon, PhoneIcon, SearchIcon, WhatsAppIcon, XIcon } from "@/components/shared/icons";
import { useScrolled } from "@/lib/hooks";
import { SITE, tel, waGeneral } from "@/lib/site";
import { QUICK, buyHref } from "@/lib/links";
import { HOME_KEY } from "@/lib/theme";
import { SiteSearch } from "./search";

export const NAV = [
  { href: "/buy/", label: "Buy a car" },
  { href: "/sell/", label: "Sell your car" },
  { href: "/compare/", label: "Compare" },
  { href: "#visit", label: "Visit us" },
];

const useIso = typeof window === "undefined" ? useEffect : useLayoutEffect;

/** The prototype has three homes; the logo goes back to whichever one you came from, and the look follows it. */
export function useHome() {
  const path = usePathname();
  const [home, setHome] = useState("/home-1/");
  useIso(() => {
    const m = path.match(/^\/(home-[123])/);
    if (m) sessionStorage.setItem(HOME_KEY, `/${m[1]}/`);
    const h = sessionStorage.getItem(HOME_KEY) ?? "/home-1/";
    document.documentElement.setAttribute("data-home", h.charAt(6));
    setHome(h);
  }, [path]);
  return home;
}

export function Logo({ className = "" }: { className?: string }) {
  return (
    <span className={`flex items-center gap-2.5 ${className}`}>
      <span aria-hidden className="h-[20px] w-[6px] -skew-x-[18deg] bg-accent" />
      <span className="text-[19px] font-extrabold leading-none tracking-[-0.02em]">AUTOBAHN</span>
      <span className="mt-px text-[10px] font-semibold tracking-[0.22em] opacity-60">CARS</span>
    </span>
  );
}

export function SiteHeader() {
  const path = usePathname();
  const home = useHome();
  const scrolled = useScrolled(40);
  const [menu, setMenu] = useState(false);
  const [find, setFind] = useState(false);
  useEffect(() => { setMenu(false); setFind(false); }, [path]);

  const overlay = path.startsWith("/home-1") && !scrolled; // sits on the dark headlight hero
  const searchInBar = !path.startsWith("/home-2"); // home 2 has search in the hero instead

  return (
    <>
      <header className={`fixed inset-x-0 top-0 z-40 transition-[background,border-color,color] duration-300 ${overlay ? "border-b border-transparent text-white" : "site-bar border-b border-line bg-bg/85 text-fg backdrop-blur-xl"}`}>
        <div className="mx-auto flex h-16 max-w-[1360px] items-center gap-6 px-5 md:h-[72px] md:px-10">
          <Link href={home} aria-label="Autobahn Cars, home" className="shrink-0"><Logo /></Link>

          {searchInBar && <SiteSearch tone={overlay ? "dark" : "light"} className="hidden w-full max-w-[420px] lg:block" />}

          <nav aria-label="Main" className={`hidden items-center gap-7 text-[14px] font-medium lg:flex ${searchInBar ? "ml-auto" : "mx-auto"}`}>
            {NAV.map((n) => (
              <Link key={n.href} href={n.href} className={`transition ${path.startsWith(n.href) && n.href !== "#visit" ? "text-accent" : "opacity-75 hover:opacity-100"}`}>{n.label}</Link>
            ))}
          </nav>

          <a href={waGeneral()} target="_blank" rel="noopener"
            className={`ink-btn hidden h-10 px-4 text-[14px] lg:inline-flex ${overlay ? "!bg-white !text-black" : ""}`}>
            <WhatsAppIcon size={16} /> Talk to us
          </a>

          <div className="ml-auto flex items-center gap-1 lg:hidden">
            <button onClick={() => setFind(true)} aria-label="Search cars" className="grid h-10 w-10 place-items-center rounded-full"><SearchIcon size={20} /></button>
            <button onClick={() => setMenu(true)} aria-label="Open menu" className="grid h-10 w-10 place-items-center rounded-full"><MenuIcon size={22} /></button>
          </div>
        </div>
      </header>

      {/* mobile: search sheet */}
      <AnimatePresence>
        {find && (
          <motion.div className="fixed inset-0 z-[60] bg-bg p-4 pt-[calc(env(safe-area-inset-top)+12px)] text-fg lg:hidden"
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
                <Logo />
                <button onClick={() => setMenu(false)} aria-label="Close menu" className="grid h-10 w-10 place-items-center rounded-full border border-line"><XIcon size={18} /></button>
              </div>
              <ul className="mt-8 grid">
                {NAV.map((n, i) => (
                  <motion.li key={n.href} initial={{ opacity: 0, x: 24 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.05 * i + 0.08 }}>
                    <Link href={n.href} onClick={() => setMenu(false)} className="flex items-center justify-between border-b border-line py-4 text-[22px] font-bold tracking-[-0.02em]">
                      {n.label}<ArrowRight size={18} className="text-muted" />
                    </Link>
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
