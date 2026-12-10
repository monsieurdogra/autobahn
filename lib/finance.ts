/** EMI with the defaults used for "₹X/mo" labels: 20% down, 5 years, 9.5% a year. */
export const EMI_TERMS = "20% down, 5 years at 9.5%";
export function emi(price: number, { down = 0.2, months = 60, rate = 9.5 } = {}) {
  const loan = price * (1 - down);
  const r = rate / 1200;
  return (loan * r * (1 + r) ** months) / ((1 + r) ** months - 1);
}
/** "₹66,800" — rounded to the nearest hundred. */
export const formatMonthly = (price: number) => `₹${(Math.round(emi(price) / 100) * 100).toLocaleString("en-IN")}`;

/** "₹7,95,000": whole rupees, grouped the Indian way. */
export const inr = (n: number) => `₹${Math.round(n).toLocaleString("en-IN")}`;
