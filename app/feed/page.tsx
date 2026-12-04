import { Suspense } from "react";
import { FeedApp } from "@/components/feed/app";

export const metadata = { title: { absolute: "Autobahn Cars — pre-owned cars in BTM Layout, Bengaluru" } };

export default function Feed() {
  return <Suspense fallback={<div className="fixed inset-0 bg-black" />}><FeedApp /></Suspense>;
}
