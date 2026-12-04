import { VisitDetails } from "@/components/shared/contact";
import { BReviews } from "@/components/night/reviews";

export const metadata = { title: "Visit the showroom" };

export default function NightVisit() {
  return (
    <main className="pt-32">
      <div className="mx-auto max-w-[1400px] px-5 md:px-10">
        <p className="text-xs uppercase tracking-[0.2em] text-accent">Visit</p>
        <h1 className="mt-4 font-display text-[12vw] leading-[0.88] sm:text-6xl md:text-8xl">Come and drive one.</h1>
        <p className="mt-6 max-w-lg text-muted">Every car on this site is on our floor in BTM Layout. Message ahead and we&apos;ll have the one you want ready for a test drive.</p>
        <VisitDetails className="mt-14" />
      </div>
      <div className="mt-32"><BReviews /></div>
    </main>
  );
}
