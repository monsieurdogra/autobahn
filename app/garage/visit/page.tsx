import { VisitDetails } from "@/components/shared/contact";

export const metadata = { title: "Visit the showroom" };

export default function GarageVisit() {
  return (
    <main className="mx-auto max-w-[1320px] px-4 pt-8 md:px-8 md:pt-14">
      <h1 className="font-display text-[56px] leading-[0.92] md:text-[84px]">Come and drive one.</h1>
      <p className="mt-5 max-w-lg text-[17px] text-fg/75">Every car on this site is on our floor in BTM Layout. Book a viewing from your garage and we&apos;ll have them ready.</p>
      <VisitDetails className="mt-10 rounded-[28px] bg-card p-6 md:p-8" mapClass="rounded-2xl" />
    </main>
  );
}
