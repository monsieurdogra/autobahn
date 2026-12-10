import type { Metadata } from "next";
import { type Car, formatKm, formatPrice, fullTitle, ownerLabel, photo } from "./cars";
import { SITE } from "./site";

/*
 * Search and link-preview data: page titles and descriptions, canonical links, social preview images,
 * and schema.org structured data (the dealer, each car, breadcrumbs). Facts come from SITE and the
 * inventory only.
 */

export const DEFAULT_IMAGE = { url: "/og/home.jpg", width: 1200, height: 630, alt: "Autobahn Cars, BTM Layout, Bengaluru" };

/** The home page's title and description, for whichever home goes live. */
export const HOME = {
  title: "Autobahn Cars — pre-owned and luxury cars in BTM Layout, Bengaluru",
  description:
    "Hand-picked pre-owned cars in Bangalore, from everyday hatchbacks to Mercedes-Benz, BMW and Audi. Visit our BTM Layout showroom, open every day 10 am – 8 pm, or ask us on WhatsApp.",
};

export const PAGES = {
  buy: {
    title: "Used cars for sale in Bengaluru",
    description: "Browse our pre-owned cars in Bangalore by budget, brand, body type, fuel and gearbox. Every car is checked before it joins our showroom floor in BTM Layout.",
  },
  sell: {
    title: "Sell your car in Bengaluru",
    description: "Share details and photos of your vehicle. We'll get in touch with a transparent, no-pressure offer. Autobahn Cars, BTM Layout, Bengaluru.",
  },
  compare: {
    title: "Compare cars",
    description: "Pick any of our cars and compare price, kilometres, year, fuel, gearbox and ownership side by side.",
  },
  finance: {
    title: "Car finance and EMI calculator",
    description: "Estimate the EMI on a pre-owned car and ask us about a loan. Autobahn Cars works with preferred lenders to arrange finance, in BTM Layout, Bengaluru.",
  },
  eligibility: {
    title: "Car loan eligibility check",
    description: "See if you're likely to get a used car loan, how much, and the EMI, in a minute. Then send it to Autobahn Cars on WhatsApp and we'll help with the loan.",
  },
  about: {
    title: "Our story",
    description: "Autobahn Cars is a multi-brand pre-owned car showroom in BTM Layout, Bengaluru: curated cars, transparent conversations, finance and exchange in-house.",
  },
  inspection: {
    title: "How we inspect every car",
    description: "Paperwork, brand service history, body and paint, flood damage, engine, underbody, electricals, tyres and brakes, and a test drive: the checks every Autobahn car passes before it goes on sale.",
  },
  visit: {
    title: "Visit the showroom",
    description: `Autobahn Cars, ${SITE.address}. Open ${SITE.hours}. Call or WhatsApp ${SITE.phone}.`,
  },
};

type PageInput = { title: string; description: string; path: string; absolute?: boolean; image?: typeof DEFAULT_IMAGE };

/** Title, description, canonical link and link preview for a page. */
export function pageMeta({ title, description, path, absolute, image = DEFAULT_IMAGE }: PageInput): Metadata {
  return {
    title: absolute ? { absolute: title } : title,
    description,
    alternates: { canonical: path },
    openGraph: { title, description, url: path, siteName: SITE.name, images: [image], type: "website", locale: "en_IN" },
    twitter: { card: "summary_large_image", title, description, images: [image.url] },
  };
}

/** A car page: what it is and its price in the title; the key facts in the description; its own preview image. */
export function carMetadata(car: Car, path: string): Metadata {
  return pageMeta({
    title: `${fullTitle(car)} · ${formatPrice(car.price)}`,
    description: `Used ${fullTitle(car)} for sale in Bengaluru: ${formatKm(car.km)}, ${car.fuel}, ${car.transmission}, ${ownerLabel(car.owners)}. ${formatPrice(car.price)} at Autobahn Cars, BTM Layout.`,
    path,
    image: car.noOg ? { url: photo(car, 0), width: 800, height: 600, alt: fullTitle(car) } : { url: `/og/${car.slug}.jpg`, width: 1200, height: 630, alt: fullTitle(car) },
  });
}

// ---------- structured data (schema.org JSON-LD) ----------

const abs = (path: string) => new URL(path, SITE.url + "/").toString();
const DEALER_ID = () => abs("/#dealer");

/** The showroom: name, address, phone, hours and map. On every page of the site. */
export function dealerLd() {
  return {
    "@context": "https://schema.org",
    "@type": "AutoDealer",
    "@id": DEALER_ID(),
    name: SITE.name,
    url: abs("/"),
    image: abs(DEFAULT_IMAGE.url),
    telephone: `+${SITE.phoneRaw}`,
    address: {
      "@type": "PostalAddress",
      streetAddress: SITE.street,
      addressLocality: SITE.locality,
      addressRegion: SITE.region,
      postalCode: SITE.postcode,
      addressCountry: "IN",
    },
    openingHoursSpecification: [{
      "@type": "OpeningHoursSpecification",
      dayOfWeek: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"],
      opens: "10:00",
      closes: "20:00",
    }],
    hasMap: SITE.maps,
    areaServed: "Bengaluru",
  };
}

/** One car for sale: the vehicle's facts and its offer (price, availability, seller). */
export function carLd(car: Car, path: string) {
  return {
    "@context": "https://schema.org",
    "@type": "Car",
    name: fullTitle(car),
    url: abs(path),
    image: Array.from({ length: Math.min(car.photos, 5) }, (_, i) => abs(photo(car, i))),
    brand: { "@type": "Brand", name: car.brand },
    model: car.model,
    ...(car.variant ? { vehicleConfiguration: car.variant } : {}),
    vehicleModelDate: String(car.year),
    bodyType: car.body,
    fuelType: car.fuel,
    vehicleTransmission: car.transmission,
    mileageFromOdometer: { "@type": "QuantitativeValue", value: car.km, unitCode: "KMT" },
    numberOfPreviousOwners: car.owners,
    seatingCapacity: car.seats,
    ...(car.colour ? { color: car.colour } : {}),
    itemCondition: "https://schema.org/UsedCondition",
    offers: {
      "@type": "Offer",
      price: car.price,
      priceCurrency: "INR",
      availability: car.status === "reserved" ? "https://schema.org/Reserved" : "https://schema.org/InStock",
      url: abs(path),
      seller: { "@id": DEALER_ID() },
    },
  };
}

/** The trail above a page, e.g. Home › Buy a car › 2021 BMW 3 Series. */
export function breadcrumbLd(items: { name: string; path: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((it, i) => ({ "@type": "ListItem", position: i + 1, name: it.name, item: abs(it.path) })),
  };
}
