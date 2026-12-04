import { notFound } from "next/navigation";
import { Suspense } from "react";
import { FeedApp } from "@/components/feed/app";
import { cars, getCar } from "@/lib/cars";
import { carMetadata } from "@/lib/meta";

type P = { params: Promise<{ slug: string }> };
export const dynamicParams = false;
export const generateStaticParams = () => cars.map((c) => ({ slug: c.slug }));
export async function generateMetadata({ params }: P) {
  const car = getCar((await params).slug);
  return car ? carMetadata(car, `/feed/cars/${car.slug}/`) : {};
}

/** A shared link opens the app on this car, with similar cars after it. */
export default async function FeedCar({ params }: P) {
  const { slug } = await params;
  if (!getCar(slug)) notFound();
  return <Suspense fallback={<div className="fixed inset-0 bg-black" />}><FeedApp start={slug} /></Suspense>;
}
