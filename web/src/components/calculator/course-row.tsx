"use client";

import { Copy, Ellipsis, Trash2 } from "lucide-react";
import type { CalculationPolicy, Course, CourseStatus, GradingScale } from "@/types/academic";
import { Collapse } from "@/components/motion/collapse";
import { RollingNumber } from "@/components/motion/rolling-number";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
  DropdownMenuGroup,
  DropdownMenuLabel,
} from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import { NativeSelect, NativeSelectOption } from "@/components/ui/native-select";
import { formatNumber } from "@/lib/format";
import { resolveGrade } from "@/lib/grading/scale";
import { actions } from "@/lib/storage/store";
import { cn } from "@/lib/utils";
import { courseIssues, isEligible } from "@/lib/validation/course";
import { parseDecimal } from "@/lib/validation/numbers";

/** Shared by the header and every row so the columns line up. */
export const ROW_COLUMNS = "md:grid md:grid-cols-[8rem_minmax(0,1fr)_5rem_7rem_5.5rem_2.5rem] md:gap-2";

export const STATUS_LABELS: Record<CourseStatus, string> = {
  counted: "Counts toward GPA",
  withdrawn: "Withdrawn",
  incomplete: "Incomplete",
  transfer: "Transfer credit",
  excluded: "Excluded",
};

interface CourseRowProps {
  course: Course;
  semesterId: string;
  /** Read out before each field, e.g. "Semester 1, course 2". */
  name: string;
  scale: GradingScale;
  policy: CalculationPolicy;
  showMissing: boolean;
  /** Shows a sample code as the hint. First row only, so it isn't mistaken for data. */
  example: boolean;
  /** Lit up together with this course's bar in the chart. */
  active: boolean;
  onActiveChange: (id: string | null) => void;
  onEnter: () => void;
}

export function CourseRow({
  course,
  semesterId,
  name,
  scale,
  policy,
  showMissing,
  example,
  active,
  onActiveChange,
  onEnter,
}: CourseRowProps) {
  const update = (change: Partial<Course>) => actions.updateCourse(semesterId, course.id, change);
  const grade = resolveGrade(course, scale);
  const counts = isEligible(course, policy);

  // Mistakes show straight away. Gaps only show once the student asks for a result.
  const issues = courseIssues(course, scale, policy);
  const badUnits = Boolean(course.units.trim()) && parseDecimal(course.units) === null;
  const badMark = Boolean(course.mark.trim()) && !grade;
  const unitsError = showMissing || badUnits ? issues.units : undefined;
  const gradeError = showMissing || badMark ? issues.grade : undefined;
  const errorId = `error-${course.id}`;
  const errorText = [unitsError, gradeError].filter(Boolean).join(" ");

  const onKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (event.key === "Enter") {
      event.preventDefault();
      onEnter();
    }
  };

  return (
    <Collapse as="li"
      onPointerEnter={() => onActiveChange(course.id)}
      onPointerLeave={() => onActiveChange(null)}
      onFocus={() => onActiveChange(course.id)}
      onBlur={() => onActiveChange(null)}
    >
      <div className={cn("border-t px-3 py-3 transition-colors duration-150 md:py-1.5", active && "bg-muted/70")}>
        <div className={cn("space-y-2 md:items-center md:space-y-0", ROW_COLUMNS)}>
          <div className="grid grid-cols-[7.5rem_minmax(0,1fr)] gap-2 md:contents">
            <Input
              id={`code-${course.id}`}
              value={course.code}
              onChange={(event) => update({ code: event.target.value })}
              onKeyDown={onKeyDown}
              aria-label={`${name}: course code`}
              placeholder={example ? "e.g. MTH101" : "Code"}
              autoComplete="off"
              autoCapitalize="characters"
              spellCheck={false}
              maxLength={20}
            />
            <Input
              value={course.title}
              onChange={(event) => update({ title: event.target.value })}
              onKeyDown={onKeyDown}
              aria-label={`${name}: course title, optional`}
              placeholder="Title (optional)"
              autoComplete="off"
              maxLength={80}
            />
          </div>

          <div className="grid grid-cols-[5.75rem_minmax(0,1fr)_4.5rem_2.75rem] items-center gap-2 md:contents">
            <div className="relative">
              <Input
                value={course.units}
                onChange={(event) => update({ units: event.target.value })}
                onKeyDown={onKeyDown}
                aria-label={`${name}: credit units`}
                aria-invalid={Boolean(unitsError)}
                aria-describedby={unitsError ? errorId : undefined}
                inputMode="decimal"
                autoComplete="off"
                maxLength={5}
                className="pr-11 md:pr-2.5"
              />
              <span
                aria-hidden
                className="pointer-events-none absolute inset-y-0 right-2.5 flex items-center text-sm text-muted-foreground md:hidden"
              >
                units
              </span>
            </div>

            {scale.entryMode === "grade" ? (
              <NativeSelect
                value={course.gradeId}
                onChange={(event) => update({ gradeId: event.target.value })}
                aria-label={`${name}: grade`}
                aria-invalid={Boolean(gradeError)}
                aria-describedby={gradeError ? errorId : undefined}
                className="w-full"
              >
                <NativeSelectOption value="">Grade</NativeSelectOption>
                {scale.grades.map((entry) => (
                  <NativeSelectOption key={entry.id} value={entry.id}>
                    {entry.symbol}
                  </NativeSelectOption>
                ))}
              </NativeSelect>
            ) : (
              <div className="relative">
                <Input
                  value={course.mark}
                  onChange={(event) => update({ mark: event.target.value })}
                  onKeyDown={onKeyDown}
                  aria-label={`${name}: ${scale.entryMode === "percentage" ? "percentage" : `mark out of ${scale.maxPoints}`}`}
                  aria-invalid={Boolean(gradeError)}
                  aria-describedby={gradeError ? errorId : undefined}
                  inputMode="decimal"
                  autoComplete="off"
                  maxLength={6}
                  className="pr-10"
                />
                <span
                  aria-hidden
                  className="pointer-events-none absolute inset-y-0 right-2.5 flex items-center text-sm text-muted-foreground"
                >
                  {scale.entryMode === "percentage" ? "%" : `/${formatNumber(scale.maxPoints)}`}
                </span>
              </div>
            )}

            <p className="text-right text-sm md:pr-2">
              {!counts ? (
                <span className="text-muted-foreground">
                  {course.status === "transfer" ? "Transfer" : STATUS_LABELS[course.status]}
                </span>
              ) : grade ? (
                <>
                  {scale.entryMode === "percentage" && (
                    <span className="mr-1.5 text-muted-foreground">{grade.label}</span>
                  )}
                  <span className="sr-only">Grade point </span>
                  <RollingNumber text={formatNumber(grade.points)} className="font-medium" />
                </>
              ) : (
                <span aria-hidden className="text-muted-foreground">
                  –
                </span>
              )}
            </p>

            <DropdownMenu>
              <DropdownMenuTrigger
                render={
                  <Button
                    variant="ghost"
                    size="icon"
                    className="text-muted-foreground"
                    aria-label={`${name}: more actions`}
                  />
                }
              >
                <Ellipsis />
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem onClick={() => actions.duplicateCourse(semesterId, course.id)}>
                  <Copy /> Duplicate
                </DropdownMenuItem>
                <DropdownMenuItem variant="destructive" onClick={() => actions.removeCourse(semesterId, course.id)}>
                  <Trash2 /> Remove
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuGroup>
                  <DropdownMenuLabel>Course status</DropdownMenuLabel>
                  <DropdownMenuRadioGroup
                    value={course.status}
                    onValueChange={(status) => update({ status: status as CourseStatus })}
                  >
                    {Object.entries(STATUS_LABELS).map(([value, label]) => (
                      <DropdownMenuRadioItem key={value} value={value}>
                        {label}
                      </DropdownMenuRadioItem>
                    ))}
                  </DropdownMenuRadioGroup>
                </DropdownMenuGroup>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>
        {errorText && (
          <p id={errorId} className="pt-1.5 pb-1 text-sm text-destructive">
            {errorText}
          </p>
        )}
      </div>
    </Collapse>
  );
}
