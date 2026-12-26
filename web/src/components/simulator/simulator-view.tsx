"use client";

import { useState } from "react";
import Link from "next/link";
import type { PriorRecord } from "@/types/academic";
import { priorIssue } from "@/components/calculator/prior-record";
import { Input } from "@/components/ui/input";
import { useAcademic } from "@/hooks/use-academic";
import { unitsOf } from "@/lib/calculations/average";
import { priorTotals } from "@/lib/calculations/engine";
import { formatAverage, plural } from "@/lib/format";
import { activePrior, activeSemesters } from "@/lib/storage/state";
import { ReachTarget } from "./reach-target";
import { TryGrades } from "./try-grades";

export function SimulatorView() {
  const { state, result, label } = useAcademic();
  const { scale, policy } = state;
  // Used only here when nothing has been entered in the calculator. Never saved.
  const [manual, setManual] = useState<PriorRecord>({ average: "", units: "" });

  const fromCalculator = result.overall.average !== null;
  const start = priorTotals(fromCalculator ? activePrior(state) : manual, scale);
  const current = fromCalculator ? result.overall.totals : start;
  const courses = fromCalculator ? activeSemesters(state).flatMap((semester) => semester.courses) : [];
  const issue = priorIssue(manual, scale);

  return (
    <div className="mx-auto max-w-6xl px-4 pt-6 pb-16 sm:px-6 sm:pt-8">
      <h1 className="text-2xl font-semibold tracking-tight">What if</h1>
      <p className="mt-1 max-w-prose text-muted-foreground">
        Try out grades you haven&apos;t earned yet. Nothing here changes your actual results.
      </p>

      <section aria-label="Starting point" className="mt-6 border-y py-4 text-sm">
        {fromCalculator ? (
          <p>
            Starting from your actual {label} of{" "}
            <span className="font-semibold">{formatAverage(result.overall.average, policy.decimals)}</span> over{" "}
            {plural(unitsOf(current), "unit")}, on the {scale.name}.{" "}
            <Link href="/calculator" className="text-primary underline underline-offset-4">Edit courses</Link>
          </p>
        ) : (
          <div>
            <p>
              Enter where you stand now on the {scale.name}, or{" "}
              <Link href="/calculator" className="text-primary underline underline-offset-4">add your courses</Link> first.
            </p>
            <div className="mt-3 grid max-w-sm grid-cols-2 gap-3">
              <label className="grid content-start gap-1.5">
                <span className="font-medium">Current CGPA</span>
                <Input value={manual.average} onChange={(e) => setManual({ ...manual, average: e.target.value })} inputMode="decimal" maxLength={6} autoComplete="off" aria-invalid={Boolean(issue)} aria-describedby="manual-issue" />
              </label>
              <label className="grid content-start gap-1.5">
                <span className="font-medium">Units completed</span>
                <Input value={manual.units} onChange={(e) => setManual({ ...manual, units: e.target.value })} inputMode="decimal" maxLength={6} autoComplete="off" aria-invalid={Boolean(issue)} aria-describedby="manual-issue" />
              </label>
            </div>
            <p id="manual-issue" className="mt-2 text-destructive empty:hidden">{issue}</p>
          </div>
        )}
      </section>

      <div className="mt-10 grid gap-12 lg:grid-cols-2">
        <TryGrades key={scale.id} scale={scale} policy={policy} courses={courses} start={start} current={current} label={label} />
        <ReachTarget scale={scale} policy={policy} current={current} />
      </div>
    </div>
  );
}
