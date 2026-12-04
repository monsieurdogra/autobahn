import Link from "next/link";
import { MakePills } from "@/components/garage/brands";
import { ProductCard } from "@/components/garage/card";
import { PicksDeck } from "@/components/garage/deck";
import { CarImage } from "@/components/shared/car-bits";
import { ArrowRight, ArrowUpRight } from "@/components/shared/icons";
import { type Car, brands, cars, latest } from "@/lib/cars";
import { type Filters, filterCars, toSearch } from "@/lib/query";
import { PROMISES, REVIEWS } from "@/lib/site";

export const metadata = { title: { absolute: "Autobahn Cars — pre-owned cars in BTM Layout, Bengaluru" } };

const picks = cars.filter((c) => c.featured).sort((a, b) => b.hero - a.hero || b.price - a.price);
const cover = (f: Filters): Car => filterCars(f).sort((a, b) => b.hero - a.hero || b.price - a.price)[0];
const SHOP: { label: string; line: string; f: Filters; tint: string }[] = [
  { label: "SUVs", line: "Sit high, pack more", f: { bodies: ["SUV"] }, tint: "#dbe8d6" },
  { label: "Sedans", line: "Quiet, smooth, roomy", f: { bodies: ["Sedan"] }, tint: "#dde4ff" },
  { label: "Hatchbacks", line: "Easy to park, easy to own", f: { bodies: ["Hatchback"] }, tint: "#f6ebc4" },
  { label: "Luxury", line: "Mercedes-Benz, BMW, Audi…", f: { luxury: true }, tint: "#e8e0fa" },
  { label: "Under ₹10 L", line: "A first car, sorted", f: { max: 10e5 }, tint: "#f7dcd2" },
  { label: "6+ seats", line: "Room for everyone", f: { seats: 6 }, tint: "#d6efe9" },
];

export default function GarageHome() {
  return (
    <main>
      {/* Hero */}
      <section className="mx-auto grid max-w-[1320px] items-center gap-10 px-4 pt-8 md:px-8 md:pt-14 lg:grid-cols-12">
        <div className="lg:col-span-7">
          <p className="inline-flex items-center gap-2 rounded-full bg-card px-3 py-1.5 text-[13px] font-semibold shadow-sm">
            <span className="h-2 w-2 rounded-full bg-emerald-500" /> {cars.length} cars in stock today
          </p>
          <h1 className="mt-5 font-display text-[15vw] leading-[0.9] sm:text-[84px] xl:text-[100px]">
            Pre-owned cars, properly{" "}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/cars/2021-bmw-3-series-330i-m-sport/hero-1-md.webp" alt="" className="inline-block h-[0.72em] w-[1.5em] -translate-y-[0.06em] rounded-full object-cover align-baseline" />{" "}
            chosen.
          </h1>
          <p className="mt-6 max-w-lg text-[17px] leading-relaxed text-fg/75">
            {cars.length} cars from {brands.length} makes, each one checked before it&apos;s listed. Park your favourites in your garage, then book one visit to see them all.
          </p>
          <div className="mt-8 flex flex-wrap items-center gap-3">
            <Link href="/garage/cars/" className="inline-flex h-14 items-center gap-2 rounded-full bg-fg px-7 text-[15px] font-semibold text-bg transition hover:bg-accent">
              Shop all {cars.length} cars <ArrowRight size={18} />
            </Link>
            <Link href="/garage/sell/" className="inline-flex h-14 items-center rounded-full border border-fg/20 px-6 text-[15px] font-semibold transition hover:border-fg">Sell your car</Link>
          </div>
        </div>
        <div className="lg:col-span-5">
          <div className="rounded-[28px] bg-[#dde4ff] px-4 pb-8 pt-6 md:px-8">
            <div className="mb-5 flex items-center justify-between text-[13px] font-semibold">
              <span>Today&apos;s picks</span><span className="text-fg/60">Swipe right to park it →</span>
            </div>
            <PicksDeck cars={picks} />
          </div>
        </div>
      </section>

      {/* Shop by */}
      <section className="mx-auto mt-20 max-w-[1320px] px-4 md:mt-28 md:px-8">
        <h2 className="font-display text-[40px] leading-none md:text-[56px]">Shop by what you need</h2>
        <div className="mt-8 grid grid-cols-2 gap-3 md:grid-cols-3 md:gap-4">
          {SHOP.map((s) => {
            const n = filterCars(s.f).length;
            const c = cover(s.f);
            return (
              <Link key={s.label} href={`/garage/cars/${toSearch(s.f)}`} className="group relative flex flex-col overflow-hidden rounded-[22px] p-4 md:p-6" style={{ background: s.tint }}>
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="font-display text-[24px] leading-none md:text-[34px]">{s.label}</p>
                    <p className="mt-1.5 text-[12px] text-fg/65 md:text-[14px]">{s.line}</p>
                  </div>
                  <span className="hidden h-10 w-10 shrink-0 place-items-center rounded-full bg-fg text-bg transition group-hover:bg-accent md:grid"><ArrowUpRight size={18} /></span>
                </div>
                <div className="mt-4 overflow-hidden rounded-2xl md:mt-6">
                  <CarImage car={c} alt="" className="aspect-[16/10] w-full transition duration-500 group-hover:scale-105" sizes="(min-width: 768px) 30vw, 45vw" />
                </div>
                <p className="mt-3 text-[13px] font-semibold tnum md:text-sm">{n} cars</p>
              </Link>
            );
          })}
        </div>
      </section>

      {/* Just in */}
      <section className="mt-20 md:mt-28">
        <div className="mx-auto flex max-w-[1320px] items-end justify-between gap-4 px-4 md:px-8">
          <h2 className="font-display text-[40px] leading-none md:text-[56px]">Just landed</h2>
          <Link href="/garage/cars/" className="inline-flex items-center gap-1 text-sm font-semibold underline-offset-4 hover:underline">Shop all <ArrowUpRight size={14} /></Link>
        </div>
        <div className="no-scrollbar mx-auto mt-8 flex max-w-[1320px] snap-x gap-3 overflow-x-auto scroll-px-4 px-4 md:gap-4 md:scroll-px-8 md:px-8">
          {latest(10).map((c) => <ProductCard key={c.slug} car={c} className="w-[62vw] shrink-0 snap-start sm:w-[38vw] md:w-[28vw] lg:w-[22vw] xl:w-[19vw]" />)}
        </div>
      </section>

      {/* Makes */}
      <section id="makes" className="mx-auto mt-20 max-w-[1320px] scroll-mt-24 px-4 md:mt-28 md:px-8">
        <h2 className="font-display text-[40px] leading-none md:text-[56px]">Shop by make</h2>
        <p className="mt-3 text-muted">{brands.length} makes. The bigger the pill, the more we have.</p>
        <div className="mt-8"><MakePills /></div>
      </section>

      {/* Promise */}
      <section className="mx-auto mt-20 max-w-[1320px] px-4 md:mt-28 md:px-8">
        <div className="grid gap-3 md:grid-cols-4 md:gap-4">
          <div className="rounded-[22px] bg-accent p-6 text-accent-fg md:p-7">
            <p className="font-display text-[34px] leading-[0.95] md:text-[40px]">The Autobahn promise</p>
            <p className="mt-4 text-sm text-accent-fg/80">What comes with every car, whichever you choose.</p>
          </div>
          {PROMISES.slice(0, 3).map((p, i) => (
            <div key={p.title} className="rounded-[22px] bg-card p-6 md:p-7">
              <p className="font-display text-[40px] leading-none text-accent">0{i + 1}</p>
              <p className="mt-6 text-lg font-semibold leading-snug">{p.title}</p>
              <p className="mt-2 text-sm text-muted">{p.body}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Reviews */}
      <section className="mx-auto mt-20 max-w-[1320px] px-4 md:mt-28 md:px-8">
        <h2 className="font-display text-[40px] leading-none md:text-[56px]">Heard from buyers</h2>
        <div className="mt-8 grid gap-3 md:grid-cols-3 md:gap-4">
          {REVIEWS.map((r, i) => (
            <figure key={r.name} className="flex flex-col justify-between gap-8 rounded-[22px] p-6 md:p-7" style={{ background: ["#f6ebc4", "#dbe8d6", "#f7dcd2"][i] }}>
              <blockquote className="font-display text-[24px] leading-[1.15]">“{r.short}”</blockquote>
              <figcaption className="text-sm"><span className="font-semibold">{r.name}</span><span className="text-fg/60"> · Google review</span></figcaption>
            </figure>
          ))}
        </div>
      </section>

      {/* Sell */}
      <section className="mx-auto mt-20 max-w-[1320px] px-4 md:mt-28 md:px-8">
        <Link href="/garage/sell/" className="group grid items-end gap-6 rounded-[28px] bg-[#e8e0fa] p-7 md:grid-cols-2 md:p-12">
          <p className="font-display text-[44px] leading-[0.92] md:text-[72px]">Got a car to sell? We&apos;ll buy it.</p>
          <div className="md:justify-self-end">
            <p className="max-w-sm text-fg/75">Send four details and a few photos on WhatsApp. You&apos;ll have a price, usually the same day, or put it towards one of ours.</p>
            <span className="mt-5 inline-flex h-14 items-center gap-2 rounded-full bg-fg px-7 text-[15px] font-semibold text-bg transition group-hover:bg-accent">Get my price <ArrowRight size={18} /></span>
          </div>
        </Link>
      </section>
    </main>
  );
}
