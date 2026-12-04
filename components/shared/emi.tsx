"use client";

import { useId, useState } from "react";

const inr = (n: number) => `₹${Math.round(n).toLocaleString("en-IN")}`;
const num = (s: string) => {
  const n = parseFloat(s.replace(/[^\d.]/g, ""));
  return Number.isFinite(n) ? n : 0;
};
const grouped = (s: string) => {
  const n = num(s);
  return s.trim() === "" ? "" : Math.round(n).toLocaleString("en-IN");
};

/** A plain number box: type any amount; rupee amounts are grouped the Indian way as you type. */
function NumberField({ label, value, onChange, prefix, suffix, money, hint }: {
  label: string; value: string; onChange: (v: string) => void; prefix?: string; suffix?: string; money?: boolean; hint?: string;
}) {
  const id = useId();
  return (
    <div>
      <label htmlFor={id} className="mb-1.5 block text-[13px] font-semibold text-muted">{label}</label>
      <div className="flex h-12 items-center gap-1.5 rounded-xl border border-line bg-card px-3.5 transition focus-within:border-fg">
        {prefix && <span className="text-[15px] text-muted">{prefix}</span>}
        <input id={id} type="text" inputMode={money ? "numeric" : "decimal"} autoComplete="off" value={value}
          onChange={(e) => {
            if (!money) return onChange(e.target.value.replace(/[^\d.]/g, ""));
            // rupees: regroup as you type (7,95,000) and keep the caret after the same digit
            const el = e.target;
            const before = el.value.slice(0, el.selectionStart ?? el.value.length).replace(/\D/g, "").length;
            const next = grouped(el.value.replace(/\D/g, "").replace(/^0+(?=\d)/, ""));
            onChange(next);
            requestAnimationFrame(() => {
              let i = 0;
              for (let seen = 0; i < next.length && seen < before; i++) if (/\d/.test(next[i])) seen++;
              el.setSelectionRange(i, i);
            });
          }}
          className="min-w-0 flex-1 bg-transparent text-[16px] font-semibold outline-none tnum" />
        {suffix && <span className="text-[14px] text-muted">{suffix}</span>}
      </div>
      {hint && <p className="mt-1.5 text-[12px] text-muted tnum">{hint}</p>}
    </div>
  );
}

/** EMI estimate: price (editable when there's no car), down payment, rate and tenure are all open fields. */
export function EMIWidget({ price, editPrice, className = "" }: { price: number; editPrice?: boolean; className?: string }) {
  const [carPrice, setCarPrice] = useState(grouped(String(price)));
  const [down, setDown] = useState(grouped(String(Math.round(price * 0.2))));
  const [rate, setRate] = useState("9.5");
  const [years, setYears] = useState("5");

  const P = editPrice ? num(carPrice) : price;
  const D = Math.min(num(down), P);
  const loan = Math.max(P - D, 0);
  const months = Math.round(num(years) * 12);
  const r = num(rate) / 1200;
  const emi = !loan || !months ? 0 : r ? (loan * r * (1 + r) ** months) / ((1 + r) ** months - 1) : loan / months;
  const pct = P ? Math.round((D / P) * 100) : 0;

  return (
    <div className={className}>
      <div className="grid gap-4 sm:grid-cols-2">
        {editPrice && <div className="sm:col-span-2"><NumberField label="Car price" prefix="₹" money value={carPrice} onChange={setCarPrice} /></div>}
        <div className="sm:col-span-2">
          <NumberField label="Down payment" prefix="₹" money value={down} onChange={setDown} hint={P ? `${pct}% of the price` : undefined} />
        </div>
        <NumberField label="Interest rate" suffix="% a year" value={rate} onChange={setRate} />
        <NumberField label="Tenure" suffix="years" value={years} onChange={setYears} />
      </div>
      <div className="mt-5 rounded-2xl bg-soft p-4 md:p-5">
        <div className="flex items-end justify-between gap-4">
          <p className="text-[13px] font-semibold text-muted">Estimated EMI</p>
          <p className="text-right text-[30px] font-extrabold leading-none tracking-[-0.03em] tnum md:text-[34px]">
            {inr(emi)}<span className="text-[14px] font-medium tracking-normal text-muted">/mo</span>
          </p>
        </div>
        <div className="mt-4 flex justify-between gap-4 border-t border-line pt-3 text-[13px] tnum">
          <span className="text-muted">Loan amount</span><span className="font-semibold">{inr(loan)}</span>
        </div>
      </div>
      <p className="mt-3 text-[12px] leading-relaxed text-muted">A quick estimate to help you plan. Actual finance terms depend on lender approval and eligibility.</p>
    </div>
  );
}
