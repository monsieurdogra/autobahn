import { Eligibility, type PickCar } from "@/components/shared/eligibility";
import { DocIcon } from "@/components/shared/icons";
import { cars, formatPrice } from "@/lib/cars";
import { DOCUMENTS } from "@/lib/eligibility";
import { PAGES, pageMeta } from "@/lib/seo";

export const metadata = pageMeta({ ...PAGES.eligibility, path: "/finance/eligibility/" });

const PICK: PickCar[] = [...cars]
  .sort((a, b) => a.name.localeCompare(b.name) || b.year - a.year)
  .map((c) => ({ slug: c.slug, label: `${c.year} ${c.name}${c.variant ? ` ${c.variant}` : ""} · ${formatPrice(c.price)}`, price: c.price, year: c.year }));

export default function EligibilityPage() {
  return (
    <main className="pt-24 md:pt-32">
      <div className="wrap">
        <h1 className="font-display text-[40px] leading-[0.98] md:text-[68px]">Loan eligibility</h1>
        <p className="mt-4 max-w-xl text-[16px] leading-relaxed text-muted md:text-[18px]">
          See if you&apos;re likely to get a loan, how much, and the EMI. Nothing is sent unless you choose to send it to us.
        </p>
        <div className="mt-10"><Eligibility cars={PICK} /></div>
      </div>
      <section className="lite mt-16 bg-bg py-14 md:mt-24 md:py-20">
        <div className="wrap">
          <h2 className="font-display text-[30px] leading-[1.05] md:text-[42px]">Documents for the loan</h2>
          <p className="mt-2 max-w-xl text-[15px] text-muted md:text-[16px]">What banks usually ask for when the loan is filed. We help you put it together.</p>
          <div className="mt-8 grid gap-3 md:grid-cols-2 md:gap-4">
            {([["Salaried", DOCUMENTS.salaried], ["Self-employed", DOCUMENTS.self]] as const).map(([t, list]) => (
              <div key={t} className="surface p-6 md:p-8">
                <div className="flex items-center gap-3">
                  <span className="grid h-11 w-11 place-items-center rounded-xl bg-accent/15 text-accent"><DocIcon size={20} /></span>
                  <h3 className="text-[19px] font-bold">{t}</h3>
                </div>
                <ul className="mt-5 grid gap-2.5 text-[15px]">
                  {list.map((d) => <li key={d} className="flex gap-3"><span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-accent" />{d}</li>)}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </section>
    </main>
  );
}
