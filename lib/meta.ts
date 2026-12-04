import type { Metadata } from "next";
import { type Car, formatKm, formatPrice, fullTitle } from "./cars";

/** Title, description and WhatsApp/social preview image for a car page. */
export function carMetadata(car: Car, path: string): Metadata {
  const t = `${fullTitle(car)} · ${formatPrice(car.price)}`;
  const d = `${car.year} · ${formatKm(car.km)} · ${car.fuel} · ${car.transmission} · ${car.owners === 1 ? "1st" : car.owners === 2 ? "2nd" : `${car.owners}rd`} owner. At Autobahn Cars, BTM Layout, Bengaluru.`;
  const image = { url: `/og/${car.slug}.jpg`, width: 1200, height: 630, alt: fullTitle(car) };
  return {
    title: t,
    description: d,
    alternates: { canonical: path },
    openGraph: { title: t, description: d, url: path, siteName: "Autobahn Cars", images: [image], type: "website", locale: "en_IN" },
    twitter: { card: "summary_large_image", title: t, description: d, images: [image.url] },
  };
}
