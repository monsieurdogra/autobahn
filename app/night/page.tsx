import Link from "next/link";
import { BudgetSection } from "@/components/night/budget";
import { BHero } from "@/components/night/hero";
import { BBrands } from "@/components/night/brands";
import { BRail } from "@/components/night/rail";
import { BReviews } from "@/components/night/reviews";
import { CarImage } from "@/components/shared/car-bits";
import { VisitDetails } from "@/components/shared/contact";
import { Faqs, under10 } from "@/components/site/extras";
import { latest } from "@/lib/cars";
import { toSearch } from "@/lib/query";
import { PRESETS, presetCover, presetHref } from "@/lib/presets";
import { SITE } from "@/lib/site";

export const metadata = { title: { absolute: "Autobahn Cars — pre-owned cars in BTM Layout, Bengaluru" } };

const sec = "mx-auto mt-28 max-w-[1400px] px-5 md:mt-36 md:px-10";
const h2 = "font-display text-[10vw] leading-[0.9] sm:text-5xl md:text-6xl";

/** Night Drive: dark, wide type, brand red, motion that follows the scroll. */
export default function NightHome() {
  return (
    <main>
      <BHero img="/stock/night-2600.webp" srcSet="/stock/night-1300.webp 1300w, /stock/night-2600.webp 2600w"
        lines={["Adding", "luxury", "to life."]}
        facts={["Hand-picked and inspected", "Finance and exchange", `Open daily, ${SITE.hours.split(", ")[1]}`]} />

      <div className="pt-28 md:pt-36"><BudgetSection /></div>

      <div className="mt-28 md:mt-36"><BRail cars={under10().slice(0, 12)} title="Under ₹10 lakh" href={`/night/cars/${toSearch({ max: 10e5 })}`} /></div>

      <section className={sec}>
        <h2 className={h2}>Shop by purpose</h2>
        <div className="mt-10 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {PRESETS.map((p) => {
            const car = presetCover(p);
            return (
              <Link key={p.id} href={presetHref("/night/cars/", p)} className="group relative block aspect-[16/10] overflow-hidden rounded-ui bg-card">
                <CarImage car={car} sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
                  className="absolute inset-0 h-full w-full transition duration-700 ease-out group-hover:scale-[1.06]" />
                <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/30 to-black/10 transition duration-500 group-hover:from-black/70" />
                <div className="absolute inset-x-0 bottom-0 p-6">
                  <p className="font-display text-2xl leading-none text-white md:text-3xl">{p.label}</p>
                  <p className="mt-2 text-sm text-white/75">{p.short}</p>
                </div>
                <span className="absolute right-5 top-5 grid h-11 w-11 place-items-center rounded-full bg-accent text-accent-fg opacity-0 transition duration-300 group-hover:opacity-100">→</span>
              </Link>
            );
          })}
        </div>
      </section>

      <div className="mt-28 md:mt-36"><BRail cars={latest(10)} title="Just in" href="/night/cars/" /></div>

      <section id="brands" className={`${sec} scroll-mt-20`}>
        <h2 className={h2}>Popular brands</h2>
        <div className="mt-10"><BBrands /></div>
      </section>

      <div className="mt-28 md:mt-36"><BReviews /></div>

      <section className={sec}>
        <div className="grid gap-10 rounded-ui bg-accent p-8 text-accent-fg md:grid-cols-12 md:p-14">
          <h2 className="font-display text-[10vw] leading-[0.9] sm:text-5xl md:col-span-7 md:text-7xl">Selling your car?</h2>
          <div className="md:col-span-5">
            <p className="text-lg">Get the best value with a quick, transparent evaluation: a fair offer, quick paperwork, and pickup handled for you.</p>
            <Link href="/night/sell/" className="mt-6 inline-block rounded-ui bg-white px-6 py-4 text-sm font-bold uppercase tracking-[0.14em] text-[#0a0a0b]">Get a quote →</Link>
          </div>
        </div>
      </section>

      <section className={sec}>
        <h2 className={h2}>Visit the showroom</h2>
        <p className="mt-4 text-muted">{SITE.hours}. Message ahead and we&apos;ll have your car ready for a test drive.</p>
        <VisitDetails className="mt-10" />
      </section>

      <Faqs className="mt-20 py-12 md:mt-28" />
    </main>
  );
}
