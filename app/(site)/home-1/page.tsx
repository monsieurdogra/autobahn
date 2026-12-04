import { HeroOne } from "@/components/site/hero-one";
import { Faqs, Under10 } from "@/components/site/extras";
import { Brands1, Compare1, Finder1, Reviews1, Sell1, Trending1, Why1 } from "@/components/site/home1";

export const metadata = { title: "Home 1 · Lights on" };

/** Sketch 1: the car full-bleed with the copy and CTAs on it; then trending, under ₹10 lakh, finder, brands, compare, why, reviews, sell, FAQs. */
export default function HomeOne() {
  return (
    <main>
      <HeroOne />
      {/* the rest of the page slides up over the pinned hero */}
      <div className="relative z-10 -mt-16 rounded-t-[28px] border-t border-line bg-bg md:rounded-t-[40px]">
        <Trending1 />
        <Under10 />
        <Finder1 />
        <Brands1 />
        <Compare1 />
        <Why1 />
        <Reviews1 />
        <Sell1 />
        <Faqs />
      </div>
    </main>
  );
}
