import Link from "next/link";
import { notFound } from "next/navigation";
import { AddButton } from "@/components/garage/add-button";
import { badgesFor } from "@/components/garage/badges";
import { ProductCard } from "@/components/garage/card";
import { GarageBuyBar } from "@/components/garage/pdp";
import { Price } from "@/components/garage/store";
import { CarImage, factList, SpecTable } from "@/components/shared/car-bits";
import { EMIWidget } from "@/components/shared/emi";
import { Gallery } from "@/components/shared/gallery";
import { ChevronDown, ClockIcon, PinIcon, WhatsAppIcon } from "@/components/shared/icons";
import { ShareButton } from "@/components/shared/share";
import { cars, fullTitle, getCar, photos, similar } from "@/lib/cars";
import { EMI_TERMS } from "@/lib/finance";
import { carMetadata } from "@/lib/meta";
import { toSearch } from "@/lib/query";
import { PROMISES, SITE, waCar, waTestDrive } from "@/lib/site";

type P = { params: Promise<{ slug: string }> };
export const dynamicParams = false;
export const generateStaticParams = () => cars.map((c) => ({ slug: c.slug }));
export async function generateMetadata({ params }: P) {
  const car = getCar((await params).slug);
  return car ? carMetadata(car, `/garage/cars/${car.slug}/`) : {};
}

function Section({ title, children, open }: { title: string; children: React.ReactNode; open?: boolean }) {
  return (
    <details open={open} className="group border-b border-line">
      <summary className="flex cursor-pointer list-none items-center justify-between py-5 text-lg font-semibold [&::-webkit-details-marker]:hidden">
        {title} <ChevronDown size={20} className="transition group-open:rotate-180" />
      </summary>
      <div className="pb-6">{children}</div>
    </details>
  );
}

export default async function GarageCar({ params }: P) {
  const car = getCar((await params).slug);
  if (!car) notFound();
  const path = `/garage/cars/${car.slug}/`;
  const list = photos(car);

  return (
    <main className="pb-24 md:pb-0">
      <nav className="mx-auto flex max-w-[1320px] items-center gap-2 px-4 pt-5 text-[13px] text-muted md:px-8" aria-label="Breadcrumb">
        <Link href="/garage/cars/" className="hover:text-fg">Shop</Link> /
        <Link href={`/garage/cars/${toSearch({ bodies: [car.body] })}`} className="hover:text-fg">{car.body === "SUV" ? "SUVs" : `${car.body}s`}</Link> /
        <span className="truncate text-fg">{car.name}</span>
      </nav>

      <section className="mx-auto mt-4 grid max-w-[1320px] gap-8 px-4 md:px-8 lg:grid-cols-12 lg:gap-12">
        <div className="lg:col-span-7">
          <Gallery car={car} className="md:hidden" rounded="rounded-[18px]" />
          <div className="hidden gap-3 md:grid md:grid-cols-2">
            {list.map((n) => (
              <CarImage key={n} car={car} i={n} eager={n === 0} alt={n === 0 ? undefined : `${car.name}, photo ${n + 1}`}
                className={`w-full rounded-[18px] ${n === 0 ? "col-span-2 aspect-[4/3]" : "aspect-[4/3]"}`} sizes={n === 0 ? "60vw" : "30vw"} />
            ))}
          </div>
        </div>

        <div className="lg:col-span-5">
          <div className="lg:sticky lg:top-24">
            <div className="flex flex-wrap gap-1.5">
              {badgesFor(car).map((b) => <span key={b} className="rounded-full bg-accent/10 px-2.5 py-1 text-[12px] font-semibold text-accent">{b}</span>)}
              <span className="rounded-full bg-card px-2.5 py-1 text-[12px] font-semibold">{car.year} · {car.body}</span>
            </div>
            <h1 className="mt-4 font-display text-[40px] leading-[0.95] md:text-[52px]">{car.name}</h1>
            <p className="mt-2 text-muted">{car.variant}</p>
            <Price price={car.price} className="mt-5 block font-display text-[36px] leading-none" />

            <dl className="mt-6 grid grid-cols-3 gap-2">
              {factList(car).map((f) => (
                <div key={f.label} className="rounded-2xl bg-card px-3 py-3">
                  <dt className="text-[11px] text-muted">{f.label}</dt>
                  <dd className="mt-0.5 text-[14px] font-semibold tnum">{f.value}</dd>
                </div>
              ))}
            </dl>

            <div className="mt-6 grid gap-2">
              <AddButton slug={car.slug} name={car.name} variant="full" className="hidden w-full md:inline-flex" />
              <a href={waCar(car, path)} target="_blank" rel="noopener" className="flex h-14 items-center justify-center gap-2 rounded-full bg-wa text-[15px] font-semibold text-white">
                <WhatsAppIcon size={18} /> Is it still available?
              </a>
              <div className="flex items-center justify-between gap-2 pt-1">
                <a href={waTestDrive(car, path)} target="_blank" rel="noopener" className="text-sm font-semibold underline underline-offset-4">Book a test drive</a>
                <ShareButton title={fullTitle(car)} path={path} />
              </div>
            </div>

            <ul className="mt-6 grid gap-2.5 rounded-2xl bg-card p-4 text-sm">
              <li className="flex gap-2.5"><PinIcon size={18} className="shrink-0 text-accent" /> On the floor at our BTM Layout showroom</li>
              <li className="flex gap-2.5"><ClockIcon size={18} className="shrink-0 text-accent" /> {SITE.hours}</li>
            </ul>

            <div className="mt-4 border-t border-line">
              <Section title="The details" open><SpecTable car={car} /></Section>
              <Section title="Pay monthly">
                <EMIWidget price={car.price} />
                <p className="mt-3 text-xs text-muted">“Per month” prices on this site assume {EMI_TERMS}.</p>
              </Section>
              <Section title="What comes with it">
                <ul className="grid gap-4">{PROMISES.map((p) => <li key={p.title}><p className="font-semibold">{p.title}</p><p className="mt-1 text-sm text-muted">{p.body}</p></li>)}</ul>
              </Section>
              <Section title="Trade in your car">
                <p className="text-sm text-muted">Put your current car towards this one. Send its details and we&apos;ll price it, usually the same day.</p>
                <Link href="/garage/sell/" className="mt-3 inline-block text-sm font-semibold underline underline-offset-4">Get a price for your car</Link>
              </Section>
            </div>
          </div>
        </div>
      </section>

      <section className="mt-20 md:mt-28">
        <h2 className="mx-auto max-w-[1320px] px-4 font-display text-[36px] leading-none md:px-8 md:text-[48px]">You might also like</h2>
        <div className="no-scrollbar mx-auto mt-8 flex max-w-[1320px] snap-x gap-3 overflow-x-auto scroll-px-4 px-4 md:grid md:grid-cols-4 md:gap-4 md:px-8">
          {similar(car, 4).map((c) => <ProductCard key={c.slug} car={c} className="w-[62vw] shrink-0 snap-start md:w-auto" />)}
        </div>
      </section>

      <GarageBuyBar car={car} path={path} />
    </main>
  );
}
