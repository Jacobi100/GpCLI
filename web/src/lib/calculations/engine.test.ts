import { describe, expect, it } from "vitest";
import type { CalculationPolicy, Course, GradingScale, Semester } from "@/types/academic";
import { PRESETS } from "@/lib/grading/presets";
import { classFor, gradeForPercentage, moveToScale, withPlusMinus, withoutPlusMinus } from "@/lib/grading/scale";
import { courseIssues } from "@/lib/validation/course";
import { parseDecimal } from "@/lib/validation/numbers";
import { scaleIssues } from "@/lib/validation/scale";
import { averageOf, qualityOf, roundAverage, totalsFor, unitsOf } from "./average";
import { DEFAULT_POLICY, calculateRecord, summarise } from "./engine";
import { ceilTo, requiredAverage } from "./target";

const scale = (id: string) => PRESETS.find((entry) => entry.id === id)!;
const five = scale("five");
const four = scale("four");
let next = 0;

function course(units: string | number, grade: string, extra: Partial<Course> = {}, on: GradingScale = five): Course {
  const typed = on.entryMode !== "grade";
  return {
    id: `t${next++}`, code: "", title: "", units: String(units), status: "counted",
    gradeId: typed ? "" : (on.grades.find((g) => g.symbol === grade)?.id ?? ""),
    mark: typed ? grade : "", ...extra,
  };
}
const semester = (...courses: Course[]): Semester => ({ id: `s${next++}`, name: "Semester", courses });
const policy = (changes: Partial<CalculationPolicy>): CalculationPolicy => ({ ...DEFAULT_POLICY, ...changes });

describe("GPA", () => {
  it("weights by units on the 5.0 scale", () => {
    const result = summarise([course(3, "A"), course(2, "C")], five, DEFAULT_POLICY);
    expect(result.average).toBe(4.2);
    expect(unitsOf(result.totals)).toBe(5);
    expect(qualityOf(result.totals)).toBe(21);
  });

  it("weights by units on the 4.0 scale", () => {
    expect(summarise([course(4, "A", {}, four), course(3, "B", {}, four), course(1, "D", {}, four)], four, DEFAULT_POLICY).average).toBe(3.25);
  });

  it("matches an independent calculation for many unit combinations", () => {
    for (let i = 0; i < 500; i++) {
      const rows = Array.from({ length: 1 + (i % 9) }, (_, k) => ({ units: 1 + ((i * 7 + k * 3) % 6), grade: five.grades[(i + k * 5) % 6] }));
      const expected = rows.reduce((s, r) => s + r.units * r.grade.points, 0) / rows.reduce((s, r) => s + r.units, 0);
      const result = summarise(rows.map((r) => course(r.units, r.grade.symbol)), five, DEFAULT_POLICY);
      expect(averageOf(result.totals)).toBeCloseTo(expected, 10);
    }
  });

  it("counts failed courses, unless zero-point grades are switched off", () => {
    const courses = [course(3, "A"), course(3, "F")];
    expect(summarise(courses, five, DEFAULT_POLICY).average).toBe(2.5);
    expect(summarise(courses, { ...five, countZeroPoints: false }, DEFAULT_POLICY).average).toBe(5);
  });

  it("ignores zero-credit, withdrawn, incomplete and excluded courses", () => {
    const result = summarise(
      [course(3, "B"), course(0, "F"), course(3, "", { status: "withdrawn" }), course(3, "", { status: "incomplete" }), course(3, "F", { status: "excluded" })],
      five, DEFAULT_POLICY);
    expect(result.average).toBe(4);
    expect(result.outcomes.map((o) => o.reason)).toEqual([null, "zero-credit", "withdrawn", "incomplete", "excluded"]);
  });

  it("counts transfer credits only when the policy says so", () => {
    const courses = [course(3, "B"), course(3, "A", { status: "transfer" })];
    expect(summarise(courses, five, DEFAULT_POLICY).average).toBe(4);
    expect(summarise(courses, five, policy({ countTransfers: true })).average).toBe(4.5);
  });

  it("returns nothing, not zero, without usable courses", () => {
    expect(summarise([], five, DEFAULT_POLICY).average).toBeNull();
    expect(summarise([course("", "")], five, DEFAULT_POLICY).outcomes).toEqual([]);
    expect(summarise([course("abc", "A"), course(3, "")], five, DEFAULT_POLICY).average).toBeNull();
  });
});

describe("CGPA", () => {
  it("pools units instead of averaging semester GPAs", () => {
    const result = calculateRecord([semester(course(1, "A")), semester(course(9, "C"))], five, DEFAULT_POLICY);
    expect(result.semesters.map((s) => s.summary.average)).toEqual([5, 3]);
    expect(result.overall.average).toBe(3.2);
    expect(result.semesters.map((s) => s.cumulative.average)).toEqual([5, 3.2]);
  });

  it("includes an earlier record and ignores an unusable one", () => {
    const rows = [semester(course(20, "A"))];
    expect(calculateRecord(rows, five, DEFAULT_POLICY, { average: "4.0", units: "60" }).overall.average).toBe(4.25);
    expect(calculateRecord(rows, five, DEFAULT_POLICY, { average: "6", units: "60" }).overall.average).toBe(5);
  });

  it("treats repeated courses according to policy", () => {
    const rows = [
      semester(course(3, "C", { code: "MTH 101" }), course(3, "A", { code: "PHY101" })),
      semester(course(3, "E", { code: "mth101" })),
    ];
    const overall = (repeats: CalculationPolicy["repeats"]) => calculateRecord(rows, five, policy({ repeats })).overall;
    expect(overall("all").average).toBe(3);
    expect(overall("latest").average).toBe(3);
    expect(overall("highest").average).toBe(4);
    expect(overall("all").counted).toBe(3);
    expect(overall("latest").outcomes.map((o) => o.reason)).toEqual(["replaced", null, null]);
    expect(overall("highest").outcomes.map((o) => o.reason)).toEqual([null, null, "replaced"]);
  });

  it("never treats uncoded courses, or a withdrawn attempt, as the repeat", () => {
    expect(summarise([course(3, "A"), course(3, "C")], five, policy({ repeats: "latest" })).counted).toBe(2);
    const withdrawn = [course(3, "B", { code: "X1" }), course(3, "", { code: "X1", status: "withdrawn" })];
    expect(summarise(withdrawn, five, policy({ repeats: "latest" })).average).toBe(4);
  });
});

describe("grading scales", () => {
  it("ships presets that are valid, except percentages, which need boundaries", () => {
    for (const entry of PRESETS) {
      expect(scaleIssues(entry).length, entry.name).toBe(entry.id === "percentage" ? 1 : 0);
    }
  });

  it("uses custom grade points", () => {
    const custom = { ...five, maxPoints: 7, grades: five.grades.map((g) => (g.symbol === "A" ? { ...g, points: 7 } : g)) };
    expect(summarise([course(2, "A"), course(2, "C")], custom, DEFAULT_POLICY).average).toBe(5);
  });

  it("recalculates when the scale changes, clearing grades it lacks", () => {
    const rows = [semester(course(3, "A"), course(3, "E"))];
    const moved = moveToScale(rows, five, four);
    expect(calculateRecord(moved, four, DEFAULT_POLICY).overall.average).toBe(4);
    expect(moved[0].courses[1].gradeId).toBe("");
  });

  it("converts percentages with the scale's own boundaries", () => {
    const bounds = [70, 60, 50, 45, 0];
    const percent = { ...scale("percentage"), grades: scale("percentage").grades.map((g, i) => ({ ...g, minPercent: bounds[i] })) };
    expect(scaleIssues(percent)).toEqual([]);
    expect([100, 70, 69.99, 45, 44, 0].map((p) => gradeForPercentage(percent, p)?.symbol)).toEqual(["A", "A", "B", "D", "F", "F"]);
    expect(summarise([course(3, "72", {}, percent), course(3, "55", {}, percent)], percent, DEFAULT_POLICY).average).toBe(3);
    expect(summarise([course(3, "72", {}, percent)], scale("percentage"), DEFAULT_POLICY).average).toBeNull();
  });

  it("averages marks directly on the 20-point scale", () => {
    const twenty = scale("twenty");
    expect(summarise([course(6, "14,5", {}, twenty), course(3, "10", {}, twenty)], twenty, DEFAULT_POLICY).average).toBe(13);
    expect(summarise([course(6, "21", {}, twenty)], twenty, DEFAULT_POLICY).average).toBeNull();
  });

  it("adds and removes plus and minus grades", () => {
    const grades = withPlusMinus(four.grades, () => `n${next++}`);
    expect(grades.map((g) => `${g.symbol} ${g.points}`)).toEqual(
      ["A 4", "A- 3.7", "B+ 3.3", "B 3", "B- 2.7", "C+ 2.3", "C 2", "C- 1.7", "D+ 1.3", "D 1", "D- 0.7", "F 0"]);
    expect(withoutPlusMinus(grades)).toEqual(four.grades);
  });

  it("gives the same classes as the command-line version", () => {
    expect([5, 4.5, 4.49, 3.5, 3.49, 2.4, 2.39, 1.5, 1.49, 1, 0.99, 0].map((v) => classFor(five, v)?.name)).toEqual(
      ["First Class", "Second Class Upper", "Second Class Lower", "Third Class", "Pass", "Fail"].flatMap((n) => [n, n]));
    expect(classFor(four, 4)).toBeNull();
  });
});

describe("validation", () => {
  it("rejects bad numbers", () => {
    for (const bad of ["", "-1", "abc", "1e3", "2.555", ".", "10000"]) expect(parseDecimal(bad), bad).toBeNull();
    expect([" 3 ", "2.5", "7,5", ".5", "0"].map((v) => parseDecimal(v))).toEqual([3, 2.5, 7.5, 0.5, 0]);
  });

  it("explains what a course is missing", () => {
    expect(courseIssues(course("", "", { code: "A1" }), five, DEFAULT_POLICY)).toEqual({ units: "Enter the units.", grade: "Choose a grade." });
    expect(courseIssues(course("x", "A"), five, DEFAULT_POLICY).units).toMatch(/number/);
    expect(courseIssues(course("", ""), five, DEFAULT_POLICY)).toEqual({});
    expect(courseIssues(course("", "", { code: "A1", status: "withdrawn" }), five, DEFAULT_POLICY)).toEqual({});
  });

  it("catches broken scales", () => {
    const [a, ...rest] = five.grades;
    expect(scaleIssues({ ...five, grades: [{ ...a, points: 6 }, ...rest] })).toHaveLength(1);
    expect(scaleIssues({ ...five, grades: [a, { ...a, id: "z" }] })).toEqual(["A is listed twice."]);
  });
});

describe("rounding", () => {
  it("rounds halves up exactly, or truncates", () => {
    const eighth = summarise([course(1, "B"), course(7, "C")], five, DEFAULT_POLICY).totals; // 3.125
    expect(roundAverage(eighth, 2)).toBe(3.13);
    expect(roundAverage(eighth, 2, "truncate")).toBe(3.12);
    expect(roundAverage(eighth, 3)).toBe(3.125);
    expect(roundAverage(totalsFor(200, 4.495), 2)).toBe(4.5);
    expect(roundAverage(totalsFor(1, 1.005), 2)).toBe(1.01);
  });
});

describe("what-if", () => {
  const current = totalsFor(60, 3.8);

  it("finds the average needed for a target", () => {
    const result = requiredAverage(current, 4, 20, 5);
    expect(result.kind).toBe("possible");
    if (result.kind === "possible") expect(ceilTo(result.needed, 2)).toBe(4.6);
    expect(result.best).toBeCloseTo(4.1, 10);
  });

  it("knows when a target is out of reach or already certain", () => {
    expect(requiredAverage(current, 4.5, 20, 5).kind).toBe("impossible");
    expect(requiredAverage(current, 2, 20, 5).kind).toBe("secured");
    expect(requiredAverage(current, 4.1, 20, 5).kind).toBe("possible");
  });

  it("rounds the needed average up so it is always enough", () => {
    const start = totalsFor(17, 3.41);
    const result = requiredAverage(start, 4, 21, 5);
    if (result.kind !== "possible") throw new Error("expected possible");
    const shown = ceilTo(result.needed, 2);
    const after = { units: start.units + 2100, quality: start.quality + totalsFor(21, shown).quality };
    expect(averageOf(after)!).toBeGreaterThanOrEqual(4);
  });

  it("applies the repeat policy to a simulated retake", () => {
    const actual = [course(3, "F", { code: "CHM101" }), course(3, "A", { code: "BIO101" })];
    const retake = course(3, "B", { code: "CHM101" });
    expect(summarise([...actual, retake], five, policy({ repeats: "latest" })).average).toBe(4.5);
    expect(summarise([...actual, retake], five, DEFAULT_POLICY).average).toBe(3);
  });
});
