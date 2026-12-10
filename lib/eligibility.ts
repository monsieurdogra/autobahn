/*
 * Used-car loan pre-check, the customer version of the showroom's staff calculator.
 * Limits are typical published rules: HDFC Bank (salaried 21 to 60 at loan end, up to 80% of the car's value)
 * and SBI Certified Pre-Owned Car Loan (minimum income ₹3 lakh a year, tenure up to 5 years or 8 years minus
 * the car's age). Indicative only: the lender decides after documents and a credit check.
 */
export const RULES = {
  minAge: 21,
  maxAgeSal: 60, // at loan end
  maxAgeSelf: 65,
  minIncSal: 25000, // ₹ a month, take-home
  minIncSelf: 300000, // ₹ a year, ITR
  minExpSal: 1,
  minExpSelf: 2,
  cibilGood: 750,
  cibilMin: 650,
  ltv: 80, // % of the car's price
  foir: 50, // all EMIs, % of monthly income
  maxTen: 5,
  carEnd: 8, // car's age at loan end
};

export type EligibilityInput = {
  self: boolean; // self-employed
  age: number;
  income: number; // monthly take-home (salaried) or yearly ITR income (self-employed)
  exp: number; // years in job or business
  emis: number; // existing EMIs a month
  cibil: number | null; // null: not known
  price: number;
  carYear: number;
  down: number;
  rate: number; // % a year
  years: number; // tenure asked for
};

export type Check = { s: "ok" | "warn" | "fail"; t: string; n?: string };
export type Verdict = "eligible" | "conditions" | "not" | "cash";

export const emiOf = (P: number, r: number, n: number) => (r ? (P * r * (1 + r) ** n) / ((1 + r) ** n - 1) : P / n);
const pvOf = (E: number, r: number, n: number) => (r ? (E * ((1 + r) ** n - 1)) / (r * (1 + r) ** n) : E * n);
const rupees = (n: number) => `₹${Math.round(Math.max(0, n)).toLocaleString("en-IN")}`;
export const lakhs = (n: number) => (n >= 1e5 ? `₹${(n / 1e5).toFixed(2)} lakh` : rupees(n));
const yr = (n: number) => `${n} ${n === 1 ? "year" : "years"}`;

export function checkEligibility(x: EligibilityInput, R = RULES, thisYear = new Date().getFullYear()) {
  const C: Check[] = [];
  const add = (s: Check["s"], t: string, n?: string) => C.push({ s, t, n });
  const monthly = x.self ? x.income / 12 : x.income;
  const carAge = Math.max(0, thisYear - x.carYear);
  const maxAge = x.self ? R.maxAgeSelf : R.maxAgeSal;
  const price = Math.max(0, x.price);
  const down = Math.min(Math.max(0, x.down), price);

  if (x.age < R.minAge) add("fail", `Age ${x.age}: below ${R.minAge}`, "Too young for a loan in your own name. A parent can apply with you as co-applicant.");
  else if (x.age >= maxAge) add("fail", `Age ${x.age}: at the ${maxAge}-year limit`, "The loan must end before this age. A younger co-applicant can help.");
  else add("ok", `Age ${x.age}: within limits`, `The loan must end by age ${maxAge}.`);

  const minInc = x.self ? R.minIncSelf / 12 : R.minIncSal;
  if (monthly < minInc) add("fail", `Income ${rupees(monthly)} a month: below the minimum`, `Lenders usually need at least ${x.self ? `${rupees(R.minIncSelf)} a year in your ITR` : `${rupees(R.minIncSal)} a month`}.`);
  else add("ok", `Income ${rupees(monthly)} a month: meets the minimum`);

  const minExp = x.self ? R.minExpSelf : R.minExpSal;
  const where = x.self ? "business" : "job";
  if (x.exp < minExp) add("warn", `${yr(x.exp)} in ${where}: below ${minExp}`, "Some lenders will say no. Total experience or a co-applicant can help.");
  else add("ok", `${yr(x.exp)} in ${where}: stable`);

  if (x.cibil === null) add("warn", "CIBIL score not known", `Lenders check it. Below ${R.cibilMin} is usually turned down.`);
  else if (x.cibil < R.cibilMin) add("fail", `CIBIL ${x.cibil}: too low`, `Most lenders need ${R.cibilMin} or more.`);
  else if (x.cibil < R.cibilGood) add("warn", `CIBIL ${x.cibil}: fair`, "Likely approved at a higher rate, or by an NBFC.");
  else add("ok", `CIBIL ${x.cibil}: good`, "Eligible for better rates.");

  const T = Math.floor(Math.min(x.years, R.maxTen, R.carEnd - carAge, maxAge - x.age));
  if (T < 1) add("fail", `Car is ${yr(carAge)} old: no tenure possible`, `The car must be under ${R.carEnd} years old when the loan ends.`);
  else if (T < x.years) {
    const by = R.carEnd - carAge <= Math.min(R.maxTen, maxAge - x.age) ? `the car's age (${yr(carAge)})` : maxAge - x.age < R.maxTen ? "your age" : `the ${R.maxTen}-year maximum`;
    add("warn", `Tenure cut to ${yr(T)}`, `Limited by ${by}.`);
  } else add("ok", `Tenure ${yr(T)}, car ${yr(carAge)} old`);

  const n = Math.max(1, T) * 12;
  const r = x.rate / 1200;
  const maxEmi = (monthly * R.foir) / 100 - x.emis;
  const asked = Math.max(0, price - down);
  const bankCap = (price * R.ltv) / 100;
  const incomeCap = maxEmi > 0 && T >= 1 ? pvOf(maxEmi, r, n) : 0;
  const maxLoan = Math.floor(Math.min(bankCap, incomeCap) / 1000) * 1000; // lenders sanction round amounts
  if (maxEmi <= 0) add("fail", "Existing EMIs already use the income limit", `EMIs of ${rupees(x.emis)} are over ${R.foir}% of your income.`);
  else if (asked > maxLoan && maxLoan > 0) add("warn", `Loan of ${lakhs(asked)}: above the limit`, `A down payment of ${rupees(price - maxLoan)} would bring it within limits.`);
  else if (asked > 0) add("ok", `Loan of ${lakhs(asked)}: within limits`, `Room for ${rupees(maxEmi)} a month in EMIs.`);

  const fails = C.filter((c) => c.s === "fail").length;
  const warns = C.filter((c) => c.s === "warn").length;
  const loan = fails ? 0 : Math.min(asked, Math.max(0, maxLoan));
  const emi = loan > 0 ? emiOf(loan, r, n) : 0;
  const verdict: Verdict = fails ? "not" : asked === 0 ? "cash" : warns ? "conditions" : "eligible";
  return { checks: C, fails, warns, verdict, loan, emi, upfront: price - loan, tenure: T >= 1 ? T : 0, asked, bankCap, incomeCap, price };
}

export const VERDICT: Record<Verdict, { title: string; sub: (fails: number, warns: number) => string }> = {
  eligible: { title: "Likely eligible", sub: () => "You meet the usual lender rules." },
  conditions: { title: "Possible, with conditions", sub: (_, w) => `${w} ${w === 1 ? "point needs" : "points need"} a look before the loan is filed.` },
  not: { title: "Not eligible yet", sub: (f) => `${f} ${f === 1 ? "requirement isn't" : "requirements aren't"} met. See why below.` },
  cash: { title: "No loan needed", sub: () => "Your down payment covers the full price." },
};

/** What lenders ask for when the loan is filed (typical bank lists). */
export const DOCUMENTS = {
  salaried: ["PAN card and Aadhaar", "Address proof (Aadhaar, rent agreement or a utility bill)", "Last 3 months' salary slips", "Last 6 months' bank statement (salary account)", "Form 16 or the last 2 years' ITR", "Passport-size photos"],
  self: ["PAN card and Aadhaar", "Address proof for home and business", "Last 2 years' ITR with income computation", "Last 6 to 12 months' bank statements", "Business proof: GST registration, shop licence or Udyam", "Passport-size photos"],
};
