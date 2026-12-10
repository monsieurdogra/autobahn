/** Budget slider stops, in lakh. The last stop means "no upper limit". */
export const BUDGET_STEPS = [3, 4, 5, 6, 7, 8, 9, 10, 12, 14, 16, 18, 20, 25, 30, 35, 40, 45, 50, 60, 70, 85, 110];
export const stepLabel = (l: number, last = false) => (last ? "Any" : l >= 100 ? `₹${l / 100} Cr` : `₹${l} L`);

/** Budget bands for select menus (Collection, Find Your Fit). */
export const BUDGET_BANDS: { label: string; min?: number; max?: number }[] = [
  { label: "Under ₹10 lakh", max: 10e5 },
  { label: "₹10 – 20 lakh", min: 10e5, max: 20e5 },
  { label: "₹20 – 35 lakh", min: 20e5, max: 35e5 },
  { label: "₹35 – 60 lakh", min: 35e5, max: 60e5 },
  { label: "Over ₹60 lakh", min: 60e5 },
];
