"use client";

import { useEffect, useId, useMemo, useState } from "react";
import { CheckIcon, WhatsAppIcon, XIcon } from "@/components/shared/icons";
import { NumberField, grouped, num } from "@/components/shared/emi";
import { inr } from "@/lib/finance";
import { type Check, VERDICT, checkEligibility, lakhs } from "@/lib/eligibility";
import { HONEYPOT, phoneOk, sendLead } from "@/lib/leads";
import { wa } from "@/lib/site";
import { track } from "@/lib/analytics";

export type PickCar = { slug: string; label: string; price: number; year: number };

const TONE: Record<Check["s"], string> = {
  ok: "bg-emerald-500/15 text-emerald-500",
  warn: "bg-amber-500/15 text-amber-500",
  fail: "bg-accent/15 text-accent",
};
const VERDICT_TONE = { eligible: "border-emerald-500/40 bg-emerald-500/10", cash: "border-emerald-500/40 bg-emerald-500/10", conditions: "border-amber-500/40 bg-amber-500/10", not: "border-accent/40 bg-accent/10" };

function Seg({ value, onChange }: { value: boolean; onChange: (self: boolean) => void }) {
  const opt = (self: boolean, label: string) => (
    <button type="button" role="radio" aria-checked={value === self} onClick={() => onChange(self)}
      className={`h-12 flex-1 rounded-[10px] px-3 text-[14px] font-semibold transition ${value === self ? "bg-accent text-accent-fg" : "text-muted hover:text-fg"}`}>{label}</button>
  );
  return <div role="radiogroup" aria-label="Employment" className="flex gap-1 rounded-xl border border-line bg-card p-1">{opt(false, "Salaried")}{opt(true, "Self-employed")}</div>;
}

/**
 * Loan pre-check for buyers: their details and the car, then a live verdict, the loan, EMI, what's paid upfront,
 * the reasons, and "Send to us" on WhatsApp with the summary. Nothing is stored or sent until they send it: then it lands in the dashboard's Enquiries as a "Loan check".
 */
export function Eligibility({ cars }: { cars: PickCar[] }) {
  const [slug, setSlug] = useState("");
  const [self, setSelf] = useState(false);
  const [f, setF] = useState({
    age: "", income: "", exp: "", emis: "0", cibil: "",
    price: grouped("2000000"), carYear: String(new Date().getFullYear() - 4), down: grouped("400000"), rate: "9.5", years: "5",
  });
  const [cibilNA, setCibilNA] = useState(false);
  const [who, setWho] = useState({ name: "", phone: "" });
  const [bot, setBot] = useState("");
  const [send, setSend] = useState<{ s: "idle" | "sending" | "sent"; err?: string }>({ s: "idle" });
  const set = (k: keyof typeof f) => (v: string) => setF((s) => ({ ...s, [k]: v }));
  const pickId = useId();

  // from a car page: /finance/eligibility/?car=<slug>
  useEffect(() => {
    const c = new URLSearchParams(location.search).get("car");
    if (c && cars.some((x) => x.slug === c)) setSlug(c);
  }, [cars]);

  // a car picked from stock fills its price, year and a 20% down payment
  useEffect(() => {
    const c = cars.find((x) => x.slug === slug);
    if (c) setF((s) => ({ ...s, price: grouped(String(c.price)), carYear: String(c.year), down: grouped(String(Math.round(c.price * 0.2))) }));
  }, [slug, cars]);

  const ready = num(f.age) > 0 && num(f.income) > 0 && f.exp !== "" && (cibilNA || num(f.cibil) >= 300) && num(f.price) > 0 && num(f.carYear) > 1990;
  const res = useMemo(() => checkEligibility({
    self, age: num(f.age), income: num(f.income), exp: num(f.exp), emis: num(f.emis), cibil: cibilNA ? null : num(f.cibil),
    price: num(f.price), carYear: num(f.carYear), down: num(f.down), rate: num(f.rate), years: Math.round(num(f.years)) || 1,
  }), [self, f, cibilNA]);
  const v = VERDICT[res.verdict];
  const car = cars.find((c) => c.slug === slug);

  const summary = () => [
    "Hi Autobahn Cars, I checked my loan eligibility on your website.",
    "",
    ...(who.name.trim() ? [`Name: ${who.name.trim()}`] : []),
    car ? `Car: ${car.label}` : `Car price: ${inr(num(f.price))} (${f.carYear})`,
    `Result: ${v.title}`,
    `Loan: ${res.fails ? "not eligible yet" : inr(res.loan)}`,
    `Down payment: ${res.fails ? "-" : inr(res.upfront)}`,
    `EMI: ${res.emi ? `${inr(res.emi)} for ${res.tenure} years at ${f.rate}%` : "-"}`,
    `${self ? "Self-employed" : "Salaried"}, age ${f.age}, ${self ? "yearly income" : "monthly salary"} ${inr(num(f.income))}, existing EMIs ${inr(num(f.emis))}, CIBIL ${cibilNA ? "not known" : f.cibil}`,
    ...res.checks.filter((c) => c.s !== "ok").map((c) => `- ${c.t}`),
    "",
    "Can you help me with the loan?",
  ].join("\n");

  const label = "mb-1.5 block text-[13px] font-semibold text-muted";
  const bars = [
    { l: "Loan you need", val: res.asked, hi: true },
    { l: "Bank limit (80% of price)", val: res.bankCap },
    { l: "Your income limit", val: res.incomeCap },
  ];
  const scale = Math.max(res.price, res.asked, 1);

  return (
    <div className="grid gap-6 lg:grid-cols-[1.1fr_0.9fr] lg:gap-8">
      <form onSubmit={(e) => e.preventDefault()} className="surface grid content-start gap-8 p-5 md:p-8">
        <fieldset className="grid gap-4">
          <legend className="mb-4 text-[20px] font-bold">About you</legend>
          <Seg value={self} onChange={setSelf} />
          <div className="grid gap-4 sm:grid-cols-2">
            <NumberField label="Age" suffix="years" value={f.age} onChange={set("age")} />
            <NumberField label={self ? "Yearly income (ITR)" : "Monthly take-home salary"} prefix="₹" money value={f.income} onChange={set("income")}
              hint={self ? "Income after expenses, from your latest ITR" : "From your salary slip"} />
            <NumberField label={self ? "Years in this business" : "Years in this job"} suffix="years" value={f.exp} onChange={set("exp")}
              hint={self ? undefined : "Total experience if you changed jobs recently"} />
            <NumberField label="Existing EMIs" prefix="₹" suffix="a month" money value={f.emis} onChange={set("emis")} hint="Home, personal and car loans, card EMIs" />
            <div className="sm:col-span-2">
              <div className={cibilNA ? "pointer-events-none opacity-40" : ""}>
                <NumberField label="CIBIL score" value={f.cibil} onChange={set("cibil")} hint="300 to 900" />
              </div>
              <label className="mt-2.5 inline-flex cursor-pointer items-center gap-2 text-[14px]">
                <input type="checkbox" checked={cibilNA} onChange={(e) => setCibilNA(e.target.checked)} className="h-4 w-4 accent-[var(--accent)]" /> I don&apos;t know my score
              </label>
            </div>
          </div>
        </fieldset>

        <fieldset className="grid gap-4">
          <legend className="mb-4 text-[20px] font-bold">The car and the loan</legend>
          <div>
            <label htmlFor={pickId} className={label}>Car from our showroom (optional)</label>
            <select id={pickId} value={slug} onChange={(e) => setSlug(e.target.value)} className="field appearance-none">
              <option value="">Any car: I&apos;ll type the price</option>
              {cars.map((c) => <option key={c.slug} value={c.slug}>{c.label}</option>)}
            </select>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <NumberField label="Car price" prefix="₹" money value={f.price} onChange={(x) => { setSlug(""); set("price")(x); }} />
            <NumberField label="Year of the car" value={f.carYear} onChange={(x) => { setSlug(""); set("carYear")(x.replace(/\D/g, "").slice(0, 4)); }} />
            <NumberField label="Down payment" prefix="₹" money value={f.down} onChange={set("down")} />
            <NumberField label="Interest rate" suffix="% a year" value={f.rate} onChange={set("rate")} hint="Used car loans run about 9.5% to 17%" />
            <NumberField label="Tenure" suffix="years" value={f.years} onChange={set("years")} />
          </div>
        </fieldset>
      </form>

      <section aria-live="polite" className="lg:sticky lg:top-24 lg:self-start">
        <div className="surface p-5 md:p-7">
          {!ready ? (
            <div className="py-6 text-center">
              <p className="text-[20px] font-bold">Your result shows here</p>
              <p className="mx-auto mt-2 max-w-xs text-[15px] text-muted">Fill in your age, income, experience and CIBIL score (or tick &ldquo;I don&apos;t know&rdquo;).</p>
            </div>
          ) : (
            <>
              <div className={`rounded-2xl border p-5 ${VERDICT_TONE[res.verdict]}`}>
                <h2 className="text-[24px] font-extrabold tracking-[-0.02em]">{v.title}</h2>
                <p className="mt-1 text-[14px] text-muted">{v.sub(res.fails, res.warns)}</p>
              </div>
              <div className="mt-4 grid grid-cols-2 gap-2.5">
                <div className="col-span-2 rounded-2xl bg-soft p-4">
                  <p className="text-[13px] font-semibold text-muted">Loan you could get</p>
                  <p className="mt-1 text-[32px] font-extrabold leading-none tracking-[-0.03em] tnum">{res.fails ? "–" : lakhs(res.loan)}</p>
                </div>
                {[
                  ["EMI", res.emi ? `${inr(res.emi)}/mo` : "–"],
                  ["You pay upfront", res.fails ? "–" : inr(res.upfront)],
                  ["Tenure", res.tenure ? `${res.tenure} ${res.tenure === 1 ? "year" : "years"}` : "–"],
                  ["Rate", `${f.rate}%`],
                ].map(([k, val]) => (
                  <div key={k} className="rounded-2xl bg-soft p-4">
                    <p className="text-[12px] font-semibold text-muted">{k}</p>
                    <p className="mt-1 text-[17px] font-bold tnum">{val}</p>
                  </div>
                ))}
              </div>
              <div className="mt-5 grid gap-2.5">
                {bars.map((b) => (
                  <div key={b.l} className="grid grid-cols-[1fr_auto] items-center gap-x-3 gap-y-1 text-[13px]">
                    <span className="text-muted">{b.l}</span>
                    <b className="tnum">{b.val > scale ? `> ${lakhs(scale)}` : lakhs(b.val)}</b>
                    <div className="col-span-2 h-2 overflow-hidden rounded-full bg-soft">
                      <div className={`h-full rounded-full ${b.hi ? "bg-accent" : "bg-fg/50"}`} style={{ width: `${Math.min(100, (b.val / scale) * 100)}%` }} />
                    </div>
                  </div>
                ))}
                <p className="text-[12px] text-muted">The loan can&apos;t be more than the lower of the two limits.</p>
              </div>
              <ul className="mt-5 grid gap-2 border-t border-line pt-5">
                {res.checks.map((c) => (
                  <li key={c.t} className="flex gap-3 text-[14px]">
                    <span className={`mt-0.5 grid h-6 w-6 shrink-0 place-items-center rounded-full text-[13px] font-bold ${TONE[c.s]}`}>
                      {c.s === "ok" ? <CheckIcon size={14} /> : c.s === "fail" ? <XIcon size={13} /> : "!"}
                    </span>
                    <span><span className="font-semibold">{c.t}</span>{c.n && <span className="mt-0.5 block text-[13px] text-muted">{c.n}</span>}</span>
                  </li>
                ))}
              </ul>
              {send.s === "sent" ? (
                <div className="mt-6 rounded-2xl bg-emerald-500/10 p-4 text-center">
                  <p className="text-[16px] font-bold">Sent. We&apos;ll call you about the loan.</p>
                  <a href={wa(summary())} target="_blank" rel="noopener" className="mt-2 inline-flex items-center gap-1.5 text-[14px] font-semibold text-wa"><WhatsAppIcon size={15} /> Or message us now</a>
                </div>
              ) : (
                <form noValidate className="relative mt-6 grid gap-2.5 border-t border-line pt-5" onSubmit={async (e) => {
                  e.preventDefault();
                  if (!who.name.trim() || !phoneOk(who.phone)) return setSend({ s: "idle", err: "Add your name and a 10-digit mobile number." });
                  setSend({ s: "sending" });
                  const r = await sendLead("enquiry", { name: who.name, phone: who.phone, vehicle: car?.label, message: summary(), source: "Loan check" }, bot);
                  track("loan_check_sent", { verdict: res.verdict });
                  if (r.ok) return setSend({ s: "sent" });
                  if (r.offline) { window.open(wa(summary()), "_blank", "noopener"); return setSend({ s: "idle" }); }
                  setSend({ s: "idle", err: r.error });
                }}>
                  <p className="text-[15px] font-bold">Want help with the loan?</p>
                  <input {...HONEYPOT} value={bot} onChange={(e) => setBot(e.target.value)} />
                  <div className="grid gap-2.5 sm:grid-cols-2">
                    <input aria-label="Your name" autoComplete="name" placeholder="Your name" value={who.name} onChange={(e) => setWho({ ...who, name: e.target.value })} className="field" />
                    <input aria-label="Mobile number" type="tel" inputMode="tel" autoComplete="tel" placeholder="Mobile number" value={who.phone} onChange={(e) => setWho({ ...who, phone: e.target.value })} className="field" />
                  </div>
                  {send.err && <p role="alert" className="text-[13px] font-semibold text-accent">{send.err}</p>}
                  <button disabled={send.s === "sending"} className="ink-btn h-12 w-full">{send.s === "sending" ? "Sending…" : "Send to us"}</button>
                  <a href={wa(summary())} target="_blank" rel="noopener" className="flex items-center justify-center gap-1.5 text-[13px] font-semibold text-muted hover:text-fg"><WhatsAppIcon size={14} /> Or send it on WhatsApp</a>
                </form>
              )}
            </>
          )}
          <p className="mt-4 text-[12px] leading-relaxed text-muted">Indicative only. The final decision, rate and amount come from the bank or NBFC after documents and a credit check.</p>
        </div>
      </section>
    </div>
  );
}
