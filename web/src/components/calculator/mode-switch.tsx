"use client";

import type { CalculationMode } from "@/types/academic";
import { actions } from "@/lib/storage/store";

const MODES: { value: CalculationMode; label: string; hint: string }[] = [
  { value: "gpa", label: "GPA", hint: "one semester" },
  { value: "cgpa", label: "CGPA", hint: "all semesters" },
];

export function ModeSwitch({ mode }: { mode: CalculationMode }) {
  return (
    <fieldset className="flex w-full rounded-lg bg-secondary p-1 sm:w-fit">
      <legend className="sr-only">What to calculate</legend>
      {MODES.map(({ value, label, hint }) => (
        <label
          key={value}
          className="flex min-h-10 flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-md px-4 text-sm whitespace-nowrap text-muted-foreground has-checked:bg-card has-checked:text-foreground has-checked:ring-1 has-checked:ring-border has-focus-visible:outline-2 has-focus-visible:outline-ring"
        >
          <input type="radio" name="mode" value={value} checked={mode === value} onChange={() => actions.setMode(value)} className="sr-only" />
          <span className="font-semibold">{label}</span>{" "}
          <span className="max-[22rem]:sr-only">{hint}</span>
        </label>
      ))}
    </fieldset>
  );
}
