"use client";

import { useState } from "react";
import { AnimatePresence } from "framer-motion";
import { Plus, X } from "lucide-react";
import type { CalculationPolicy, Course, GradingScale } from "@/types/academic";
import { ClassTrack } from "@/components/charts/class-track";
import { Collapse } from "@/components/motion/collapse";
import { RollingNumber } from "@/components/motion/rolling-number";
import { SwapText } from "@/components/motion/swap-text";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { NativeSelect, NativeSelectOption } from "@/components/ui/native-select";
import { roundAverage, type Totals } from "@/lib/calculations/average";
import { summarise } from "@/lib/calculations/engine";
import { formatAverage, formatNumber } from "@/lib/format";
import { classFor, resolveGrade } from "@/lib/grading/scale";
import { blankCourse } from "@/lib/storage/state";
import { parseDecimal } from "@/lib/validation/numbers";
import { Simulated } from "./simulated";

interface TryGradesProps {
  scale: GradingScale;
  policy: CalculationPolicy;
  courses: Course[];
  start: Totals;
  current: Totals;
  label: string;
}

/** The course fields that give the best or worst result on a scale. */
function resultFields(scale: GradingScale, best: boolean): Partial<Course> | null {
  if (scale.entryMode === "mark") return { mark: best ? formatNumber(scale.maxPoints) : "0" };
  if (scale.entryMode === "percentage") return { mark: best ? "100" : "0" };
  const ordered = [...scale.grades].sort((a, b) => b.points - a.points);
  const grade = best ? ordered[0] : ordered.findLast((entry) => !entry.passing);
  return grade ? { gradeId: grade.id } : null;
}

export function TryGrades({ scale, policy, courses, start, current, label }: TryGradesProps) {
  const [rows, setRows] = useState<Course[]>(() => [blankCourse("what-if")]);
  const change = (id: string, next: Partial<Course>) =>
    setRows(rows.map((row) => (row.id === id ? { ...row, ...next } : row)));

  function addExample(units: string, best: boolean) {
    const fields = resultFields(scale, best);
    if (!fields) return;
    const filled = rows.filter((row) => row.units || row.gradeId || row.mark || row.code);
    setRows([...filled, { ...blankCourse(), units, ...fields }]);
  }

  const before = roundAverage(current, policy.decimals, policy.rounding);
  const simulated = summarise([...courses, ...rows], scale, policy, start);
  const usable = rows.filter((row) => resolveGrade(row, scale) && parseDecimal(row.units) !== null).length;
  const after = simulated.average;
  const change_ = before !== null && after !== null ? after - before : null;
  const named = after === null ? null : classFor(scale, after);
  const top = resultFields(scale, true);
  const fail = resultFields(scale, false);
  const topLabel =
    scale.entryMode === "grade" ? `Score ${scale.grades.find((g) => g.id === top?.gradeId)?.symbol}` : "Get full marks";

  return (
    <section aria-labelledby="try-grades" className="space-y-4">
      <div>
        <h2 id="try-grades" className="text-lg font-semibold">
          Try some grades
        </h2>
        <p className="text-sm text-muted-foreground">
          Add courses with the results you expect. For a retake, use the same course code.
        </p>
      </div>
      <div className="flex flex-wrap gap-2">
        {top && (
          <Button variant="outline" size="sm" onClick={() => addExample("3", true)}>
            {topLabel} in 3 units
          </Button>
        )}
        {fail && (
          <Button variant="outline" size="sm" onClick={() => addExample("2", false)}>
            Fail a 2-unit course
          </Button>
        )}
      </div>

      <ul>
        <AnimatePresence initial={false}>
          {rows.map((row, i) => {
            const name = `Simulated course ${i + 1}`;
            const badUnits = Boolean(row.units.trim()) && parseDecimal(row.units) === null;
            const badMark = Boolean(row.mark.trim()) && !resolveGrade(row, scale);
            return (
              <Collapse as="li" key={row.id}>
                <div className="grid p-1 grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)_minmax(0,1.2fr)_2.75rem] items-center gap-2">
                  <Input
                    value={row.code}
                    onChange={(e) => change(row.id, { code: e.target.value })}
                    aria-label={`${name}: code, optional`}
                    placeholder="Code"
                    autoComplete="off"
                    autoCapitalize="characters"
                    spellCheck={false}
                    maxLength={20}
                  />
                  <Input
                    value={row.units}
                    onChange={(e) => change(row.id, { units: e.target.value })}
                    aria-label={`${name}: units`}
                    placeholder="Units"
                    inputMode="decimal"
                    autoComplete="off"
                    maxLength={5}
                    aria-invalid={badUnits}
                  />
                  {scale.entryMode === "grade" ? (
                    <NativeSelect
                      className="w-full"
                      value={row.gradeId}
                      onChange={(e) => change(row.id, { gradeId: e.target.value })}
                      aria-label={`${name}: grade`}
                    >
                      <NativeSelectOption value="">Grade</NativeSelectOption>
                      {scale.grades.map((g) => (
                        <NativeSelectOption key={g.id} value={g.id}>
                          {g.symbol}
                        </NativeSelectOption>
                      ))}
                    </NativeSelect>
                  ) : (
                    <Input
                      value={row.mark}
                      onChange={(e) => change(row.id, { mark: e.target.value })}
                      aria-label={`${name}: ${scale.entryMode === "percentage" ? "percentage" : "mark"}`}
                      placeholder={scale.entryMode === "percentage" ? "%" : `Out of ${formatNumber(scale.maxPoints)}`}
                      inputMode="decimal"
                      autoComplete="off"
                      maxLength={6}
                      aria-invalid={badMark}
                    />
                  )}
                  <Button
                    variant="ghost"
                    size="icon"
                    className="text-muted-foreground"
                    aria-label={`Remove ${name.toLowerCase()}`}
                    onClick={() => setRows(rows.length > 1 ? rows.filter((r) => r.id !== row.id) : [blankCourse()])}
                  >
                    <X />
                  </Button>
                </div>
                {(badUnits || badMark) && (
                  <p className="mt-1 text-sm text-destructive">
                    {badUnits
                      ? "Units must be a number, 0 or more."
                      : `Enter a number from 0 to ${scale.entryMode === "percentage" ? 100 : scale.maxPoints} that your scale covers.`}
                  </p>
                )}
              </Collapse>
            );
          })}
        </AnimatePresence>
      </ul>
      <Button variant="outline" size="sm" onClick={() => setRows([...rows, blankCourse()])}>
        <Plus /> Add course
      </Button>

      <Simulated>
        {usable > 0 && after !== null ? (
          <>
            <p className="flex flex-wrap items-baseline gap-x-3">
              <RollingNumber
                text={formatAverage(after, policy.decimals)}
                className="text-5xl font-semibold tracking-tight proportional-nums"
              />
              {change_ !== null && (
                <span className="text-muted-foreground">
                  {Math.abs(change_) < 10 ** -policy.decimals / 2
                    ? `No change from ${formatAverage(before, policy.decimals)}`
                    : `${change_ > 0 ? "Up" : "Down"} ${Math.abs(change_).toFixed(policy.decimals)} from ${formatAverage(before, policy.decimals)}`}
                </span>
              )}
            </p>
            {named && (
              <p className="mt-2 font-medium">
                <SwapText text={named.name} />
              </p>
            )}
          </>
        ) : (
          <p className="text-muted-foreground">Enter units and a grade to see your simulated {label}.</p>
        )}
      </Simulated>
      {usable > 0 && after !== null && (
        <div>
          <ClassTrack scale={scale} value={after} compare={before} decimals={policy.decimals} />
          {before !== null && (
            <p className="mt-1 text-xs text-muted-foreground">
              The thin grey line marks your actual {formatAverage(before, policy.decimals)}.
            </p>
          )}
        </div>
      )}
    </section>
  );
}
