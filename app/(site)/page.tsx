import { Hero } from "@/components/site/hero";
import { Faqs } from "@/components/site/extras";
import { BrandsSection, CompareSection, FinanceSection, FinderSection, ReviewsSection, SellSection, TrendingSection, WhySection } from "@/components/site/home";
import { PhotoBand } from "@/components/site/photo-band";
import { HOME, pageMeta } from "@/lib/seo";

export const metadata = pageMeta({ ...HOME, path: "/", absolute: true });

/**
 * The home page: the car full-bleed with the copy and CTAs on it; then trending, an interior photo (inspection),
 * finder, brands on white, compare, finance (EMI and eligibility cards on an interior photo), sell on red (links to /sell/), why on white, reviews, FAQs.
 */
export default function Home() {
  return (
    <main>
      <Hero />
      {/* the rest of the page slides up over the pinned hero */}
      <div className="relative z-10 -mt-16 overflow-hidden rounded-t-[28px] border-t border-line bg-bg md:rounded-t-[40px]">
        <TrendingSection />
        <PhotoBand name="audi" title="Checked before it's listed"
          body="Every car we procure is checked, from its paperwork to a test drive, before it is offered for sale."
          href="/inspection/" className="mt-6 md:mt-10" />
        <FinderSection />
        <BrandsSection />
        <CompareSection />
        <FinanceSection />
        <SellSection />
        <WhySection />
        <ReviewsSection />
        <Faqs />
      </div>
    </main>
  );
}
