import { averageOf, totalsFor, type Totals } from "./average";

export type TargetOutcome =
  /** Reached even with zero in every remaining unit. */
  | { kind: "secured"; best: number }
  | { kind: "possible"; needed: number; best: number }
  /** Out of reach even with full marks. */
  | { kind: "impossible"; best: number };

/** Average needed over `units` more units to bring the overall average to `target`. */
export function requiredAverage(current: Totals, target: number, units: number, maxPoints: number): TargetOutcome {
  const next = totalsFor(units, maxPoints);
  const best = averageOf({ units: current.units + next.units, quality: current.quality + next.quality }) ?? 0;
  const goal = Math.round(target * 1000);
  const missing = goal * (current.units + next.units) - current.quality;
  if (missing <= 0) return { kind: "secured", best };
  if (missing > next.quality) return { kind: "impossible", best };
  return { kind: "possible", needed: missing / next.units / 1000, best };
}

/** Rounds up, so the figure shown is always enough to reach the target. */
export function ceilTo(value: number, decimals: number): number {
  const factor = 10 ** decimals;
  return Math.ceil(Math.round(value * factor * 1e6) / 1e6) / factor;
}
