"use client";

import { motion } from "framer-motion";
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
          className="relative flex min-h-10 flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-md px-4 text-sm whitespace-nowrap text-muted-foreground transition-colors duration-150 hover:text-foreground has-checked:text-foreground has-focus-visible:outline-2 has-focus-visible:outline-ring"
        >
          <input type="radio" name="mode" value={value} checked={mode === value} onChange={() => actions.setMode(value)} className="sr-only" />
          {mode === value && <motion.span layoutId="mode-thumb" className="absolute inset-0 rounded-md border bg-card" />}
          <span className="relative font-semibold">{label}</span>{" "}
          <span className="relative max-[22rem]:sr-only">{hint}</span>
        </label>
      ))}
    </fieldset>
  );
}
