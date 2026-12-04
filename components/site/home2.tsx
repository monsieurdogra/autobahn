import Link from "next/link";
import { CarImage } from "@/components/shared/car-bits";
import { CheckIcon, ChevronRight } from "@/components/shared/icons";
import { brandStats, lakh } from "@/lib/brands";
import { buyHref, compareHref } from "@/lib/links";
import { comparePairs, finderData, initials } from "@/lib/site-data";
import { REVIEWS, SELL, WHY } from "@/lib/site";
import { CompareSlots } from "./compare-slots";
import { FinderTabs } from "./finder-tabs";
import { BrandLogo, hasLogo } from "./logos";
import { SellQuote } from "./sell-quote";
import { SectionHead, ViewAll, WHY_ICON } from "./ui";

/*
 * Home 2, "Search first": a marketplace in the brand's colours. White sections between
 * black bands (hero, brands, why, footer), Plus Jakarta Sans, maker-coloured logos, a red sell banner.
 */
const sec = "py-12 md:py-16";

export function Finder2() {
  return (
    <section className={`${sec} mt-8 bg-soft md:mt-10`}>
      <div className="wrap">
        <SectionHead title="Find your dream car" />
        <div className="mt-8"><FinderTabs data={finderData()} /></div>
      </div>
    </section>
  );
}

export function Brands2() {
  const list = brandStats().filter((b) => hasLogo(b.brand)).slice(0, 16);
  return (
    <section className={`${sec} inv`}>
      <div className="wrap">
        <SectionHead title="Popular brands"><ViewAll href="/buy/" /></SectionHead>
        <div className="mt-8 grid grid-cols-4 gap-2.5 md:gap-3 lg:grid-cols-8">
          {list.map((b) => (
            <Link key={b.brand} href={buyHref({ brands: [b.brand] })} aria-label={b.brand}
              className="lite brand-tile group grid aspect-square place-items-center rounded-[var(--radius)] bg-white p-3 hover:-translate-y-0.5">
              <BrandLogo brand={b.brand} tint="brand" className="h-9 w-auto max-w-[78%] transition group-hover:scale-110 md:h-12" />
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}

export function Compare2() {
  return (
    <section className={sec}>
      <div className="wrap">
        <SectionHead title="Compare cars" />
        <div className="mt-8 grid grid-cols-1 items-start gap-4 lg:grid-cols-[1fr_1.25fr] lg:gap-6">
          <div className="inv rounded-[20px] p-5 md:p-7">
            <p className="text-[17px] font-bold">Pick any two</p>
            <div className="mt-4"><CompareSlots /></div>
          </div>
          <div className="surface p-2 md:p-3">
            <p className="px-3 pb-1 pt-3 text-[17px] font-bold md:px-4">Popular comparisons</p>
            <ul>
              {comparePairs(4).map(([a, b]) => (
                <li key={a.slug} className="border-b border-line last:border-0">
                  <Link href={compareHref([a.slug, b.slug])} className="group flex items-center gap-3 rounded-xl p-3 transition hover:bg-soft md:gap-4 md:p-4">
                    <span className="flex shrink-0 -space-x-3">
                      <CarImage car={a} className="h-12 w-16 rounded-lg ring-2 ring-[var(--card)] md:h-14 md:w-20" sizes="80px" />
                      <CarImage car={b} className="h-12 w-16 rounded-lg ring-2 ring-[var(--card)] md:h-14 md:w-20" sizes="80px" />
                    </span>
                    <span className="min-w-0 flex-1 text-[14px] md:text-[15px]">
                      <span className="block truncate font-bold">{a.brand} {a.model} <span className="font-medium text-muted">vs</span> {b.brand} {b.model}</span>
                      <span className="block text-[13px] text-muted tnum">{lakh(a.price)} · {lakh(b.price)}</span>
                    </span>
                    <ChevronRight size={18} className="text-muted transition group-hover:translate-x-0.5 group-hover:text-accent" />
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}

export function Why2() {
  return (
    <section className={`${sec} inv`}>
      <div className="wrap">
        <SectionHead title="Why Autobahn" />
        <div className="mt-8 grid gap-3 md:grid-cols-2 md:gap-4 lg:grid-cols-3">
          {WHY.map((w) => {
            const I = WHY_ICON[w.id];
            return (
              <div key={w.id} className="surface flex gap-4 p-5 md:p-6">
                <span className="grid h-12 w-12 shrink-0 place-items-center rounded-full bg-accent text-accent-fg"><I size={22} /></span>
                <div>
                  <h3 className="text-[16px] font-bold">{w.title}</h3>
                  <p className="mt-1.5 text-[14px] leading-relaxed text-muted">{w.body}</p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

const AVATAR = ["#d42a2f", "#0b0b0c", "#63636b"];
export function Reviews2() {
  return (
    <section className={sec}>
      <div className="wrap">
        <SectionHead title="Reviews" />
        <div className="no-scrollbar -mx-5 mt-8 flex snap-x gap-4 overflow-x-auto px-5 pb-4 md:mx-0 md:grid md:grid-cols-3 md:px-0">
          {REVIEWS.map((r, i) => (
            <figure key={r.name} className="surface flex w-[84vw] shrink-0 snap-start flex-col p-6 md:w-auto">
              <figcaption className="flex items-center gap-3">
                <span className="grid h-11 w-11 place-items-center rounded-full text-[14px] font-bold text-white" style={{ background: AVATAR[i % AVATAR.length] }}>{initials(r.name)}</span>
                <span>
                  <span className="block text-[15px] font-bold">{r.name}</span>
                  <span className="block text-[12px] text-muted">{r.car ? `Bought a ${r.car}` : "Customer"}</span>
                </span>
              </figcaption>
              <blockquote className="mt-5 text-[16px] font-semibold leading-snug">“{r.short}”</blockquote>
              <p className="mt-3 text-[14px] leading-relaxed text-muted">{r.body}</p>
            </figure>
          ))}
        </div>
      </div>
    </section>
  );
}

export function Sell2() {
  return (
    <section id="sell" className={`${sec} scroll-mt-16`}>
      <div className="wrap">
        <div className="grid gap-8 overflow-hidden rounded-[24px] bg-accent p-6 text-white md:p-12 lg:grid-cols-[1fr_1.35fr] lg:items-center lg:gap-12">
          <div>
            <h2 className="font-display text-[34px] leading-[1.05] md:text-[46px]">Sell your car</h2>
            <p className="mt-4 max-w-md text-[16px] leading-relaxed text-white/85">{SELL.body}</p>
            <ul className="mt-6 grid gap-2.5">
              {SELL.points.map((p) => (
                <li key={p} className="flex items-center gap-3 text-[15px] font-semibold"><span className="grid h-6 w-6 place-items-center rounded-full bg-white text-accent"><CheckIcon size={14} /></span>{p}</li>
              ))}
            </ul>
          </div>
          <div className="lite rounded-[18px] bg-white p-5 shadow-xl md:p-7">
            <p className="text-[18px] font-bold">Get a quote</p>
            <SellQuote className="mt-5" />
          </div>
        </div>
      </div>
    </section>
  );
}
