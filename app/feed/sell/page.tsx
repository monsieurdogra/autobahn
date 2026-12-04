import Link from "next/link";
import { SellForm } from "@/components/shared/contact";
import { ArrowLeft } from "@/components/shared/icons";

export const metadata = { title: "Sell your car" };

export default function FeedSell() {
  return (
    <main className="mx-auto max-w-lg px-5 pb-24 pt-6">
      <Link href="/feed/" className="inline-flex items-center gap-2 text-sm text-muted"><ArrowLeft size={16} /> Back to the feed</Link>
      <h1 className="mt-6 font-display text-[44px] leading-[0.95]">Sell us your car.</h1>
      <p className="mt-3 text-white/70">Four details, then WhatsApp opens with them filled in. Add a few photos and you&apos;ll get a price, usually the same day.</p>
      <div className="mt-8 rounded-3xl bg-card p-5"><SellForm field="bg-black rounded-2xl" button="rounded-full h-12" /></div>
    </main>
  );
}
