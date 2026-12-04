import { SellForm } from "@/components/shared/contact";

export const metadata = { title: "Sell your car" };

export default function GarageSell() {
  return (
    <main className="mx-auto grid max-w-[1320px] gap-10 px-4 pt-8 md:px-8 md:pt-14 lg:grid-cols-2">
      <div>
        <h1 className="font-display text-[56px] leading-[0.92] md:text-[84px]">We&apos;ll buy your car.</h1>
        <p className="mt-5 max-w-md text-[17px] text-fg/75">Sell it outright, or put it towards one of ours. Here&apos;s how it goes:</p>
        <ol className="mt-8 grid gap-3">
          {["Fill in four details. WhatsApp opens with them.", "Send a few photos in the same chat.", "Get a price, usually the same day.", "We sort the paperwork and pick it up."].map((s, i) => (
            <li key={s} className="flex items-center gap-4 rounded-2xl bg-card p-4"><span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-accent font-display text-lg text-accent-fg">{i + 1}</span>{s}</li>
          ))}
        </ol>
      </div>
      <div className="rounded-[28px] bg-[#e8e0fa] p-6 md:p-10">
        <SellForm field="bg-card rounded-2xl" button="rounded-full h-14" />
      </div>
    </main>
  );
}
