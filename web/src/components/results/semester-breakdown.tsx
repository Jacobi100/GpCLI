import { ChevronRight } from "lucide-react";
import type { AcademicResult } from "@/lib/calculations/engine";
import { unitsOf } from "@/lib/calculations/average";
import { REASONS } from "@/lib/export";
import { formatAverage, formatNumber, plural } from "@/lib/format";

interface SemesterBreakdownProps {
  result: AcademicResult;
  decimals: number;
  cumulative: boolean;
}

export function SemesterBreakdown({ result, decimals, cumulative }: SemesterBreakdownProps) {
  // Repeats are settled across the whole record, not within one semester.
  const replaced = new Set(result.overall.outcomes.filter((o) => o.reason === "replaced").map((o) => o.course.id));
  const filled = result.semesters.filter(({ summary }) => summary.outcomes.length);

  return (
    <div className="divide-y rounded-lg border bg-card">
      {filled.map(({ semester, summary, cumulative: toDate }, i) => (
        <details key={semester.id} className="group" open={!cumulative}>
          <summary className="flex min-h-14 flex-wrap items-center gap-x-6 gap-y-1 rounded-lg px-4 py-2 -outline-offset-2 transition-colors duration-150 hover:bg-muted">
            <span className="flex min-w-40 flex-1 items-center gap-2 font-medium">
              <ChevronRight aria-hidden className="size-4 shrink-0 text-muted-foreground group-open:rotate-90 print:hidden" />
              {cumulative ? semester.name || `Semester ${i + 1}` : "Courses"}
            </span>
            <span className="flex gap-6 text-sm text-muted-foreground max-sm:pl-6">
              <span>{plural(unitsOf(summary.totals), "unit")}</span>
              <span>GPA <span className="font-semibold text-foreground">{formatAverage(summary.average, decimals)}</span></span>
              {cumulative && <span>CGPA <span className="font-semibold text-foreground">{formatAverage(toDate.average, decimals)}</span></span>}
            </span>
          </summary>
          <div className="px-4 pb-4">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left text-xs text-muted-foreground">
                  <th scope="col" className="py-2 font-normal">Course</th>
                  <th scope="col" className="w-14 py-2 text-right font-normal">Units</th>
                  <th scope="col" className="w-16 py-2 text-right font-normal">Grade</th>
                  <th scope="col" className="w-24 py-2 text-right font-normal">Quality points</th>
                </tr>
              </thead>
              <tbody>
                {summary.outcomes.map((o, row) => {
                  const reason = o.reason ?? (replaced.has(o.course.id) ? "replaced" : null);
                  return (
                    <tr key={o.course.id} className="border-t align-top">
                      <th scope="row" className="py-2.5 pr-3 text-left font-normal wrap-anywhere">
                        <span className="font-medium">{o.course.code || (o.course.title ? "" : `Course ${row + 1}`)}</span>{" "}
                        <span className="text-muted-foreground">{o.course.title}</span>
                        {reason && <span className="block text-muted-foreground">Not counted: {REASONS[reason].toLowerCase()}</span>}
                        {!reason && o.passing === false && <span className="block text-destructive">Failed</span>}
                      </th>
                      <td className="py-2.5 text-right">{o.units === null ? "–" : formatNumber(o.units)}</td>
                      <td className="py-2.5 text-right">{o.label ?? "–"}</td>
                      <td className="py-2.5 text-right">{reason ? "–" : formatNumber(o.units! * o.points!)}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </details>
      ))}
    </div>
  );
}
