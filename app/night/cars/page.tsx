import { Suspense } from "react";
import { BBrowse } from "@/components/night/browse";

export const metadata = { title: "All cars" };

export default function NightCars() {
  return (
    <main className="pt-16">
      <Suspense fallback={<div className="h-screen" />}><BBrowse /></Suspense>
    </main>
  );
}
