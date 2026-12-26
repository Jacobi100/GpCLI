import type { Course, GradingScale } from "@/types/academic";
import { blankCourse } from "@/lib/storage/state";
import { parseDecimal } from "./numbers";

export interface PastedLine {
  text: string;
  course: Course;
  /** What the student still needs to fill in, if anything. */
  missing: string | null;
}

function splitLine(line: string): string[] {
  const byMark = line.split(/\t|,|;/).map((part) => part.trim());
  if (byMark.length > 1) return byMark;
  const words = line.trim().split(/\s+/);
  // "MTH 101 3 A": rejoin a course code written with a space.
  if (words.length > 2 && /^[a-z]+$/i.test(words[0]) && /^\d{3,}[a-z]?$/i.test(words[1])) {
    return [`${words[0]} ${words[1]}`, ...words.slice(2)];
  }
  return words;
}

/** Reads one course per line: code, optional title, units, grade. */
export function parsePasted(input: string, scale: GradingScale): PastedLine[] {
  const gradeOf = (symbol: string) =>
    scale.grades.find((grade) => grade.symbol.toUpperCase() === symbol.toUpperCase());

  return input
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line) => {
      const [code, ...rest] = splitLine(line);
      const course: Course = { ...blankCourse(), code };

      if (scale.entryMode === "grade") {
        const grade = gradeOf(rest.at(-1) ?? "");
        if (grade) {
          course.gradeId = grade.id;
          rest.pop();
        } else if (rest.length > 1 && parseDecimal(rest.at(-1)!) === null && parseDecimal(rest.at(-2)!) !== null) {
          rest.pop(); // A grade this scale doesn't have.
        }
      } else if (rest.length > 1 && parseDecimal(rest.at(-1)!) !== null && parseDecimal(rest.at(-2)!) !== null) {
        course.mark = rest.pop()!;
      }

      if (rest.length && parseDecimal(rest.at(-1)!) !== null) course.units = rest.pop()!;
      course.title = rest.filter(Boolean).join(" ");

      const missing = [!course.units && "units", !course.gradeId && !course.mark && "a grade"].filter(Boolean);
      return { text: line, course, missing: missing.length ? missing.join(" and ") : null };
    });
}
