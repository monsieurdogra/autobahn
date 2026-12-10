import { EMIWidget } from "@/components/shared/emi";
import Link from "next/link";
import { ArrowRight, FileCheckIcon, SwapIcon, WalletIcon, WhatsAppIcon } from "@/components/shared/icons";
import { MonthlyBands } from "@/components/site/inner";
import { PhotoHeader } from "@/components/site/photo-band";
import { SectionHead } from "@/components/site/ui";
import { FAQS } from "@/lib/faq";
import { PAGES, pageMeta } from "@/lib/seo";
import { WHY, wa } from "@/lib/site";

export const metadata = pageMeta({ ...PAGES.finance, path: "/finance/" });

const waLoan = () => wa("Hi Autobahn Cars, I'd like to know about a car loan.");
const POINTS = [
  { ...WHY.find((w) => w.id === "finance")!, icon: WalletIcon },
  { ...WHY.find((w) => w.id === "exchange")!, icon: SwapIcon },
];
// The loan question from the FAQs (edited in the dashboard); left out if there isn't one.
const LOAN = FAQS.find((f) => /loan|financ/i.test(f.q));

export default function FinancePage() {
  return (
    <main>
      <PhotoHeader name="wheel" title="Finance" sub="Preferred lender relationships to help you drive away on comfortable terms." />
      <section className="wrap grid gap-10 py-16 md:py-24 lg:grid-cols-[1.1fr_0.9fr] lg:gap-16">
        <div id="emi" className="surface scroll-mt-24 p-5 md:p-10">
          <h2 className="text-[24px] font-bold md:text-[28px]">EMI calculator</h2>
          <EMIWidget price={2000000} editPrice className="mt-6" />
        </div>
        <div className="flex flex-col gap-3 md:gap-4">
          {POINTS.map((p) => {
            const I = p.icon;
            return (
              <div key={p.id} className="surface p-6 md:p-7">
                <span className="grid h-12 w-12 place-items-center rounded-xl bg-accent/15 text-accent"><I size={24} /></span>
                <h3 className="mt-5 text-[18px] font-bold">{p.title}</h3>
                <p className="mt-2 text-[15px] leading-relaxed text-muted">{p.body}</p>
              </div>
            );
          })}
          <div className="surface p-6 md:p-7">
            {LOAN && <h3 className="mb-2 text-[18px] font-bold">{LOAN.q}</h3>}
            <p className="text-[15px] leading-relaxed text-muted">{LOAN?.a ?? "Tell us the car you like and we'll help with the loan."}</p>
            <a href={waLoan()} target="_blank" rel="noopener" className="mt-5 inline-flex h-12 items-center gap-2 rounded-full bg-wa px-5 text-[15px] font-semibold text-white transition hover:brightness-110">
              <WhatsAppIcon size={18} /> Ask about a loan
            </a>
          </div>
          <Link href="/finance/eligibility/" className="surface group flex items-center gap-5 p-6 transition hover:-translate-y-0.5 md:p-7">
            <span className="grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-accent text-accent-fg"><FileCheckIcon size={22} /></span>
            <span className="min-w-0 flex-1">
              <span className="block text-[18px] font-bold">Check your eligibility</span>
              <span className="mt-1 block text-[14px] text-muted">See if you&apos;re likely to get a loan, and how much.</span>
            </span>
            <ArrowRight size={20} className="shrink-0 transition group-hover:translate-x-1" />
          </Link>
        </div>
      </section>
      <section className="lite bg-bg py-14 md:py-20">
        <div className="wrap">
          <SectionHead title="Shop by EMI" />
          <div className="mt-8"><MonthlyBands /></div>
        </div>
      </section>
    </main>
  );
}
