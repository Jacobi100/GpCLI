import { expect, it } from "vitest";
import { PRESETS } from "@/lib/grading/presets";
import { parsePasted } from "./paste";

const five = PRESETS[0];
const twenty = PRESETS.find((p) => p.id === "twenty")!;
const read = (text: string, scale = five) =>
  parsePasted(text, scale).map(({ course, missing }) => [course.code, course.title, course.units, course.gradeId.split(":")[1] ?? course.mark, missing]);

it("reads commas, tabs and spaces", () => {
  expect(read("MTH101, Calculus, 3, a\nPHY101\t2\tB\n\nGST 111 2 C\nCHM101 General Chemistry 3 D")).toEqual([
    ["MTH101", "Calculus", "3", "A", null],
    ["PHY101", "", "2", "B", null],
    ["GST 111", "", "2", "C", null],
    ["CHM101", "General Chemistry", "3", "D", null],
  ]);
});

it("keeps unfinished lines and says what is missing", () => {
  expect(read("BIO101\nBIO102, 3\nBIO103, 3, Z").map((r) => [r[0], r[2], r[4]])).toEqual([
    ["BIO101", "", "units and a grade"],
    ["BIO102", "3", "a grade"],
    ["BIO103", "3", "a grade"],
  ]);
});

it("reads marks on a mark scale", () => {
  expect(read("ECO1, 6, 14.5", twenty)).toEqual([["ECO1", "", "6", "14.5", null]]);
});
