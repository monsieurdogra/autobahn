import { Suspense } from "react";
import { FeedApp } from "@/components/feed/app";

export const metadata = { title: "All cars" };

export default function FeedCars() {
  return <Suspense fallback={<div className="fixed inset-0 bg-black" />}><FeedApp /></Suspense>;
}
