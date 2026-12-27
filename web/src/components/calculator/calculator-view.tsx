"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { AnimatePresence } from "framer-motion";
import { Plus } from "lucide-react";
import { Collapse } from "@/components/motion/collapse";
import { ScaleBar } from "@/components/grading/scale-bar";
import { Button } from "@/components/ui/button";
import { useAcademic, useSnapshot } from "@/hooks/use-academic";
import { focusSoon } from "@/lib/focus";
import { activeSemesters } from "@/lib/storage/state";
import { actions } from "@/lib/storage/store";
import { courseIssues } from "@/lib/validation/course";
import { scaleIssues } from "@/lib/validation/scale";
import { ModeSwitch } from "./mode-switch";
import { PriorRecordFields, priorIssue } from "./prior-record";
import { RunningTotal } from "./running-total";
import { SemesterCard } from "./semester-card";
import { StorageSettings } from "./storage-settings";

export function CalculatorView() {
  const router = useRouter();
  const { remember } = useSnapshot();
  const { state, result, label } = useAcademic();
  const { mode, scale, policy } = state;
  const [editingScale, setEditingScale] = useState(false);
  const [activeCourse, setActiveCourse] = useState<string | null>(null);
  const [attempted, setAttempted] = useState(false);

  const semesters = activeSemesters(state);
  const gaps = semesters
    .flatMap((semester) => semester.courses)
    .filter((course) => Object.keys(courseIssues(course, scale, policy)).length).length;
  const priorProblem = mode === "cgpa" ? priorIssue(state.prior, scale) : null;
  const nothingCounts = result.overall.average === null;

  let message = "";
  if (attempted) {
    if (gaps) message = `Fix ${gaps === 1 ? "1 course" : `${gaps} courses`} marked in red first.`;
    else if (priorProblem) message = "Check your earlier CGPA and units.";
    else if (nothingCounts) message = "Enter units and a grade for at least one course.";
  }

  function calculate() {
    if (scaleIssues(scale).length) {
      setEditingScale(true);
      return;
    }
    if (!gaps && !priorProblem && !nothingCounts) {
      actions.dismissUndo();
      router.push("/results");
      return;
    }
    setAttempted(true);
    requestAnimationFrame(() =>
      requestAnimationFrame(() => {
        const invalid = document.querySelector<HTMLElement>('main [aria-invalid="true"]');
        if (invalid) invalid.focus();
        else focusSoon(`code-${semesters[0]?.courses[0]?.id}`);
      }),
    );
  }

  return (
    <div className="mx-auto max-w-6xl px-4 pt-6 sm:px-6 sm:pt-8 lg:pb-16">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-2xl font-semibold tracking-tight">{label} calculator</h1>
        <ModeSwitch mode={mode} />
      </div>

      <div className="lg:grid lg:grid-cols-[minmax(0,1fr)_16rem] lg:gap-12">
        <div className="space-y-6 max-lg:pb-8">
          <ScaleBar
            scale={scale}
            customScale={state.customScale}
            policy={policy}
            editing={editingScale}
            onEditingChange={setEditingScale}
          />

          {mode === "cgpa" && <PriorRecordFields prior={state.prior} scale={scale} />}

          <div>
            <AnimatePresence initial={false}>
              {result.semesters.map((entry, index) => (
                <Collapse key={entry.semester.id}>
                  <div className="pb-6">
                    <SemesterCard
                      result={entry}
                      index={index}
                      scale={scale}
                      policy={policy}
                      named={mode === "cgpa"}
                      removable={mode === "cgpa" && semesters.length > 1}
                      showMissing={attempted}
                      activeCourse={activeCourse}
                      onActiveCourse={setActiveCourse}
                    />
                  </div>
                </Collapse>
              ))}
            </AnimatePresence>
          </div>

          {mode === "cgpa" && (
            <Button
              id="add-semester"
              variant="outline"
              className="w-full border-dashed"
              onClick={() => focusSoon(`semester-${actions.addSemester()}`)}
            >
              <Plus /> Add semester
            </Button>
          )}

          <StorageSettings remember={remember} />
        </div>

        <RunningTotal
          label={label}
          summary={result.overall}
          scale={scale}
          policy={policy}
          message={message}
          activeCourse={activeCourse}
          onActiveCourse={setActiveCourse}
          onCalculate={calculate}
        />
      </div>
    </div>
  );
}
