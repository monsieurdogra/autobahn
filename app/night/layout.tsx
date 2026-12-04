import Link from "next/link";
import { MotionRoot } from "@/components/night/motion-root";
import { BNav } from "@/components/night/nav";
import { WhatsAppIcon } from "@/components/shared/icons";
import { ChatWidget } from "@/components/shared/chat";
import { RouteLoader } from "@/components/shared/route-loader";
import { Switcher } from "@/components/shared/switcher";
import { archivo } from "@/lib/fonts-night";
import { SITE, tel, waGeneral } from "@/lib/site";

export default function NightLayout({ children }: { children: React.ReactNode }) {
  return (
    <div
      className={`theme-night ${archivo.variable} min-h-screen overflow-x-clip bg-bg text-fg`}
      style={{ "--display": "var(--f-archivo)", "--body": "var(--f-archivo)", fontFamily: "var(--body)" } as React.CSSProperties}
    >
      <MotionRoot>
        <BNav />
        {children}
        <footer className="mt-32 border-t border-line">
          <div className="mx-auto grid max-w-[1400px] gap-10 px-5 py-16 md:grid-cols-12 md:px-10">
            <div className="md:col-span-6">
              <p className="font-display text-5xl leading-[0.9] md:text-7xl">Autobahn<span className="text-accent">.</span></p>
              <p className="mt-5 max-w-sm text-sm text-muted">Pre-owned cars from twenty makes, chosen one at a time. A showroom in {SITE.addressShort}.</p>
            </div>
            <div className="text-sm md:col-span-3">
              <p className="text-xs uppercase tracking-[0.2em] text-muted">Showroom</p>
              <p className="mt-4 leading-relaxed">{SITE.address}</p>
              <p className="mt-3 text-muted">{SITE.hours}</p>
            </div>
            <div className="text-sm md:col-span-3">
              <p className="text-xs uppercase tracking-[0.2em] text-muted">Talk to us</p>
              <a href={tel} className="mt-4 block text-lg hover:text-accent">{SITE.phone}</a>
              <a href={waGeneral()} target="_blank" rel="noopener" className="mt-2 inline-flex items-center gap-2 hover:text-accent"><WhatsAppIcon size={16} /> WhatsApp</a>
              <div className="mt-6 flex gap-5 text-muted">
                <Link href="/night/cars/" className="hover:text-fg">Cars</Link>
                <Link href="/night/sell/" className="hover:text-fg">Sell</Link>
                <Link href="/night/visit/" className="hover:text-fg">Visit</Link>
                <Link href="/admin/" className="hover:text-fg">Dealer login</Link>
              </div>
            </div>
          </div>
        </footer>
      </MotionRoot>
      <Switcher />
      <RouteLoader />
      <ChatWidget carBase="/night/cars" />
    </div>
  );
}
