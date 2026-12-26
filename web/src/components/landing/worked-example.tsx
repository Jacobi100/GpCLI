"use client";

import { useState } from "react";
import type { Course } from "@/types/academic";
import { AnimatedNumber } from "@/components/results/animated-number";
import { NativeSelect, NativeSelectOption } from "@/components/ui/native-select";
import { qualityOf, unitsOf } from "@/lib/calculations/average";
import { DEFAULT_POLICY, summarise } from "@/lib/calculations/engine";
import { formatNumber } from "@/lib/format";
import { PRESETS } from "@/lib/grading/presets";
import { blankCourse } from "@/lib/storage/state";

const COURSES = [["Calculus", "4"], ["Programming", "3"], ["Physics", "3"], ["Writing", "2"]] as const;

/** The same example student, as each scale would record them. */
const RESULTS: Record<string, string[]> = {
  five: ["A", "B", "C", "A"],
  four: ["A", "B", "C", "A"],
  letter: ["A-", "B+", "C+", "A"],
  ten: ["A+", "A", "B", "O"],
  twenty: ["16", "14.5", "11", "17"],
};
const SCALES = PRESETS.filter((scale) => RESULTS[scale.id]);

/** Shows the working, using the same engine as the calculator. */
export function WorkedExample() {
  const [scale, setScale] = useState(SCALES[0]);
  const courses: Course[] = COURSES.map(([title, units], i) => {
    const entered = RESULTS[scale.id][i];
    const typed = scale.entryMode === "mark";
    return {
      ...blankCourse(`example-${i}`), title, units,
      gradeId: typed ? "" : (scale.grades.find((g) => g.symbol === entered)?.id ?? ""),
      mark: typed ? entered : "",
    };
  });
  const summary = summarise(courses, scale, DEFAULT_POLICY);

  return (
    <section aria-label="Worked example" className="rounded-lg border bg-card">
      <div className="flex items-center justify-between gap-4 border-b bg-muted px-4 py-2.5">
        <h2 className="text-sm font-medium">Example, not your grades</h2>
        <NativeSelect className="max-w-44 min-w-0" value={scale.id} aria-label="Grading scale for the example" onChange={(e) => setScale(SCALES.find((s) => s.id === e.target.value) ?? SCALES[0])}>
          {SCALES.map((s) => <NativeSelectOption key={s.id} value={s.id}>{s.id === "letter" ? "Plus and minus" : s.name}</NativeSelectOption>)}
        </NativeSelect>
      </div>
      <table className="w-full text-sm sm:text-base">
        <thead className="sr-only">
          <tr><th scope="col">Course</th><th scope="col">Units</th><th scope="col">Grade</th><th scope="col">Quality points</th></tr>
        </thead>
        <tbody>
          {summary.outcomes.map((o) => (
            <tr key={o.course.id} className="border-b">
              <th scope="row" className="py-3 pl-4 text-left font-normal">{o.course.title}</th>
              <td className="text-right text-muted-foreground">{o.course.units} units</td>
              <td className="w-20 text-right font-medium">{o.label}</td>
              <td className="w-20 py-3 pr-4 text-right font-medium">{formatNumber(o.units! * o.points!)}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <div className="flex items-end justify-between gap-4 p-4">
        <p className="text-sm text-muted-foreground">
          {formatNumber(qualityOf(summary.totals))} quality points
          <br />÷ {formatNumber(unitsOf(summary.totals))} units
        </p>
        <p className="leading-none">
          <span className="text-6xl font-semibold tracking-tight proportional-nums sm:text-7xl">
            <AnimatedNumber value={summary.average!} decimals={2} from={summary.average!} />
          </span>
        </p>
      </div>
    </section>
  );
}
