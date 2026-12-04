import { Suspense } from "react";
import { GarageShop } from "@/components/garage/shop";

export const metadata = { title: "Shop all cars" };

export default function GarageCars() {
  return (
    <main>
      <Suspense fallback={<div className="h-screen" />}><GarageShop /></Suspense>
    </main>
  );
}
