import { Faqs, Under10 } from "@/components/site/extras";
import { SiteCard } from "@/components/site/card";
import { FeaturedCar, HeroCtas, SearchPanel } from "@/components/site/hero-two";
import { Brands2, Compare2, Finder2, Reviews2, Sell2, Why2 } from "@/components/site/home2";
import { SectionHead, ViewAll } from "@/components/site/ui";
import { heroCars } from "@/lib/cars";
import { trending } from "@/lib/site-data";

export const metadata = { title: "Home 2 · Search first" };

/** Sketch 2: search + filters on the left, the car on the right, Explore / Sell, trending cars along the bottom of the fold. */
export default function HomeTwo() {
  const featuredCars = heroCars();
  const hot = trending(12).filter((c) => !featuredCars.some((f) => f.slug === c.slug)).concat(trending(8)).slice(0, 4);
  return (
    <main>
      <section className="pt-16 md:pt-[72px]">
        <div className="wrap grid gap-6 pb-4 pt-8 md:pb-6 md:pt-12 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-8">
          <div>
            <h1 className="font-display text-[36px] leading-[1.04] md:text-[54px]">
              The journey to your next ride <span className="text-accent">starts here</span>
            </h1>
            <div className="mt-6"><SearchPanel /></div>
            <HeroCtas />
          </div>
          <FeaturedCar list={featuredCars} />
        </div>
      </section>
      <section className="wrap pt-10 md:pt-12">
        <SectionHead title="Trending"><ViewAll href="/buy/" /></SectionHead>
        <div className="no-scrollbar -mx-5 mt-6 flex snap-x gap-4 overflow-x-auto px-5 pb-4 md:mx-0 md:grid md:grid-cols-2 md:px-0 lg:grid-cols-4">
          {hot.map((c) => <SiteCard key={c.slug} car={c} className="w-[78vw] shrink-0 snap-start md:w-auto" sizes="(min-width: 1024px) 24vw, (min-width: 768px) 45vw, 78vw" />)}
        </div>
      </section>
      <Under10 className="pt-12 md:pt-16" />
      <Finder2 />
      <Brands2 />
      <Compare2 />
      <Why2 />
      <Reviews2 />
      <Sell2 />
      <Faqs className="py-14 md:py-20" />
    </main>
  );
}
