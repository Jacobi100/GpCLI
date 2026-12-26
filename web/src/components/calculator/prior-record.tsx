"use client";

import { ChevronRight } from "lucide-react";
import type { GradingScale, PriorRecord } from "@/types/academic";
import { Input } from "@/components/ui/input";
import { actions } from "@/lib/storage/store";
import { parseDecimal } from "@/lib/validation/numbers";

export function priorIssue(prior: PriorRecord, scale: GradingScale): string | null {
  const average = parseDecimal(prior.average, 3);
  if (prior.average.trim() && (average === null || average > scale.maxPoints))
    return `CGPA must be a number from 0 to ${scale.maxPoints}.`;
  if (prior.units.trim() && parseDecimal(prior.units) === null) return "Units must be a number.";
  if (prior.average.trim() && !prior.units.trim()) return "Add the units completed so this CGPA can count.";
  if (!prior.average.trim() && prior.units.trim()) return "Add your CGPA so these units can count.";
  return null;
}

export function PriorRecordFields({ prior, scale }: { prior: PriorRecord; scale: GradingScale }) {
  const issue = priorIssue(prior, scale);
  return (
    <details className="group rounded-lg border bg-card" open={Boolean(prior.average || prior.units) || undefined}>
      <summary className="flex min-h-12 items-center gap-2 rounded-lg px-3 font-medium">
        <ChevronRight aria-hidden className="size-4 text-muted-foreground group-open:rotate-90" />
        Add earlier semesters as one total
      </summary>
      <div className="border-t p-3 text-sm">
        <p className="text-muted-foreground">If you already know your CGPA, enter it here instead of retyping old courses.</p>
        <div className="mt-3 grid max-w-sm grid-cols-2 gap-3">
          <label className="grid content-start gap-1.5">
            <span className="font-medium">CGPA so far</span>
            <Input id="prior-average" value={prior.average} onChange={(e) => actions.setPrior({ average: e.target.value })} inputMode="decimal" maxLength={6} autoComplete="off" aria-invalid={Boolean(issue)} aria-describedby="prior-issue" />
          </label>
          <label className="grid content-start gap-1.5">
            <span className="font-medium">Units completed</span>
            <Input value={prior.units} onChange={(e) => actions.setPrior({ units: e.target.value })} inputMode="decimal" maxLength={6} autoComplete="off" aria-invalid={Boolean(issue)} aria-describedby="prior-issue" />
          </label>
        </div>
        <p id="prior-issue" className="mt-2 min-h-5 text-destructive">{issue}</p>
      </div>
    </details>
  );
}
