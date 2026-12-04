"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { WhatsAppIcon, XIcon } from "@/components/shared/icons";
import { useScrolled } from "@/lib/hooks";
import { waGeneral } from "@/lib/site";

const LINKS = [
  { href: "/night/cars/", label: "Cars" },
  { href: "/night/#brands", label: "Makes" },
  { href: "/night/sell/", label: "Sell" },
  { href: "/night/visit/", label: "Visit" },
];

/** Transparent over the home hero, solid once you scroll or on any other page. */
export function BNav() {
  const path = usePathname();
  const scrolled = useScrolled(40);
  const [open, setOpen] = useState(false);
  const overHero = path === "/night/" || path === "/night";
  const solid = scrolled || !overHero || open;
  return (
    <header className={`fixed inset-x-0 top-0 z-40 transition-colors duration-300 ${solid ? "border-b border-line bg-bg/90 backdrop-blur" : "border-b border-transparent"}`}>
      <div className="mx-auto flex h-16 max-w-[1400px] items-center justify-between px-5 md:px-10">
        <Link href="/night/" className="font-display text-xl tracking-tight">Autobahn<span className="text-accent">.</span></Link>
        <nav className="hidden items-center gap-8 text-sm md:flex">
          {LINKS.map((l) => (
            <Link key={l.href} href={l.href} className={`uppercase tracking-[0.14em] transition hover:text-accent ${path.startsWith(l.href) ? "text-accent" : ""}`}>{l.label}</Link>
          ))}
          <a href={waGeneral()} target="_blank" rel="noopener" className="inline-flex items-center gap-2 rounded-ui bg-fg px-4 py-2 font-medium text-bg transition hover:bg-accent">
            <WhatsAppIcon size={16} /> WhatsApp
          </a>
        </nav>
        <button onClick={() => setOpen(!open)} className="text-sm uppercase tracking-[0.14em] md:hidden" aria-expanded={open}>{open ? <XIcon /> : "Menu"}</button>
      </div>
      {open && (
        <nav className="px-5 pb-8 md:hidden">
          {LINKS.map((l) => (
            <Link key={l.href} href={l.href} onClick={() => setOpen(false)} className="block border-b border-line py-4 font-display text-3xl">{l.label}</Link>
          ))}
          <a href={waGeneral()} target="_blank" rel="noopener" className="mt-6 inline-flex items-center gap-2 rounded-ui bg-wa px-5 py-3 text-white"><WhatsAppIcon /> WhatsApp us</a>
        </nav>
      )}
    </header>
  );
}
