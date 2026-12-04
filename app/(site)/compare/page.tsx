import { Suspense } from "react";
import { ComparePage } from "@/components/site/compare-page";

export const metadata = { title: "Compare cars" };

export default function Compare() {
  return <Suspense><ComparePage /></Suspense>;
}
