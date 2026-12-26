import type { CalculationPolicy, Course, GradingScale, PriorRecord, Semester } from "@/types/academic";
import { resolveGrade } from "@/lib/grading/scale";
import { isBlank, isEligible } from "@/lib/validation/course";
import { parseDecimal } from "@/lib/validation/numbers";
import { EMPTY, add, roundAverage, totalsFor, type Totals } from "./average";

export type NotCountedReason =
  | "missing"
  | "withdrawn"
  | "incomplete"
  | "excluded"
  | "transfer"
  | "zero-credit"
  | "zero-point"
  | "replaced";

export interface CourseOutcome {
  course: Course;
  label: string | null;
  points: number | null;
  units: number | null;
  passing: boolean | null;
  /** Null when the course counts. */
  reason: NotCountedReason | null;
}

export interface Summary {
  totals: Totals;
  /** Rounded for display. */
  average: number | null;
  counted: number;
  outcomes: CourseOutcome[];
}

export const DEFAULT_POLICY: CalculationPolicy = {
  repeats: "all",
  countTransfers: false,
  decimals: 2,
  rounding: "half-up",
};

const courseKey = (code: string) => code.replace(/[\s-]/g, "").toUpperCase();

function assess(course: Course, scale: GradingScale, policy: CalculationPolicy): CourseOutcome {
  const grade = resolveGrade(course, scale);
  const units = parseDecimal(course.units);
  const outcome = {
    course,
    label: grade?.label ?? null,
    points: grade?.points ?? null,
    passing: grade?.passing ?? null,
    units,
  };
  let reason: NotCountedReason | null = null;
  if (!isEligible(course, policy)) reason = course.status as NotCountedReason;
  else if (!grade || units === null) reason = "missing";
  else if (units === 0) reason = "zero-credit";
  else if (grade.points === 0 && !scale.countZeroPoints) reason = "zero-point";
  return { ...outcome, reason };
}

/** Marks the attempts that a repeat policy leaves out. Order is oldest first. */
function applyRepeats(outcomes: CourseOutcome[], policy: CalculationPolicy): CourseOutcome[] {
  if (policy.repeats === "all") return outcomes;
  const kept = new Map<string, CourseOutcome>();
  for (const outcome of outcomes) {
    const key = courseKey(outcome.course.code);
    if (!key || outcome.reason) continue;
    const best = kept.get(key);
    if (!best || policy.repeats === "latest" || outcome.points! > best.points!) kept.set(key, outcome);
  }
  return outcomes.map((outcome) => {
    const winner = kept.get(courseKey(outcome.course.code));
    return !outcome.reason && winner && winner !== outcome ? { ...outcome, reason: "replaced" } : outcome;
  });
}

export function priorTotals(prior: PriorRecord | null, scale: GradingScale): Totals {
  if (!prior) return EMPTY;
  const average = parseDecimal(prior.average, 3);
  const units = parseDecimal(prior.units);
  if (average === null || units === null || average > scale.maxPoints) return EMPTY;
  return totalsFor(units, average);
}

/** The one place averages are worked out. Works for a semester, a degree or a simulation. */
export function summarise(
  courses: Course[],
  scale: GradingScale,
  policy: CalculationPolicy,
  start: Totals = EMPTY,
): Summary {
  const assessed = courses.filter((course) => !isBlank(course)).map((course) => assess(course, scale, policy));
  const outcomes = applyRepeats(assessed, policy);
  const counting = outcomes.filter((outcome) => !outcome.reason);
  const totals = counting.reduce((sum, o) => add(sum, totalsFor(o.units!, o.points!)), start);
  return {
    totals,
    average: roundAverage(totals, policy.decimals, policy.rounding),
    counted: counting.length,
    outcomes,
  };
}

export interface SemesterResult {
  semester: Semester;
  /** This semester alone, as taken. */
  summary: Summary;
  /** Everything up to and including this semester. */
  cumulative: Summary;
}

export interface AcademicResult {
  overall: Summary;
  semesters: SemesterResult[];
}

export function calculateRecord(
  semesters: Semester[],
  scale: GradingScale,
  policy: CalculationPolicy,
  prior: PriorRecord | null = null,
): AcademicResult {
  const start = priorTotals(prior, scale);
  const soFar: Course[] = [];
  const results = semesters.map((semester) => {
    soFar.push(...semester.courses);
    return {
      semester,
      summary: summarise(semester.courses, scale, policy),
      cumulative: summarise(soFar, scale, policy, start),
    };
  });
  return { overall: summarise(soFar, scale, policy, start), semesters: results };
}
