import Link from "next/link";
import { VisitDetails } from "@/components/shared/contact";
import { ArrowLeft } from "@/components/shared/icons";

export const metadata = { title: "Visit the showroom" };

export default function FeedVisit() {
  return (
    <main className="mx-auto max-w-4xl px-5 pb-24 pt-6">
      <Link href="/feed/" className="inline-flex items-center gap-2 text-sm text-muted"><ArrowLeft size={16} /> Back to the feed</Link>
      <h1 className="mt-6 font-display text-[44px] leading-[0.95]">Come and drive one.</h1>
      <p className="mt-3 max-w-md text-white/70">Every car in the feed is on our floor in BTM Layout. Message ahead and we&apos;ll have your saved cars ready.</p>
      <VisitDetails className="mt-8 rounded-3xl bg-card p-5" />
    </main>
  );
}
