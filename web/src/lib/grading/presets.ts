import type { EntryMode, GradeDefinition, GradingScale, ResultClass } from "@/types/academic";

type GradeRow = [symbol: string, points: number, passing?: boolean];

function grades(scaleId: string, rows: GradeRow[]): GradeDefinition[] {
  return rows.map(([symbol, points, passing = points > 0]) => ({
    id: `${scaleId}:${symbol}`,
    symbol,
    points,
    minPercent: null,
    passing,
  }));
}

interface PresetInput {
  id: string;
  name: string;
  maxPoints: number;
  rows?: GradeRow[];
  entryMode?: EntryMode;
  passMark?: number;
  plusMinus?: boolean;
  classes?: ResultClass[];
}

function preset(input: PresetInput): GradingScale {
  return {
    id: input.id,
    name: input.name,
    maxPoints: input.maxPoints,
    entryMode: input.entryMode ?? "grade",
    grades: grades(input.id, input.rows ?? []),
    passMark: input.passMark ?? 0,
    plusMinus: input.plusMinus ?? false,
    countZeroPoints: true,
    classes: input.classes ?? [],
  };
}

/** Starting points only. Every value can be changed in the scale editor. */
export const PRESETS: GradingScale[] = [
  preset({
    id: "five",
    name: "5.0 scale",
    maxPoints: 5,
    rows: [["A", 5], ["B", 4], ["C", 3], ["D", 2], ["E", 1], ["F", 0]],
    // Same boundaries as category.py in the command-line version.
    classes: [
      { id: "five:first", name: "First Class", min: 4.5 },
      { id: "five:upper", name: "Second Class Upper", min: 3.5 },
      { id: "five:lower", name: "Second Class Lower", min: 2.4 },
      { id: "five:third", name: "Third Class", min: 1.5 },
      { id: "five:pass", name: "Pass", min: 1 },
      { id: "five:fail", name: "Fail", min: 0 },
    ],
  }),
  preset({
    id: "four",
    name: "4.0 scale",
    maxPoints: 4,
    rows: [["A", 4], ["B", 3], ["C", 2], ["D", 1], ["F", 0]],
  }),
  preset({
    id: "letter",
    name: "Letter grades with plus and minus",
    maxPoints: 4,
    plusMinus: true,
    rows: [
      ["A", 4], ["A-", 3.7], ["B+", 3.3], ["B", 3], ["B-", 2.7], ["C+", 2.3],
      ["C", 2], ["C-", 1.7], ["D+", 1.3], ["D", 1], ["D-", 0.7], ["F", 0],
    ],
  }),
  preset({
    id: "ten",
    name: "10-point scale",
    maxPoints: 10,
    rows: [["O", 10], ["A+", 9], ["A", 8], ["B+", 7], ["B", 6], ["C", 5], ["P", 4], ["F", 0]],
    plusMinus: true,
  }),
  preset({ id: "twenty", name: "20-point marks", maxPoints: 20, entryMode: "mark", passMark: 10 }),
  // Boundaries are deliberately blank: 80% does not mean the same thing everywhere.
  preset({
    id: "percentage",
    name: "Percentages",
    maxPoints: 4,
    entryMode: "percentage",
    rows: [["A", 4], ["B", 3], ["C", 2], ["D", 1], ["F", 0]],
  }),
];

export const DEFAULT_SCALE = PRESETS[0];

export const isPreset = (scale: GradingScale) => PRESETS.some((entry) => entry.id === scale.id);
