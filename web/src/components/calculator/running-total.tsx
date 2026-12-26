"use client";

import { Button } from "@/components/ui/button";
import type { Summary } from "@/lib/calculations/engine";
import { qualityOf, unitsOf } from "@/lib/calculations/average";
import { formatAverage, formatNumber } from "@/lib/format";
import type { CalculationPolicy, GradingScale } from "@/types/academic";

interface RunningTotalProps {
  label: string;
  summary: Summary;
  scale: GradingScale;
  policy: CalculationPolicy;
  message: string;
  onCalculate: () => void;
}

/** A side panel on wide screens, a bar at the bottom on phones. */
export function RunningTotal({ label, summary, scale, policy, message, onCalculate }: RunningTotalProps) {
  const waiting = summary.outcomes.filter((outcome) => outcome.reason === "missing").length;
  const rows = [
    ["Units counted", formatNumber(unitsOf(summary.totals))],
    ["Quality points", formatNumber(qualityOf(summary.totals))],
    ["Courses counted", String(summary.counted)],
  ];
  return (
    <aside
      aria-label="Running total"
      className="max-lg:sticky max-lg:bottom-0 max-lg:z-20 max-lg:-mx-4 max-lg:border-t max-lg:bg-card max-lg:px-4 max-lg:pt-3 max-lg:pb-[calc(0.75rem+env(safe-area-inset-bottom))] sm:max-lg:-mx-6 sm:max-lg:px-6 lg:sticky lg:top-20 lg:self-start"
    >
      <div className="flex items-center justify-between gap-4 lg:block">
        <div>
          <p className="text-sm font-medium max-lg:text-xs">{label} so far</p>
          <p className="leading-none max-lg:mt-0.5 lg:mt-2">
            <span className="text-3xl font-semibold tracking-tight proportional-nums lg:text-6xl">{formatAverage(summary.average, policy.decimals)}</span>
            <span className="ml-1.5 text-sm text-muted-foreground">of {scale.maxPoints.toFixed(1)}</span>
          </p>
        </div>
        <dl className="mt-6 mb-5 space-y-2 border-t pt-4 text-sm max-lg:hidden">
          {rows.map(([name, value]) => (
            <div key={name} className="flex justify-between">
              <dt className="text-muted-foreground">{name}</dt>
              <dd className="font-medium">{value}</dd>
            </div>
          ))}
        </dl>
        <Button size="lg" onClick={onCalculate} className="lg:w-full">
          Calculate {label}
        </Button>
      </div>
      <p role="status" className="text-sm text-destructive not-empty:mt-2">{message}</p>
      {!message && waiting > 0 && (
        <p className="mt-2 text-sm text-muted-foreground">
          {waiting === 1 ? "1 course isn't" : `${waiting} courses aren't`} counted yet: units or grade missing.
        </p>
      )}
    </aside>
  );
}
