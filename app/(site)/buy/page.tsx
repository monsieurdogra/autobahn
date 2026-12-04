import { Suspense } from "react";
import { BuyList } from "@/components/site/buy-list";

export const metadata = { title: "Buy a car" };

export default function Buy() {
  return <Suspense><BuyList /></Suspense>;
}
