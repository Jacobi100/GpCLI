"use client";

import { useState } from "react";
import type { CalculationPolicy, GradingScale } from "@/types/academic";
import { RollingNumber } from "@/components/motion/rolling-number";
import { Input } from "@/components/ui/input";
import type { Totals } from "@/lib/calculations/average";
import { ceilTo, requiredAverage } from "@/lib/calculations/target";
import { formatAverage, formatNumber, plural } from "@/lib/format";
import { parseDecimal } from "@/lib/validation/numbers";
import { Simulated } from "./simulated";

interface ReachTargetProps {
  scale: GradingScale;
  policy: CalculationPolicy;
  current: Totals;
}

export function ReachTarget({ scale, policy, current }: ReachTargetProps) {
  const [target, setTarget] = useState("");
  const [units, setUnits] = useState("");
  const goal = parseDecimal(target, 3);
  const remaining = parseDecimal(units);
  const badTarget = Boolean(target.trim()) && (goal === null || goal > scale.maxPoints);
  const badUnits = Boolean(units.trim()) && !remaining;
  const ready = goal !== null && !badTarget && Boolean(remaining);
  const outcome = ready ? requiredAverage(current, goal, remaining!, scale.maxPoints) : null;
  // Cut off rather than round up, so "the most you can reach" is never overstated.
  const best = outcome ? Math.floor(outcome.best * 10 ** policy.decimals + 1e-9) / 10 ** policy.decimals : 0;

  return (
    <section aria-labelledby="reach-target" className="space-y-4">
      <div>
        <h2 id="reach-target" className="text-lg font-semibold">Reach a target</h2>
        <p className="text-sm text-muted-foreground">
          Find the GPA you need from here. Enter next semester&apos;s units, or all the units you have left to graduate.
        </p>
      </div>
      <div className="grid grid-cols-2 gap-3 text-sm">
        <label className="grid content-start gap-1.5">
          <span className="font-medium">CGPA you want</span>
          <Input value={target} onChange={(e) => setTarget(e.target.value)} inputMode="decimal" maxLength={6} autoComplete="off" aria-invalid={badTarget} aria-describedby="target-issue" />
        </label>
        <label className="grid content-start gap-1.5">
          <span className="font-medium">Units still to take</span>
          <Input value={units} onChange={(e) => setUnits(e.target.value)} inputMode="decimal" maxLength={6} autoComplete="off" aria-invalid={badUnits} aria-describedby="target-issue" />
        </label>
      </div>
      <input
        type="range"
        min={0}
        max={scale.maxPoints}
        step={scale.maxPoints > 10 ? 0.1 : 0.05}
        value={goal !== null && !badTarget ? goal : 0}
        onChange={(e) => setTarget(Number(e.target.value).toFixed(2))}
        aria-label="CGPA you want"
        style={{ "--fill": `${((goal !== null && !badTarget ? goal : 0) / scale.maxPoints) * 100}%` } as React.CSSProperties}
      />
      <p id="target-issue" className="text-sm text-destructive empty:hidden">
        {badTarget ? `Target must be from 0 to ${formatNumber(scale.maxPoints)}.` : badUnits ? "Units must be a number above 0." : ""}
      </p>
      {scale.classes.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {[...scale.classes].sort((a, b) => b.min - a.min).slice(0, 3).map((entry) => (
            <button key={entry.id} type="button" onClick={() => setTarget(entry.min.toFixed(2))} className="min-h-11 rounded-md border bg-card px-3 text-sm transition-[background-color,scale] duration-150 hover:bg-accent active:scale-96 md:min-h-9">
              {entry.name} ({entry.min.toFixed(2)})
            </button>
          ))}
        </div>
      )}

      <Simulated>
        {!outcome ? (
          <p className="text-muted-foreground">Enter a target and units to see the GPA you need.</p>
        ) : outcome.kind === "possible" ? (
          <>
            <p className="flex flex-wrap items-baseline gap-x-3">
              <RollingNumber text={formatAverage(ceilTo(outcome.needed, policy.decimals), policy.decimals)} className="text-5xl font-semibold tracking-tight proportional-nums" />
              <span className="text-muted-foreground">GPA needed over {plural(remaining!, "unit")}</span>
            </p>
            <p className="mt-2 text-sm text-muted-foreground">
              The highest CGPA you could finish with is {formatAverage(best, policy.decimals)}.
            </p>
          </>
        ) : outcome.kind === "impossible" ? (
          <p>
            <span className="font-semibold">Not reachable in {plural(remaining!, "unit")}.</span> Even with top results
            throughout, you would finish on {formatAverage(best, policy.decimals)}.
          </p>
        ) : (
          <p>
            <span className="font-semibold">Already certain.</span> You would finish on {formatAverage(goal, policy.decimals)} or
            higher whatever you score in these {plural(remaining!, "unit")}.
          </p>
        )}
      </Simulated>
    </section>
  );
}
