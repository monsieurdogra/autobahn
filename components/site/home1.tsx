import Link from "next/link";
import { DocIcon, QuoteIcon, TagIcon, TruckIcon } from "@/components/shared/icons";
import { brandStats } from "@/lib/brands";
import { buyHref } from "@/lib/links";
import { comparePairSlugs, finderData, initials, trending } from "@/lib/site-data";
import { REVIEWS, SELL, WHY } from "@/lib/site";
import { CompareVs } from "./compare-slots";
import { FinderTabs } from "./finder-tabs";
import { BrandLogo, hasLogo } from "./logos";
import { CarRail } from "./rail";
import { SellQuote } from "./sell-quote";
import { SectionHead, ViewAll, WHY_ICON } from "./ui";

/*
 * Home 1, "Lights on": dark all the way down, so the page carries on from the headlights.
 * Cards and tiles on near-black, white type, Autobahn red for actions.
 */
const sec = "py-12 md:py-16";

export function Trending1() {
  return (
    <section id="trending" className="pt-12 md:pt-16">
      <div className="wrap"><CarRail title="Trending" cars={trending(10)} /></div>
    </section>
  );
}

export function Finder1() {
  return (
    <section className={sec}>
      <div className="wrap">
        <SectionHead title="Find your dream car" />
        <div className="mt-8"><FinderTabs data={finderData()} /></div>
      </div>
    </section>
  );
}

export function Brands1() {
  const top = brandStats().filter((b) => hasLogo(b.brand)).slice(0, 12);
  return (
    <section className={sec}>
      <div className="wrap">
        <SectionHead title="Popular brands"><ViewAll href="/buy/" /></SectionHead>
        <div className="mt-8 grid grid-cols-3 gap-3 sm:grid-cols-4 md:gap-4 lg:grid-cols-6">
          {top.map((b) => (
            <Link key={b.brand} href={buyHref({ brands: [b.brand] })} aria-label={b.brand}
              className="surface brand-tile group grid aspect-[3/2] place-items-center p-4 hover:bg-soft">
              <BrandLogo brand={b.brand} className="h-10 w-auto max-w-[78%] opacity-75 transition duration-300 group-hover:scale-110 group-hover:opacity-100 md:h-12" />
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}

export function Compare1() {
  return (
    <section className={sec}>
      <div className="wrap">
        <SectionHead title="Compare cars" />
        <div className="mt-8"><CompareVs pairs={comparePairSlugs(3)} /></div>
      </div>
    </section>
  );
}

export function Why1() {
  return (
    <section className={sec}>
      <div className="wrap">
        <SectionHead title="Why Autobahn" />
        <div className="mt-8 grid gap-3 sm:grid-cols-2 md:gap-4 lg:grid-cols-3">
          {WHY.map((w) => {
            const I = WHY_ICON[w.id];
            return (
              <div key={w.id} className="surface p-6 md:p-7">
                <span className="grid h-12 w-12 place-items-center rounded-xl bg-accent/15 text-accent"><I size={24} /></span>
                <h3 className="mt-5 text-[18px] font-bold">{w.title}</h3>
                <p className="mt-2 text-[15px] leading-relaxed text-muted">{w.body}</p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

export function Reviews1() {
  return (
    <section className={sec}>
      <div className="wrap">
        <SectionHead title="Reviews" />
        <div className="mt-8 grid gap-3 md:grid-cols-3 md:gap-4">
          {REVIEWS.map((r) => (
            <figure key={r.name} className="surface flex flex-col p-6 md:p-7">
              <QuoteIcon size={30} className="text-accent" />
              <blockquote className="mt-4 text-[17px] font-semibold leading-snug">“{r.short}”</blockquote>
              <p className="mt-3 text-[14px] leading-relaxed text-muted">{r.body}</p>
              <div className="flex-1" />
              <figcaption className="mt-6 flex items-center gap-3 border-t border-line pt-5">
                <span className="grid h-10 w-10 place-items-center rounded-full bg-soft text-[13px] font-bold">{initials(r.name)}</span>
                <span>
                  <span className="block text-[14px] font-bold">{r.name}</span>
                  {r.car && <span className="block text-[12px] text-muted">Bought a {r.car}</span>}
                </span>
              </figcaption>
            </figure>
          ))}
        </div>
      </div>
    </section>
  );
}

export const SELL_ICONS = [TagIcon, DocIcon, TruckIcon];

export function Sell1() {
  return (
    <section id="sell" className={`${sec} scroll-mt-16`}>
      <div className="wrap">
        <div className="inv relative grid overflow-hidden rounded-[28px] border border-line lg:grid-cols-[1.05fr_1fr]">
          <div className="relative flex flex-col p-6 md:p-12">
            <h2 className="font-display text-[34px] leading-[1.05] md:text-[48px]">Sell your car</h2>
            <p className="mt-4 max-w-md text-[16px] leading-relaxed text-muted">{SELL.body}</p>
            <ul className="mt-8 grid gap-2.5 lg:mt-auto lg:pt-10">
              {SELL.points.map((p, i) => {
                const I = SELL_ICONS[i];
                return (
                  <li key={p} className="flex items-center gap-4 rounded-2xl border border-line bg-card p-4 text-[15px] font-semibold">
                    <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-accent/15 text-accent"><I size={20} /></span>{p}
                  </li>
                );
              })}
            </ul>
          </div>
          <div className="border-t border-line p-6 md:p-12 lg:border-l lg:border-t-0">
            <p className="text-[20px] font-bold">Get a quote</p>
            <SellQuote className="mt-6" />
          </div>
        </div>
      </div>
    </section>
  );
}
