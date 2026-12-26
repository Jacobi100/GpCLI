import type { AppState } from "@/lib/storage/state";
import type { AcademicResult, NotCountedReason } from "@/lib/calculations/engine";
import { qualityOf, unitsOf } from "@/lib/calculations/average";
import { classFor } from "@/lib/grading/scale";
import { formatAverage, formatNumber } from "@/lib/format";

export const REASONS: Record<NotCountedReason, string> = {
  missing: "Units or grade missing",
  withdrawn: "Withdrawn",
  incomplete: "Incomplete",
  excluded: "Excluded",
  transfer: "Transfer credit",
  "zero-credit": "No credit units",
  "zero-point": "Zero-point result",
  replaced: "Replaced by another attempt",
};

/** Quotes a CSV cell, and stops spreadsheets running typed text as a formula. */
function cell(value: string | number): string {
  const text = String(value);
  const safe = /^[=+\-@\t\r]/.test(text) && Number.isNaN(Number(text)) ? `'${text}` : text;
  return /[",\n\r]/.test(safe) ? `"${safe.replace(/"/g, '""')}"` : safe;
}

export function toCsv(state: AppState, result: AcademicResult, label: string): string {
  const { scale, policy } = state;
  const replaced = new Set(result.overall.outcomes.filter((o) => o.reason === "replaced").map((o) => o.course.id));
  const rows: (string | number)[][] = [
    ["Semester", "Course code", "Course title", "Units", "Grade", "Grade point", "Quality points", "Counted"],
  ];
  for (const { semester, summary } of result.semesters) {
    for (const o of summary.outcomes) {
      const reason = o.reason ?? (replaced.has(o.course.id) ? "replaced" : null);
      rows.push([
        semester.name, o.course.code, o.course.title, o.units ?? "", o.label ?? "", o.points ?? "",
        reason ? "" : formatNumber(o.units! * o.points!), reason ? `No: ${REASONS[reason]}` : "Yes",
      ]);
    }
  }
  rows.push([], [label, formatAverage(result.overall.average, policy.decimals)]);
  rows.push(["Grading scale", scale.name], ["Maximum", scale.maxPoints]);
  rows.push(["Units counted", formatNumber(unitsOf(result.overall.totals))]);
  rows.push(["Quality points", formatNumber(qualityOf(result.overall.totals))]);
  return rows.map((row) => row.map(cell).join(",")).join("\r\n");
}

export function toText(state: AppState, result: AcademicResult, label: string): string {
  const { scale, policy } = state;
  const average = result.overall.average;
  const named = average === null ? null : classFor(scale, average);
  const lines = [
    `${label}: ${formatAverage(average, policy.decimals)} out of ${scale.maxPoints.toFixed(1)}${named ? ` (${named.name})` : ""}`,
    `Units: ${formatNumber(unitsOf(result.overall.totals))}`,
    `Quality points: ${formatNumber(qualityOf(result.overall.totals))}`,
  ];
  if (state.mode === "cgpa")
    for (const { semester, summary } of result.semesters)
      if (summary.average !== null) lines.push(`${semester.name}: ${formatAverage(summary.average, policy.decimals)}`);
  return lines.join("\n");
}
