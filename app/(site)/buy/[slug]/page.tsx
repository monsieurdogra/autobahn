import Link from "next/link";
import { notFound } from "next/navigation";
import { CompareWith } from "@/components/site/compare-with";
import { CarRail } from "@/components/site/rail";
import { StickyCarBar } from "@/components/shared/contact";
import { EMIWidget } from "@/components/shared/emi";
import { TestDriveButton } from "@/components/shared/test-drive";
import { Gallery } from "@/components/shared/gallery";
import {
  CalendarIcon, ChevronRight, FuelIcon, GaugeIcon, GearIcon, PhoneIcon, SeatIcon, SteeringIcon, UserIcon, WhatsAppIcon,
} from "@/components/shared/icons";
import { ShareButton } from "@/components/shared/share";
import { lakh } from "@/lib/brands";
import { cars, formatKm, formatPrice, fullTitle, getCar, ownerLabel, similar } from "@/lib/cars";
import { formatMonthly } from "@/lib/finance";
import { buyHref } from "@/lib/links";
import { breadcrumbLd, carLd, carMetadata } from "@/lib/seo";
import { JsonLd } from "@/components/shared/json-ld";
import { tel, waCar, waTestDrive } from "@/lib/site";

type P = { params: Promise<{ slug: string }> };
/** Keep "E-Class" on one line. */
const nb = (s: string) => s.replace(/-/g, "\u2011");
export const dynamicParams = false;
export const generateStaticParams = () => cars.map((c) => ({ slug: c.slug }));
export async function generateMetadata({ params }: P) {
  const car = getCar((await params).slug);
  return car ? carMetadata(car, `/buy/${car.slug}/`) : {};
}

/** Car photos left, details + CTA right; the specs sit under the photos and the EMI calculator under the details. */
export default async function CarPage({ params }: P) {
  const car = getCar((await params).slug);
  if (!car) notFound();
  const path = `/buy/${car.slug}/`;
  const facts = [
    { icon: CalendarIcon, k: "Year", v: String(car.year) },
    { icon: GaugeIcon, k: "Kilometres", v: formatKm(car.km) },
    { icon: FuelIcon, k: "Fuel", v: car.fuel },
    { icon: GearIcon, k: "Gearbox", v: car.transmission },
    { icon: UserIcon, k: "Ownership", v: ownerLabel(car.owners) },
    { icon: SeatIcon, k: "Seats", v: String(car.seats) },
  ];
  const specs: [string, string][] = [
    ["Make", car.brand], ["Model", car.model], ["Variant", car.variant || "—"], ["Body type", car.body],
    ["Year", String(car.year)], ["Kilometres", formatKm(car.km)], ["Fuel", car.fuel], ["Gearbox", car.transmission],
    ["Ownership", ownerLabel(car.owners)], ["Seats", String(car.seats)], ["Colour", car.colour ?? "Ask us"], ["Registration", car.regState || "Ask us"],
    ...([["Engine", car.engine], ["Power", car.power], ["Torque", car.torque]].filter(([, v]) => v) as [string, string][]),
  ];

  return (
    <main className="wrap pb-32 pt-20 md:pt-28">
      <JsonLd data={[carLd(car, path), breadcrumbLd([{ name: "Home", path: "/" }, { name: "Buy a car", path: "/buy/" }, { name: fullTitle(car), path }])]} />
      <div className="flex flex-wrap items-center justify-between gap-4">
        <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-[13px] font-medium text-muted">
          <Link href="/buy/" className="hover:text-fg">Buy a car</Link><ChevronRight size={14} />
          <Link href={buyHref({ brands: [car.brand] })} className="hover:text-fg">{car.brand}</Link><ChevronRight size={14} />
          <span className="text-fg">{car.model}</span>
        </nav>
        <CompareWith car={car} />
      </div>

      {/* phones: photos, details, specs, EMI. Desktop: photos then specs on the left; details then EMI on the right. */}
      <div className="mt-5 flex flex-col gap-6 lg:grid lg:grid-cols-[minmax(0,7fr)_minmax(0,4.3fr)] lg:items-start lg:gap-8">
        <div className="contents lg:flex lg:flex-col lg:gap-6">
          <div className="order-1"><Gallery car={car} rounded="rounded-[var(--radius)]" aspect="aspect-[4/3]" /></div>
          <section className="surface order-3 p-5 md:p-7">
            <h2 className="font-display text-[24px] md:text-[28px]">Specifications</h2>
            <dl className="mt-5 grid sm:grid-cols-2 sm:gap-x-8">
              {specs.map(([k, v]) => (
                <div key={k} className="flex items-baseline justify-between gap-6 border-t border-line py-3.5">
                  <dt className="text-[14px] text-muted">{k}</dt><dd className="text-right text-[14px] font-semibold">{v}</dd>
                </div>
              ))}
            </dl>
            {car.description && <p className="mt-6 whitespace-pre-line border-t border-line pt-5 text-[15px] leading-relaxed text-muted">{car.description}</p>}
            {!!car.features?.length && (
              <ul className="mt-5 flex flex-wrap gap-2">{car.features.map((f) => <li key={f} className="chip !text-[13px]">{f}</li>)}</ul>
            )}
          </section>
        </div>

        <div className="contents lg:flex lg:flex-col lg:gap-6">
          <aside className="surface order-2 p-5 md:p-7">
            <h1 className="font-display text-[28px] leading-[1.1] md:text-[34px]">{car.year} {car.brand} {nb(car.model)}</h1>
            <p className="mt-1.5 text-[15px] text-muted">{car.variant}</p>
            <div className="mt-5 flex items-end justify-between gap-4 rounded-2xl bg-soft p-4">
              <div>
                <p className="text-[13px] font-semibold text-muted">Price</p>
                <p className="mt-1 text-[36px] font-extrabold leading-none tracking-[-0.03em] tnum">{lakh(car.price)}</p>
              </div>
              <div className="text-right">
                <p className="text-[13px] font-semibold text-muted">EMI from</p>
                <p className="mt-1 text-[18px] font-bold tnum">{formatMonthly(car.price)}<span className="text-[13px] font-medium text-muted">/mo</span></p>
              </div>
            </div>
            <dl className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-3">
              {facts.map((f) => (
                <div key={f.k} className="rounded-xl border border-line p-3">
                  <f.icon size={18} className="text-accent" />
                  <dt className="mt-2 text-[11px] font-medium text-muted">{f.k}</dt>
                  <dd className="text-[14px] font-semibold tnum">{f.v}</dd>
                </div>
              ))}
            </dl>
            <div className="mt-5 grid gap-2">
              <a href={waCar(car, path)} target="_blank" rel="noopener" className="flex h-14 items-center justify-center gap-2 rounded-[var(--btn-radius)] bg-wa text-[15px] font-semibold text-white transition hover:brightness-110"><WhatsAppIcon size={18} /> Check availability</a>
              <div className="grid grid-cols-2 gap-2">
                <TestDriveButton slug={car.slug} title={fullTitle(car)} waHref={waTestDrive(car, path)} className="ghost-btn h-12 px-3 text-[14px]"><SteeringIcon size={16} /> Test drive</TestDriveButton>
                <a href={tel} className="ghost-btn h-12 px-3 text-[14px]"><PhoneIcon size={15} /> Call</a>
              </div>
            </div>
            <div className="mt-4 flex justify-end text-[13px] text-muted"><ShareButton title={fullTitle(car)} path={path} /></div>
          </aside>
          <section id="emi" className="inv order-4 rounded-[var(--radius)] p-5 md:p-7">
            <h2 className="font-display text-[24px] md:text-[28px]">EMI calculator</h2>
            <EMIWidget price={car.price} className="mt-5" />
            <Link href={`/finance/eligibility/?car=${car.slug}`} className="group mt-4 inline-flex items-center gap-1.5 text-[14px] font-semibold text-accent">
              Check your loan eligibility <span className="transition group-hover:translate-x-0.5">→</span>
            </Link>
          </section>
        </div>
      </div>

      <section className="mt-16">
        <CarRail title="Similar cars" cars={similar(car, 8)} href={buyHref({ bodies: [car.body] })} />
      </section>

      <StickyCarBar car={car} path={path} price={formatPrice(car.price)} />
    </main>
  );
}
