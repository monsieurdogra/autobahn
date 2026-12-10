import Link from "next/link";
import { ArrowRight, WhatsAppIcon } from "@/components/shared/icons";
import { type Car, heroPhoto } from "@/lib/cars";
import { EMI_TERMS, emi } from "@/lib/finance";
import { buyHref } from "@/lib/links";
import type { Filters } from "@/lib/query";
import { coverFor } from "@/lib/site-data";
import { SITE, waVisit } from "@/lib/site";

/** Red band at the foot of the About pages: come and see the cars. */
export function VisitBand() {
  return (
    <section className="reds py-14 md:py-20">
      <div className="wrap flex flex-col items-start justify-between gap-8 md:flex-row md:items-end">
        <div>
          <h2 className="font-display text-[36px] leading-[1.02] md:text-[56px]">See them in person</h2>
          <p className="mt-3 max-w-lg text-[16px] leading-relaxed text-muted md:text-[17px]">
            Visit the showroom in {SITE.addressShort}, {SITE.hours.replace("Mon–Sun", "every day")}.
          </p>
        </div>
        <div className="flex flex-wrap gap-3">
          <Link href="/buy/" className="ink-btn h-12 px-7 md:h-14 md:px-9">Explore <ArrowRight size={18} /></Link>
          <a href={waVisit()} target="_blank" rel="noopener" className="ghost-btn h-12 px-7 md:h-14"><WhatsAppIcon size={17} /> Plan a visit</a>
        </div>
      </div>
    </section>
  );
}

/** The price a monthly instalment buys on the usual terms (20% down, 5 years at 9.5%). */
const priceFor = (monthly: number) => Math.floor(monthly / emi(1) / 25e3) * 25e3;

const MONTHLY = [
  { label: "Under ₹25,000", lo: 0, hi: 25e3 },
  { label: "₹25,000 – 50,000", lo: 25e3, hi: 50e3 },
  { label: "₹50,000 – 1,00,000", lo: 50e3, hi: 1e5 },
  { label: "Over ₹1,00,000", lo: 1e5, hi: 0 },
];

/** "Shop by EMI": each band links to the cars whose usual EMI falls in it, with one of them as the picture. */
export function MonthlyBands() {
  const bands = MONTHLY.map((b) => {
    const f: Filters = { min: b.lo ? priceFor(b.lo) : undefined, max: b.hi ? priceFor(b.hi) : undefined };
    return { ...b, f, car: coverFor(f) };
  }).filter((b): b is typeof b & { car: Car } => !!b.car);
  return (
    <div>
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 md:gap-4 lg:grid-cols-4">
        {bands.map((b) => (
          <Link key={b.label} href={buyHref(b.f)} className="surface group relative block aspect-[4/3] overflow-hidden !border-0 text-white">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={heroPhoto(b.car)} alt="" loading="lazy" className="absolute inset-0 h-full w-full object-cover transition duration-700 group-hover:scale-105" />
            <div className="absolute inset-0 bg-[linear-gradient(transparent_35%,rgba(0,0,0,.85))]" />
            <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-3 p-5">
              <p className="text-[20px] font-bold leading-tight tnum">{b.label}<span className="block text-[13px] font-medium text-white/70">a month</span></p>
              <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-accent text-accent-fg transition group-hover:translate-x-1"><ArrowRight size={18} /></span>
            </div>
          </Link>
        ))}
      </div>
      <p className="mt-4 text-[13px] text-muted">EMIs worked out on {EMI_TERMS}.</p>
    </div>
  );
}
