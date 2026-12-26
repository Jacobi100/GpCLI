import type { RoundingMode } from "@/types/academic";

// Units are held in hundredths and points in thousandths, so sums are exact
// integers and 4.495 never turns into 4.49499999.
const UNIT = 100;
const POINT = 1000;

export interface Totals {
  /** Units × 100 */
  units: number;
  /** Units × 100 × points × 1000 */
  quality: number;
}

export const EMPTY: Totals = { units: 0, quality: 0 };

export function totalsFor(units: number, points: number): Totals {
  const scaled = Math.round(units * UNIT);
  return { units: scaled, quality: scaled * Math.round(points * POINT) };
}

export const add = (a: Totals, b: Totals): Totals => ({
  units: a.units + b.units,
  quality: a.quality + b.quality,
});

export const unitsOf = (totals: Totals) => totals.units / UNIT;
export const qualityOf = (totals: Totals) => totals.quality / (UNIT * POINT);
export const averageOf = (totals: Totals) => (totals.units ? totals.quality / totals.units / POINT : null);

/** The average rounded for display. Null when no units count. */
export function roundAverage(totals: Totals, decimals: number, mode: RoundingMode = "half-up"): number | null {
  if (!totals.units) return null;
  const numerator = totals.quality * 10 ** decimals;
  const denominator = totals.units * POINT;
  const whole =
    mode === "truncate"
      ? Math.floor(numerator / denominator)
      : Math.floor((2 * numerator + denominator) / (2 * denominator));
  return whole / 10 ** decimals;
}
