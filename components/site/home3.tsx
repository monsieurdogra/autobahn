import Link from "next/link";
import { EMIWidget } from "@/components/shared/emi";
import { WhatsAppIcon } from "@/components/shared/icons";
import { brandStats } from "@/lib/brands";
import { buyHref } from "@/lib/links";
import { comparePairSlugs, finderData } from "@/lib/site-data";
import { SELL, WHY, waGeneral } from "@/lib/site";
import { CompareSplit } from "./compare-slots";
import { FinderTabs } from "./finder-tabs";
import { SELL_ICONS } from "./home1";
import { ReviewSlider, WhyAccordion } from "./home3-bits";
import { BrandLogo, hasLogo } from "./logos";
import { SellQuote } from "./sell-quote";
import { SectionHead, ViewAll } from "./ui";

/*
 * Home 3, "Showroom": the current autobahncars.in home, modernised as a D2C storefront.
 * White, black type and a black compare band, the deep brand red for actions, sharp corners, hairlines instead of boxes.
 * Same order as the live page: car, finder, brands, compare, why, sell, reviews, EMI.
 */
const sec = "border-t border-line py-14 md:py-24";

export function Finder3() {
  return (
    <section className="py-14 md:py-20">
      <div className="wrap">
        <SectionHead title="Find your dream car" />
        <div className="mt-8"><FinderTabs data={finderData()} /></div>
      </div>
    </section>
  );
}

export function Brands3() {
  const list = brandStats().filter((b) => hasLogo(b.brand));
  return (
    <section className={`${sec} overflow-hidden`}>
      <div className="wrap"><SectionHead title="Popular brands"><ViewAll href="/buy/" /></SectionHead></div>
      <div className="bmarq-wrap mt-12 border-y border-line">
        <div className="bmarq" style={{ "--t": `${list.length * 3.2}s` } as React.CSSProperties}>
          {[...list, ...list].map((b, i) => (
            <Link key={`${b.brand}-${i}`} href={buyHref({ brands: [b.brand] })} aria-label={b.brand}
              data-dup={i >= list.length ? "" : undefined} aria-hidden={i >= list.length || undefined} tabIndex={i >= list.length ? -1 : undefined}
              className="group grid h-28 w-[150px] shrink-0 place-items-center border-r border-line transition hover:bg-card md:h-36 md:w-[200px]">
              <BrandLogo brand={b.brand} className="h-10 w-auto max-w-[96px] text-fg opacity-55 transition duration-300 group-hover:scale-110 group-hover:opacity-100 md:h-12 md:max-w-[120px]" />
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}

export function Compare3() {
  return (
    <section className="inv py-14 md:py-24">
      <div className="wrap">
        <SectionHead title="Compare cars" />
        <div className="mt-10"><CompareSplit pairs={comparePairSlugs(3, 1)} /></div>
      </div>
    </section>
  );
}

export function Why3() {
  return (
    <section className={sec}>
      <div className="wrap grid grid-cols-1 gap-8 lg:grid-cols-[0.8fr_1.2fr] lg:gap-16">
        <div className="lg:sticky lg:top-28 lg:self-start">
          <h2 className="sec-title font-display text-[30px] leading-[1.05] md:text-[42px]">Why Autobahn</h2>
          <a href={waGeneral()} target="_blank" rel="noopener" className="ghost-btn mt-6"><WhatsAppIcon size={18} /> Talk to us</a>
        </div>
        <WhyAccordion />
      </div>
    </section>
  );
}

export function Sell3() {
  return (
    <section id="sell" className={`${sec} scroll-mt-16`}>
      <div className="wrap">
        <div className="grid overflow-hidden rounded-[var(--radius)] border border-line bg-card lg:grid-cols-2">
          <div className="relative min-h-[260px] sm:min-h-[340px]">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/stock/keys-700.webp" srcSet="/stock/keys-700.webp 700w, /stock/keys-1400.webp 1400w" sizes="(min-width: 1024px) 50vw, 100vw" alt="" loading="lazy"
              className="absolute inset-0 h-full w-full object-cover object-[50%_65%]" />
            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/10 to-transparent lg:bg-gradient-to-r lg:from-transparent lg:via-transparent lg:to-black/40" />
            <ul className="absolute inset-x-0 bottom-0 grid gap-px bg-white/10 sm:grid-cols-3 lg:hidden">
              {SELL.points.map((p, i) => {
                const I = SELL_ICONS[i];
                return <li key={p} className="flex items-center gap-2.5 bg-black/70 px-4 py-3 text-[14px] font-semibold text-white backdrop-blur"><I size={18} className="text-accent" />{p}</li>;
              })}
            </ul>
          </div>
          <div className="p-6 md:p-12">
            <h2 className="sec-title font-display text-[34px] leading-[1.05] md:text-[48px]">Sell your car</h2>
            <p className="mt-4 max-w-md text-[16px] leading-relaxed text-muted">{SELL.body}</p>
            <ul className="mt-6 hidden gap-6 lg:flex">
              {SELL.points.map((p, i) => {
                const I = SELL_ICONS[i];
                return <li key={p} className="flex items-center gap-2.5 text-[15px] font-semibold"><I size={19} className="text-accent" />{p}</li>;
              })}
            </ul>
            <div className="mt-8 border-t border-line pt-8">
              <p className="text-[19px] font-semibold">Get a quote</p>
              <SellQuote className="mt-5" />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export function Reviews3() {
  return (
    <section className={sec}>
      <div className="wrap">
        <SectionHead title="Reviews" />
        <div className="mt-10"><ReviewSlider /></div>
      </div>
    </section>
  );
}

const FINANCE = WHY.find((w) => w.id === "finance")!;

export function Finance3() {
  return (
    <section className={sec}>
      <div className="wrap grid grid-cols-1 items-start gap-8 lg:grid-cols-[0.9fr_1.1fr] lg:gap-16">
        <div className="lg:sticky lg:top-28">
          <h2 className="sec-title font-display text-[30px] leading-[1.05] md:text-[42px]">Estimate your EMI</h2>
          <p className="mt-4 max-w-md text-[16px] leading-relaxed text-muted">{FINANCE.body}</p>
          <Link href="/buy/" className="ink-btn mt-6">Explore</Link>
        </div>
        <div className="surface p-5 md:p-8">
          <EMIWidget price={20e5} editPrice />
        </div>
      </div>
    </section>
  );
}
