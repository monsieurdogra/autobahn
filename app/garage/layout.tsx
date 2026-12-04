import Link from "next/link";
import { GarageDrawer } from "@/components/garage/drawer";
import { Announcement, GarageHeader } from "@/components/garage/header";
import { GarageStore } from "@/components/garage/store";
import { WhatsAppIcon } from "@/components/shared/icons";
import { Switcher } from "@/components/shared/switcher";
import { brands, cars } from "@/lib/cars";
import { bricolage } from "@/lib/fonts-garage";
import { inter } from "@/lib/fonts-inter";
import { SITE, tel, waGeneral } from "@/lib/site";

export default function GarageLayout({ children }: { children: React.ReactNode }) {
  return (
    <div
      className={`theme-garage ${bricolage.variable} ${inter.variable} min-h-screen overflow-x-clip bg-bg text-fg`}
      style={{ "--display": "var(--f-bricolage)", "--body": "var(--f-inter)", fontFamily: "var(--body)" } as React.CSSProperties}
    >
      <GarageStore>
        <Announcement items={[`${cars.length} cars in stock`, `${brands.length} makes under one roof`, "Exchange your old car", "Loans arranged in-house", "Open every day, 10 am – 8 pm", "BTM Layout, Bengaluru"]} />
        <GarageHeader />
        {children}
        <footer className="mt-24 bg-fg text-bg md:mt-32">
          <div className="mx-auto max-w-[1320px] px-4 pt-14 md:px-8">
            <div className="grid gap-10 md:grid-cols-4">
              <div className="md:col-span-2">
                <p className="font-display text-3xl leading-tight md:text-4xl">Questions? We answer on WhatsApp, usually within the hour.</p>
                <a href={waGeneral()} target="_blank" rel="noopener" className="mt-6 inline-flex h-12 items-center gap-2 rounded-full bg-wa px-5 text-sm font-semibold text-white"><WhatsAppIcon size={18} /> Chat with us</a>
              </div>
              <div className="text-sm">
                <p className="font-semibold">Shop</p>
                <ul className="mt-3 grid gap-2 text-bg/70">
                  <li><Link href="/garage/cars/" className="hover:text-bg">All cars</Link></li>
                  <li><Link href="/garage/cars/?body=suv" className="hover:text-bg">SUVs</Link></li>
                  <li><Link href="/garage/cars/?lux=1" className="hover:text-bg">Luxury</Link></li>
                  <li><Link href="/garage/sell/" className="hover:text-bg">Sell your car</Link></li>
                </ul>
              </div>
              <div className="text-sm">
                <p className="font-semibold">Visit</p>
                <p className="mt-3 leading-relaxed text-bg/70">27th Main Road, BTM Layout, Bengaluru<br />{SITE.hours}</p>
                <a href={tel} className="mt-2 block text-bg/70 hover:text-bg">{SITE.phone}</a>
                <Link href="/garage/visit/" className="mt-2 block underline underline-offset-4">Directions</Link>
              </div>
            </div>
            <p className="mt-16 select-none font-display text-[25vw] leading-[0.75] tracking-[-0.06em] md:text-[19vw]" aria-hidden>autobahn<span className="text-accent">.</span></p>
            <div className="h-24 md:h-6" />
          </div>
        </footer>
        <GarageDrawer />
      </GarageStore>
      <Switcher />
    </div>
  );
}
