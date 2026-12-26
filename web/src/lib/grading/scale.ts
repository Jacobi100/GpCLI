import type { Course, GradeDefinition, GradingScale, ResultClass, Semester } from "@/types/academic";
import { parseDecimal } from "@/lib/validation/numbers";

export interface ResolvedGrade {
  /** What to show for the result: a symbol, or the mark itself. */
  label: string;
  points: number;
  passing: boolean;
}

/** Highest grade whose lower boundary the percentage reaches. */
export function gradeForPercentage(scale: GradingScale, percent: number): GradeDefinition | null {
  let best: GradeDefinition | null = null;
  for (const grade of scale.grades) {
    if (grade.minPercent === null || percent < grade.minPercent) continue;
    if (!best || grade.minPercent > (best.minPercent ?? -1)) best = grade;
  }
  return best;
}

/** Turns what the student entered into grade points, or null if it can't be. */
export function resolveGrade(course: Course, scale: GradingScale): ResolvedGrade | null {
  if (scale.entryMode === "grade") {
    const grade = scale.grades.find((entry) => entry.id === course.gradeId);
    return grade ? { label: grade.symbol, points: grade.points, passing: grade.passing } : null;
  }

  const mark = parseDecimal(course.mark);
  if (mark === null) return null;

  if (scale.entryMode === "mark") {
    if (mark > scale.maxPoints) return null;
    return { label: String(mark), points: mark, passing: mark >= scale.passMark };
  }

  if (mark > 100) return null;
  const grade = gradeForPercentage(scale, mark);
  return grade ? { label: grade.symbol, points: grade.points, passing: grade.passing } : null;
}

export function classFor(scale: GradingScale, average: number): ResultClass | null {
  return (
    [...scale.classes].sort((a, b) => b.min - a.min).find((entry) => average >= entry.min) ?? null
  );
}

/**
 * Moves entered grades onto another scale. A grade is kept when the new scale
 * has the same grade (by id, then by symbol) and cleared when it doesn't.
 */
export function moveToScale(semesters: Semester[], from: GradingScale, to: GradingScale): Semester[] {
  const symbolOf = new Map(from.grades.map((grade) => [grade.id, grade.symbol]));
  const keepMarks =
    from.entryMode === to.entryMode && (to.entryMode === "percentage" || from.maxPoints === to.maxPoints);

  return semesters.map((semester) => ({
    ...semester,
    courses: semester.courses.map((course) => {
      const match =
        to.grades.find((grade) => grade.id === course.gradeId) ??
        to.grades.find((grade) => grade.symbol === symbolOf.get(course.gradeId));
      return { ...course, gradeId: match?.id ?? "", mark: keepMarks ? course.mark : "" };
    }),
  }));
}

const isModified = (symbol: string) => /[+-]$/.test(symbol);

/** Adds B+ and A- style grades between neighbours, a third of the way each side. */
export function withPlusMinus(grades: GradeDefinition[], createId: () => string): GradeDefinition[] {
  const base = grades.filter((g) => !isModified(g.symbol)).sort((a, b) => b.points - a.points);
  const result: GradeDefinition[] = [];
  const step = (value: number) => Math.round(value * 10) / 10;

  base.forEach((grade, i) => {
    const above = base[i - 1];
    const below = base[i + 1];
    const variant = (sign: "+" | "-", points: number) =>
      result.push({ id: createId(), symbol: grade.symbol + sign, points: step(points), minPercent: null, passing: grade.passing });

    if (above && grade.passing) variant("+", grade.points + (above.points - grade.points) * 0.3);
    result.push(grade);
    if (below && grade.passing) variant("-", grade.points - (grade.points - below.points) * 0.3);
  });
  return result;
}

export const withoutPlusMinus = (grades: GradeDefinition[]) => grades.filter((g) => !isModified(g.symbol));
