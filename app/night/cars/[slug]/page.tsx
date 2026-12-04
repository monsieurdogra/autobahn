import { notFound } from "next/navigation";
import { BRail } from "@/components/night/rail";
import { BackLink } from "@/components/shared/back-link";
import { factList, SpecTable } from "@/components/shared/car-bits";
import { CarActions, StickyCarBar } from "@/components/shared/contact";
import { EMIWidget } from "@/components/shared/emi";
import { Gallery } from "@/components/shared/gallery";
import { cars, formatPrice, getCar, similar } from "@/lib/cars";
import { carMetadata } from "@/lib/meta";
import { PROMISES, SITE } from "@/lib/site";

type P = { params: Promise<{ slug: string }> };
export const dynamicParams = false;
export const generateStaticParams = () => cars.map((c) => ({ slug: c.slug }));
export async function generateMetadata({ params }: P) {
  const car = getCar((await params).slug);
  return car ? carMetadata(car, `/night/cars/${car.slug}/`) : {};
}

export default async function NightCar({ params }: P) {
  const car = getCar((await params).slug);
  if (!car) notFound();
  const path = `/night/cars/${car.slug}/`;

  return (
    <main className="pb-24 pt-20 md:pb-0">
      <div className="mx-auto max-w-[1400px] px-5 md:px-10">
        <BackLink dir="night" fallback="/night/cars/" className="uppercase tracking-[0.14em]" />
      </div>

      <section className="mx-auto mt-6 grid max-w-[1400px] gap-10 px-5 md:px-10 lg:grid-cols-12">
        <Gallery car={car} className="lg:col-span-8" rounded="rounded-ui" vtName={`car-${car.slug}`} />
        <div className="lg:col-span-4">
          <div className="lg:sticky lg:top-24">
            <p className="text-xs uppercase tracking-[0.18em] text-muted">
              {car.year} · {car.body}
              {car.status === "reserved" && <span className="ml-2 rounded-ui bg-accent px-2 py-0.5 font-bold text-accent-fg">Reserved</span>}
            </p>
            <h1 className="mt-3 font-display text-4xl leading-[0.9] md:text-5xl">{car.name}</h1>
            <p className="mt-3 text-muted">{car.variant}</p>
            <p className="mt-6 wide text-4xl font-extrabold text-accent tnum md:text-5xl">{formatPrice(car.price)}</p>

            <dl className="mt-8 grid grid-cols-2 gap-px overflow-hidden rounded-ui bg-line">
              {factList(car).map((f) => (
                <div key={f.label} className="bg-card p-4">
                  <dt className="text-[11px] uppercase tracking-[0.16em] text-muted">{f.label}</dt>
                  <dd className="mt-1 text-lg font-semibold tnum">{f.value}</dd>
                </div>
              ))}
            </dl>

            <CarActions car={car} path={path} className="mt-6" />
            <p className="mt-5 text-sm text-muted">{SITE.addressShort} · {SITE.hours} · <a href={SITE.maps} target="_blank" rel="noopener" className="text-fg underline underline-offset-4">Directions</a></p>
          </div>
        </div>
      </section>

      <section className="mx-auto mt-28 grid max-w-[1400px] gap-14 px-5 md:px-10 lg:grid-cols-12">
        <div className="lg:col-span-7">
          <h2 className="font-display text-4xl">The details</h2>
          <SpecTable car={car} className="mt-6" />
        </div>
        <div className="lg:col-span-5">
          <h2 className="font-display text-4xl">Per month</h2>
          <EMIWidget price={car.price} className="mt-6 rounded-ui border border-line bg-card p-6" />
        </div>
      </section>

      <section className="mx-auto mt-24 grid max-w-[1400px] gap-8 px-5 sm:grid-cols-2 md:px-10 lg:grid-cols-4">
        {PROMISES.map((p) => (
          <div key={p.title} className="border-t-2 border-accent pt-5">
            <h3 className="font-semibold">{p.title}</h3>
            <p className="mt-2 text-sm text-muted">{p.body}</p>
          </div>
        ))}
      </section>

      <div className="mt-28"><BRail cars={similar(car, 8)} title="Close matches" /></div>

      <StickyCarBar car={car} path={path} price={formatPrice(car.price)} />
    </main>
  );
}
