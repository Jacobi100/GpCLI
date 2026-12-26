/** How a student enters a result for a course. */
export type EntryMode =
  /** Pick a grade such as A or B+. */
  | "grade"
  /** Type a percentage, converted to a grade by the scale's boundaries. */
  | "percentage"
  /** Type a mark that is itself the grade point, such as 14 out of 20. */
  | "mark";

export interface GradeDefinition {
  id: string;
  symbol: string;
  points: number;
  /** Lowest percentage that earns this grade. Null when not defined. */
  minPercent: number | null;
  passing: boolean;
}

/** A named range of averages, such as First Class. */
export interface ResultClass {
  id: string;
  name: string;
  min: number;
}

export interface GradingScale {
  id: string;
  name: string;
  maxPoints: number;
  entryMode: EntryMode;
  grades: GradeDefinition[];
  /** Lowest passing mark. Only used when entryMode is "mark". */
  passMark: number;
  plusMinus: boolean;
  /** When false, results worth zero points are left out of the average. */
  countZeroPoints: boolean;
  classes: ResultClass[];
}

export type CourseStatus = "counted" | "withdrawn" | "incomplete" | "transfer" | "excluded";

export interface Course {
  id: string;
  code: string;
  title: string;
  /** Kept as typed, so half-finished input is never lost. */
  units: string;
  gradeId: string;
  /** Percentage or mark, depending on the scale's entry mode. */
  mark: string;
  status: CourseStatus;
}

export interface Semester {
  id: string;
  name: string;
  courses: Course[];
}

export type RepeatPolicy = "all" | "latest" | "highest";
export type RoundingMode = "half-up" | "truncate";

export interface CalculationPolicy {
  repeats: RepeatPolicy;
  countTransfers: boolean;
  decimals: number;
  rounding: RoundingMode;
}

/** Results from before the semesters entered here. */
export interface PriorRecord {
  average: string;
  units: string;
}

export type CalculationMode = "gpa" | "cgpa";
