import Link from "next/link";
import { f2 } from "@/lib/fonts-site";

export const metadata = { title: "Homepage options" };

const HOMES = [
  {
    href: "/home-1/", tag: "Home 1", name: "Lights on", img: "/stock/m4-1400.webp", pos: "50% 55%",
    swatch: ["#0a0a0b", "#1c1c1f", "#e1262d", "#f4f4f2"], font: "Manrope",
    look: "The headlights switch on, then a spotlight finds the car, then the page slides up over it. Dark all the way down, with rounded cards, a logo grid and a compare where the key rows fill in as you pick two cars.",
  },
  {
    href: "/home-2/", tag: "Home 2", name: "Search first", img: "/cars/2022-mercedes-benz-e-class-e-350d-amg-line/hero-0-md.webp", pos: "50% 60%",
    swatch: ["#ffffff", "#0b0b0c", "#d42a2f", "#f3f3f4"], font: "Plus Jakarta Sans",
    look: "A marketplace in the brand's colours: search and filters on a white first screen with touches of red, the featured car beside it, then black bands for brands and Why Autobahn.",
  },
  {
    href: "/night/", tag: "Night Drive", name: "Cinematic", img: "/stock/night-1300.webp", pos: "45% 60%",
    swatch: ["#0a0a0b", "#141416", "#e1262d", "#f2f1ee"], font: "Archivo Expanded",
    look: "Bold and cinematic: wide uppercase type, a full-screen hero that settles as you scroll, a budget slider that shows where the cars sit, shop-by-purpose tiles and a red sell banner.",
  },
];

export default function Chooser() {
  return (
    <main className={`${f2.variable} min-h-screen bg-[#f6f7f9] px-5 py-12 text-slate-900 md:px-10 md:py-16`} style={{ fontFamily: "var(--f-2)" }}>
      <div className="mx-auto max-w-[1320px]">
        <p className="text-[14px] font-semibold text-slate-500">Autobahn Cars · website redesign</p>
        <h1 className="mt-3 text-[40px] font-extrabold leading-[1.05] tracking-[-0.03em] md:text-[60px]">Three website options</h1>
        <p className="mt-4 max-w-2xl text-[17px] leading-relaxed text-slate-600">
          Each has its own colours, font and layout all the way down. All three have the chat assistant, cars under ₹10 lakh, FAQs and the photo slideshow on car cards. The admin dashboard is <a href="/admin/" className="font-semibold text-[#d42a2f] underline-offset-4 hover:underline">here</a>.
        </p>

        <div className="mt-12 grid gap-5 md:grid-cols-3">
          {HOMES.map((h) => (
            <Link key={h.href} href={h.href} className="group flex flex-col overflow-hidden rounded-[22px] border border-slate-200 bg-white shadow-sm transition hover:-translate-y-1 hover:shadow-xl">
              <div className="relative aspect-[4/3] overflow-hidden bg-black">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={h.img} alt="" className="h-full w-full object-cover transition duration-700 group-hover:scale-[1.04]" style={{ objectPosition: h.pos }} />
                <span className="absolute left-4 top-4 rounded-full bg-white px-3 py-1 text-[12px] font-bold">{h.tag}</span>
              </div>
              <div className="flex flex-1 flex-col p-6">
                <div className="flex items-center justify-between gap-4">
                  <h2 className="text-[26px] font-extrabold tracking-[-0.02em]">{h.name}</h2>
                  <span className="flex">{h.swatch.map((c) => <span key={c} className="-ml-1.5 h-6 w-6 rounded-full border-2 border-white shadow-sm" style={{ background: c }} />)}</span>
                </div>
                <p className="mt-1 text-[13px] font-medium text-slate-500">{h.font}</p>
                <p className="mt-4 text-[15px] leading-relaxed text-slate-600">{h.look}</p>
                <span className="mt-auto pt-6 text-[15px] font-bold text-[#d42a2f]">Open {h.tag} →</span>
              </div>
            </Link>
          ))}
        </div>

      </div>
    </main>
  );
}
