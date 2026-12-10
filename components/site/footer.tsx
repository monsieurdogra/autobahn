import Link from "next/link";
import { ArrowUpRight, ClockIcon, PhoneIcon, PinIcon, WhatsAppIcon } from "@/components/shared/icons";
import { buyHref } from "@/lib/links";
import { SITE, tel, waGeneral } from "@/lib/site";
import { Logo, Wordmark } from "./header";

const BUY = [
  { label: "All cars", href: "/buy/" },
  { label: "SUVs", href: buyHref({ bodies: ["SUV"] }) },
  { label: "Sedans", href: buyHref({ bodies: ["Sedan"] }) },
  { label: "Hatchbacks", href: buyHref({ bodies: ["Hatchback"] }) },
  { label: "Luxury", href: buyHref({ luxury: true }) },
];
const MORE = [
  { label: "Sell your car", href: "/sell/" },
  { label: "Compare cars", href: "/compare/" },
  { label: "Finance", href: "/finance/" },
  { label: "Loan eligibility", href: "/finance/eligibility/" },
  { label: "Our story", href: "/about/" },
  { label: "Inspection process", href: "/inspection/" },
  { label: "Visit us", href: "/visit/" },
];

/** Contact, links, address and hours. */
export function SiteFooter() {
  const h = "text-[13px] font-semibold text-muted";
  const a = "text-[15px] opacity-85 transition hover:text-accent hover:opacity-100";
  return (
    <footer className="inv">
      <div className="wrap grid gap-12 py-16 md:grid-cols-2 md:py-20 lg:grid-cols-[1.5fr_1fr_1fr_1.4fr]">
        <div>
          <div className="flex items-center gap-4"><Logo className="h-16 w-16" /><Wordmark large /></div>
          <p className="mt-4 max-w-xs text-[15px] leading-relaxed text-muted">Pre-owned cars in BTM Layout, Bengaluru.</p>
          <div className="mt-6 flex flex-wrap gap-2">
            <a href={waGeneral()} target="_blank" rel="noopener" className="inline-flex h-11 items-center gap-2 rounded-full bg-wa px-4 text-[14px] font-semibold text-white transition hover:brightness-110"><WhatsAppIcon size={17} /> WhatsApp</a>
            <a href={tel} className="inline-flex h-11 items-center gap-2 rounded-full border border-line px-4 text-[14px] font-semibold transition hover:border-fg"><PhoneIcon size={15} /> Call</a>
          </div>
        </div>
        <div>
          <p className={h}>Buy</p>
          <ul className="mt-4 grid gap-2.5">{BUY.map((l) => <li key={l.label}><Link href={l.href} className={a}>{l.label}</Link></li>)}</ul>
        </div>
        <div>
          <p className={h}>More</p>
          <ul className="mt-4 grid gap-2.5">{MORE.map((l) => <li key={l.label}><Link href={l.href} className={a}>{l.label}</Link></li>)}</ul>
        </div>
        <div>
          <p className={h}>Visit</p>
          <ul className="mt-4 grid gap-3.5 text-[15px]">
            <li className="flex gap-3"><PinIcon size={18} className="mt-0.5 shrink-0 text-muted" /><span className="leading-relaxed opacity-85">{SITE.address}</span></li>
            <li className="flex gap-3"><ClockIcon size={18} className="mt-0.5 shrink-0 text-muted" /><span className="opacity-85">{SITE.hours}</span></li>
            <li className="flex gap-3"><PhoneIcon size={18} className="mt-0.5 shrink-0 text-muted" /><a href={tel} className={a}>{SITE.phone}</a></li>
          </ul>
          <a href={SITE.maps} target="_blank" rel="noopener" className="mt-5 inline-flex items-center gap-1.5 text-[14px] font-semibold text-accent hover:underline">Get directions <ArrowUpRight size={15} /></a>
        </div>
      </div>
      <div className="wrap flex flex-wrap justify-between gap-2 border-t border-line py-6 text-[13px] text-muted">
        <span>© {new Date().getFullYear()} Autobahn Cars</span>
        <span className="flex gap-5">
          <span>BTM Layout, Bengaluru</span>
          {/* a plain link: Cloudflare Access must see a page request, not the app's data fetch */}
          <a href="/admin/" className="font-semibold transition hover:text-accent">Dealer login</a>
        </span>
      </div>
    </footer>
  );
}
