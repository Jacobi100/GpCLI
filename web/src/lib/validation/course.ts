import type { CalculationPolicy, Course, GradingScale } from "@/types/academic";
import { resolveGrade } from "@/lib/grading/scale";
import { parseDecimal } from "./numbers";

export interface CourseIssues {
  units?: string;
  grade?: string;
}

/** Blank rows are ignored rather than reported. */
export function isBlank(course: Course): boolean {
  return ![course.code, course.title, course.units, course.gradeId, course.mark].some((v) => v.trim());
}

/** Whether a course's status lets it count at all. */
export function isEligible(course: Course, policy: CalculationPolicy): boolean {
  return course.status === "counted" || (course.status === "transfer" && policy.countTransfers);
}

function markIssue(course: Course, scale: GradingScale): string {
  if (scale.entryMode === "grade") return "Choose a grade.";
  const max = scale.entryMode === "percentage" ? 100 : scale.maxPoints;
  const mark = parseDecimal(course.mark);
  if (!course.mark.trim()) return scale.entryMode === "percentage" ? "Enter a percentage." : "Enter a mark.";
  if (mark === null || mark > max) return `Enter a number from 0 to ${max}.`;
  return `No grade covers ${mark}%. Check your scale's boundaries.`;
}

export function courseIssues(course: Course, scale: GradingScale, policy: CalculationPolicy): CourseIssues {
  if (isBlank(course) || !isEligible(course, policy)) return {};
  const issues: CourseIssues = {};
  if (!course.units.trim()) issues.units = "Enter the units.";
  else if (parseDecimal(course.units) === null) issues.units = "Units must be a number, 0 or more.";
  if (!resolveGrade(course, scale)) issues.grade = markIssue(course, scale);
  return issues;
}
