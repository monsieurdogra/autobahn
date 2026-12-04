import { PlusIcon } from "@/components/shared/icons";
import { cars } from "@/lib/cars";
import { FAQS } from "@/lib/faq";
import { buyHref } from "@/lib/links";
import { CarRail } from "./rail";
import { SectionHead } from "./ui";

/** Every car at or under ₹10 lakh, newest first. */
export const under10 = () => cars.filter((c) => c.price <= 10e5).sort((a, b) => b.year - a.year || a.price - b.price);

export function Under10({ className = "py-12 md:py-16" }: { className?: string }) {
  return (
    <section className={className}>
      <div className="wrap"><CarRail title="Cars under ₹10 lakh" cars={under10().slice(0, 12)} href={buyHref({ max: 10e5 })} /></div>
    </section>
  );
}

/** Questions at the bottom of the page: native details/summary, so it works without JavaScript. */
export function Faqs({ className = "py-12 md:py-16" }: { className?: string }) {
  return (
    <section className={className}>
      <div className="wrap grid grid-cols-1 gap-8 lg:grid-cols-[0.8fr_1.2fr] lg:gap-16">
        <SectionHead title="Questions, answered" sub="Anything else, ask us on WhatsApp or tap the chat." className="self-start lg:sticky lg:top-28" />
        <div className="border-t border-line">
          {FAQS.map((f) => (
            <details key={f.q} className="faq group border-b border-line">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-6 py-5 text-[17px] font-semibold md:text-[19px]">
                {f.q}
                <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full border border-line transition group-open:rotate-45 group-open:border-accent group-open:bg-accent group-open:text-accent-fg">
                  <PlusIcon size={16} />
                </span>
              </summary>
              <p className="max-w-2xl pb-6 pr-12 text-[15px] leading-relaxed text-muted md:text-[16px]">{f.a}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
