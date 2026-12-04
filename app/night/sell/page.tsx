import { SellValuation } from "@/components/shared/sell-valuation";

export const metadata = { title: "Sell your car" };

/** Copy and fields follow the live site's Sell Your Car page. */
export default function NightSell() {
  return (
    <main className="mx-auto max-w-[1000px] px-5 pb-24 pt-32 md:px-10">
      <h1 className="font-display text-[12vw] leading-[0.88] sm:text-6xl md:text-7xl">Get a fair valuation.</h1>
      <p className="mt-6 max-w-xl text-lg text-muted">Share details and photos of your vehicle. We&apos;ll get in touch with a transparent, no-pressure offer.</p>
      <div className="mt-12 rounded-ui border border-line bg-card p-6 md:p-10 [&_.field]:bg-bg">
        <SellValuation />
      </div>
    </main>
  );
}
