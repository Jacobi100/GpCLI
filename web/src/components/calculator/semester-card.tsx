"use client";

import { AnimatePresence } from "framer-motion";
import { ClipboardPaste, Plus, Trash2 } from "lucide-react";
import type { CalculationPolicy, GradingScale } from "@/types/academic";
import type { SemesterResult } from "@/lib/calculations/engine";
import { RollingNumber } from "@/components/motion/rolling-number";
import { Button } from "@/components/ui/button";
import { formatAverage, formatNumber } from "@/lib/format";
import { unitsOf } from "@/lib/calculations/average";
import { actions } from "@/lib/storage/store";
import { cn } from "@/lib/utils";
import { focusSoon } from "@/lib/focus";
import { CourseRow, ROW_COLUMNS } from "./course-row";
import { PasteDialog } from "./paste-dialog";

interface SemesterCardProps {
  result: SemesterResult;
  index: number;
  scale: GradingScale;
  policy: CalculationPolicy;
  /** GPA mode has a single, unnamed semester. */
  named: boolean;
  removable: boolean;
  showMissing: boolean;
  activeCourse: string | null;
  onActiveCourse: (id: string | null) => void;
}

export function SemesterCard({
  result,
  index,
  scale,
  policy,
  named,
  removable,
  showMissing,
  activeCourse,
  onActiveCourse,
}: SemesterCardProps) {
  const { semester, summary } = result;
  const title = named ? semester.name || `Semester ${index + 1}` : "Courses";
  const addCourse = () => focusSoon(`code-${actions.addCourse(semester.id)}`);

  return (
    <section aria-label={title} className="overflow-hidden rounded-lg border bg-card">
      <div className="flex min-h-12 items-center gap-2 bg-muted px-3 py-1">
        {named ? (
          <input
            id={`semester-${semester.id}`}
            value={semester.name}
            onChange={(event) => actions.renameSemester(semester.id, event.target.value)}
            aria-label={`Name of semester ${index + 1}`}
            placeholder={`Semester ${index + 1}`}
            maxLength={40}
            autoComplete="off"
            className="-ml-2 h-10 min-w-0 flex-1 rounded-md border border-transparent bg-transparent px-2 text-base font-semibold hover:border-input focus:bg-card"
          />
        ) : (
          <h2 className="flex-1 font-semibold">Courses</h2>
        )}
        <p className="shrink-0 text-sm text-muted-foreground">
          <span className="max-sm:sr-only">{formatNumber(unitsOf(summary.totals))} units, </span>
          GPA{" "}
          <RollingNumber
            text={formatAverage(summary.average, policy.decimals)}
            className="font-semibold text-foreground"
          />
        </p>
        {removable && (
          <Button
            variant="ghost"
            size="icon"
            className="-mr-2 text-muted-foreground"
            aria-label={`Remove ${title}`}
            onClick={() => {
              actions.removeSemester(semester.id);
              focusSoon("add-semester");
            }}
          >
            <Trash2 />
          </Button>
        )}
      </div>

      <div aria-hidden className={cn("hidden border-t px-3 py-2 text-xs text-muted-foreground", ROW_COLUMNS)}>
        <span className="pl-2.5">Course code</span>
        <span className="pl-2.5">Title</span>
        <span className="pl-2.5">Units</span>
        <span className="pl-2.5">
          {scale.entryMode === "grade" ? "Grade" : scale.entryMode === "percentage" ? "Percentage" : "Mark"}
        </span>
        <span className="pr-2 text-right">Grade point</span>
      </div>

      <ul>
        <AnimatePresence initial={false}>
          {semester.courses.map((course, i) => (
            <CourseRow
              key={course.id}
              course={course}
              semesterId={semester.id}
              name={named ? `${title}, course ${i + 1}` : `Course ${i + 1}`}
              scale={scale}
              policy={policy}
              showMissing={showMissing}
              example={index === 0 && i === 0}
              active={activeCourse === course.id}
              onActiveChange={onActiveCourse}
              onEnter={() => {
                const next = semester.courses[i + 1];
                if (next) focusSoon(`code-${next.id}`);
                else addCourse();
              }}
            />
          ))}
        </AnimatePresence>
      </ul>

      <div className="flex flex-wrap gap-1 border-t p-2">
        <Button variant="outline" size="sm" onClick={addCourse}>
          <Plus /> Add course
        </Button>
        <PasteDialog
          semesterId={semester.id}
          scale={scale}
          trigger={
            <>
              <ClipboardPaste /> Paste a list
            </>
          }
        />
      </div>
    </section>
  );
}
