import Link from "next/link";
import { ArrowRight, CheckIcon, DocIcon, FileCheckIcon, QuoteIcon, TagIcon, TruckIcon, WalletIcon } from "@/components/shared/icons";
import { EMI_TERMS, formatMonthly, inr } from "@/lib/finance";
import { brandStats } from "@/lib/brands";
import { buyHref } from "@/lib/links";
import { comparePairSlugs, finderData, initials, trending } from "@/lib/site-data";
import { REVIEWS, SELL, WHY } from "@/lib/site";
import { CompareVs } from "./compare-slots";
import { FinderTabs } from "./finder-tabs";
import { BrandLogo, hasLogo } from "./logos";
import { StockImg } from "./photo-band";
import { CarRail } from "./rail";
import { SectionHead, ViewAll, WHY_ICON } from "./ui";

/*
 * The home page's sections: dark all the way down, so the page carries on from the headlights.
 * Cards and tiles on near-black, white type, Autobahn red for actions.
 */
const sec = "py-12 md:py-16";

export function TrendingSection() {
  return (
    <section id="trending" className="pt-12 md:pt-16">
      <div className="wrap"><CarRail title="Trending" cars={trending(10)} /></div>
    </section>
  );
}

export function FinderSection() {
  return (
    <section className={sec}>
      <div className="wrap">
        <SectionHead title="Find your dream car" />
        <div className="mt-8"><FinderTabs data={finderData()} /></div>
      </div>
    </section>
  );
}

export function BrandsSection() {
  const top = brandStats().filter((b) => hasLogo(b.brand)).slice(0, 12);
  return (
    <section className={`lite bg-bg ${sec} md:py-20`}>
      <div className="wrap">
        <SectionHead title="Popular brands"><ViewAll href="/buy/" /></SectionHead>
        <div className="mt-8 grid grid-cols-3 gap-3 sm:grid-cols-4 md:gap-4 lg:grid-cols-6">
          {top.map((b) => (
            <Link key={b.brand} href={buyHref({ brands: [b.brand] })} aria-label={b.brand}
              className="surface brand-tile group grid aspect-[3/2] place-items-center p-4">
              <BrandLogo brand={b.brand} className="h-10 w-auto max-w-[78%] opacity-80 transition duration-300 group-hover:scale-110 group-hover:opacity-100 md:h-12" />
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}

export function CompareSection() {
  return (
    <section className={sec}>
      <div className="wrap">
        <SectionHead title="Compare cars" />
        <div className="mt-8"><CompareVs initial={comparePairSlugs(1)[0]} pairs={comparePairSlugs(3, 1)} /></div>
      </div>
    </section>
  );
}

export function WhySection() {
  return (
    <section className={`lite bg-bg ${sec} md:py-20`}>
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

export function ReviewsSection() {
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

export function SellSection() {
  return (
    <section id="sell" className="reds scroll-mt-16 py-14 md:py-24">
      <div className="wrap grid gap-10 lg:grid-cols-[1.05fr_1fr] lg:gap-16">
        <div className="flex flex-col">
          <h2 className="font-display text-[38px] leading-[1.02] md:text-[60px]">Sell your car</h2>
          <p className="mt-4 max-w-md text-[16px] leading-relaxed text-muted md:text-[17px]">{SELL.body}</p>
          <ul className="mt-8 grid gap-2.5 lg:mt-auto lg:pt-10">
            {SELL.points.map((p, i) => {
              const I = SELL_ICONS[i];
              return (
                <li key={p} className="flex items-center gap-4 rounded-2xl border border-line bg-card p-4 text-[15px] font-semibold">
                  <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-white text-[#9e0c10]"><I size={20} /></span>{p}
                </li>
              );
            })}
          </ul>
        </div>
        <Link href="/sell/" className="group relative block min-h-[300px] overflow-hidden rounded-[28px] shadow-[0_40px_90px_-40px_rgba(0,0,0,.6)] md:min-h-[420px]">
          <div className="absolute inset-0 transition duration-700 group-hover:scale-[1.03]"><StockImg name="bmw5" sizes="(min-width: 1024px) 50vw, 100vw" /></div>
          <div className="absolute inset-0 bg-[linear-gradient(180deg,transparent_45%,rgba(0,0,0,.7))]" />
          <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-4 p-6 text-white md:p-8">
            <p className="text-[22px] font-bold leading-tight md:text-[26px]">Get a quote</p>
            <span className="ink-btn h-12 shrink-0 px-6">Sell <ArrowRight size={18} className="transition group-hover:translate-x-1" /></span>
          </div>
        </Link>
      </div>
    </section>
  );
}

/**
 * Finance on the home page: the tan interior as a backdrop, with two cards on it, "Check your EMIs" (the calculator on
 * /finance/) and "Check your eligibility" (/finance/eligibility/). Each card shows a small preview of the tool.
 */
export function FinanceSection() {
  const price = 2000000;
  const rows = [["Car price", inr(price)], ["Down payment", inr(price * 0.2)]];
  const card = "group relative flex flex-col overflow-hidden rounded-[26px] border border-white/15 bg-black/40 p-6 text-white backdrop-blur-xl transition duration-300 hover:-translate-y-1 hover:border-white/35 md:p-8";
  const go = "mt-6 inline-flex items-center gap-1.5 text-[15px] font-semibold";
  return (
    <section className="relative overflow-hidden py-16 md:py-28">
      <div className="absolute inset-0"><StockImg name="tan" /></div>
      <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(10,10,11,.55),rgba(10,10,11,.1)_35%,rgba(10,10,11,.15)_70%,rgba(10,10,11,.6))]" />
      <div className="wrap relative">
        <h2 className="font-display text-[34px] leading-[1.02] text-white md:text-[52px]">Finance</h2>
        <p className="mt-3 max-w-md text-[16px] leading-relaxed text-white/75">Preferred lender relationships to help you drive away on comfortable terms.</p>
        <div className="mt-10 grid gap-4 md:grid-cols-2 md:gap-5">
          <Link href="/finance/#emi" className={card}>
            <span className="grid h-12 w-12 place-items-center rounded-2xl bg-accent text-accent-fg"><WalletIcon size={22} /></span>
            <h3 className="mt-5 text-[24px] font-bold md:text-[28px]">Check your EMIs</h3>
            <p className="mt-2 text-[15px] text-white/70">Type a price, down payment, rate and tenure.</p>
            <div className="mt-6 rounded-2xl border border-white/10 bg-white/[.06] p-4 text-[14px] tnum">
              {rows.map(([k, v]) => <div key={k} className="flex justify-between py-1"><span className="text-white/60">{k}</span><span className="font-semibold">{v}</span></div>)}
              <div className="mt-2 flex items-end justify-between border-t border-white/10 pt-3">
                <span className="text-white/60">EMI</span>
                <span className="text-[26px] font-extrabold leading-none tracking-[-0.03em]">{formatMonthly(price)}<span className="text-[13px] font-medium text-white/60">/mo</span></span>
              </div>
            </div>
            <span className={go}>Check <ArrowRight size={17} className="transition group-hover:translate-x-1" /></span>
          </Link>
          <Link href="/finance/eligibility/" className={card}>
            <span className="grid h-12 w-12 place-items-center rounded-2xl bg-accent text-accent-fg"><FileCheckIcon size={22} /></span>
            <h3 className="mt-5 text-[24px] font-bold md:text-[28px]">Check your eligibility</h3>
            <p className="mt-2 text-[15px] text-white/70">See if you&apos;re likely to get a loan, and how much.</p>
            <div className="mt-6 rounded-2xl border border-white/10 bg-white/[.06] p-4 text-[14px]">
              {["Age", "Income", "CIBIL score", "Existing EMIs"].map((k) => (
                <div key={k} className="flex items-center justify-between py-1">
                  <span className="text-white/60">{k}</span>
                  <span className="grid h-5 w-5 place-items-center rounded-full bg-emerald-500/20 text-emerald-400"><CheckIcon size={12} /></span>
                </div>
              ))}
              <div className="mt-2 border-t border-white/10 pt-3">
                <span className="inline-flex rounded-full bg-emerald-500/15 px-3 py-1 text-[13px] font-semibold text-emerald-400">Likely eligible</span>
              </div>
            </div>
            <span className={go}>Check <ArrowRight size={17} className="transition group-hover:translate-x-1" /></span>
          </Link>
        </div>
        <p className="mt-4 text-[12px] text-white/55">Example on {EMI_TERMS}. Indicative only; lenders decide.</p>
      </div>
    </section>
  );
}
