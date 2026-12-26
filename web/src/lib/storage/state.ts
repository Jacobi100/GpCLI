import type { CalculationMode, CalculationPolicy, Course, CourseStatus, GradingScale, PriorRecord, Semester } from "@/types/academic";
import { DEFAULT_POLICY } from "@/lib/calculations/engine";
import { DEFAULT_SCALE } from "@/lib/grading/presets";
import { createId } from "@/lib/id";

export interface AppState {
  mode: CalculationMode;
  scale: GradingScale;
  /** The last scale the student customized, kept so they can switch back to it. */
  customScale: GradingScale | null;
  policy: CalculationPolicy;
  semesters: Semester[];
  prior: PriorRecord;
}

const STARTING_ROWS = 4;

export const blankCourse = (id = createId()): Course => ({
  id, code: "", title: "", units: "", gradeId: "", mark: "", status: "counted",
});

export const blankSemester = (name: string, id = createId()): Semester => ({
  id,
  name,
  courses: Array.from({ length: STARTING_ROWS }, (_, i) => blankCourse(`${id}-${i}`)),
});

/** Fixed ids, so the server and the browser render the same first page. */
export const INITIAL_STATE: AppState = {
  mode: "gpa",
  scale: DEFAULT_SCALE,
  customScale: null,
  policy: DEFAULT_POLICY,
  semesters: [blankSemester("Semester 1", "first")],
  prior: { average: "", units: "" },
};

/** The semesters the current mode uses. Others are kept, not deleted. */
export const activeSemesters = (state: AppState) =>
  state.mode === "gpa" ? state.semesters.slice(0, 1) : state.semesters;

export const activePrior = (state: AppState) => (state.mode === "cgpa" ? state.prior : null);

// Reading saved data. Anything unexpected falls back to a safe value.
type Unknown = Record<string, unknown>;
const isObject = (value: unknown): value is Unknown => typeof value === "object" && value !== null;
const text = (value: unknown) => (typeof value === "string" ? value : "");
const number = (value: unknown, fallback: number) =>
  typeof value === "number" && Number.isFinite(value) ? value : fallback;
const oneOf = <T extends string>(value: unknown, options: readonly T[], fallback: T): T =>
  options.includes(value as T) ? (value as T) : fallback;
const list = (value: unknown) => (Array.isArray(value) ? value.filter(isObject) : []);

const STATUSES: readonly CourseStatus[] = ["counted", "withdrawn", "incomplete", "transfer", "excluded"];

function readScale(value: unknown): GradingScale | null {
  if (!isObject(value) || !text(value.id) || !text(value.name)) return null;
  return {
    id: text(value.id),
    name: text(value.name),
    maxPoints: number(value.maxPoints, 5),
    entryMode: oneOf(value.entryMode, ["grade", "percentage", "mark"], "grade"),
    passMark: number(value.passMark, 0),
    plusMinus: value.plusMinus === true,
    countZeroPoints: value.countZeroPoints !== false,
    grades: list(value.grades).map((grade) => ({
      id: text(grade.id) || createId(),
      symbol: text(grade.symbol),
      points: number(grade.points, 0),
      minPercent: typeof grade.minPercent === "number" ? grade.minPercent : null,
      passing: grade.passing === true,
    })),
    classes: list(value.classes).map((entry) => ({
      id: text(entry.id) || createId(),
      name: text(entry.name),
      min: number(entry.min, 0),
    })),
  };
}

export function readState(value: unknown): AppState | null {
  if (!isObject(value)) return null;
  const scale = readScale(value.scale);
  const semesters = list(value.semesters).map((semester) => ({
    id: text(semester.id) || createId(),
    name: text(semester.name),
    courses: list(semester.courses).map((course) => ({
      id: text(course.id) || createId(),
      code: text(course.code),
      title: text(course.title),
      units: text(course.units),
      gradeId: text(course.gradeId),
      mark: text(course.mark),
      status: oneOf(course.status, STATUSES, "counted"),
    })),
  }));
  if (!scale || !semesters.length) return null;
  const policy = isObject(value.policy) ? value.policy : {};
  const prior = isObject(value.prior) ? value.prior : {};
  return {
    mode: oneOf(value.mode, ["gpa", "cgpa"], "gpa"),
    scale,
    customScale: readScale(value.customScale),
    policy: {
      repeats: oneOf(policy.repeats, ["all", "latest", "highest"], DEFAULT_POLICY.repeats),
      countTransfers: policy.countTransfers === true,
      decimals: Math.min(3, Math.max(1, Math.round(number(policy.decimals, DEFAULT_POLICY.decimals)))),
      rounding: oneOf(policy.rounding, ["half-up", "truncate"], DEFAULT_POLICY.rounding),
    },
    semesters,
    prior: { average: text(prior.average), units: text(prior.units) },
  };
}
