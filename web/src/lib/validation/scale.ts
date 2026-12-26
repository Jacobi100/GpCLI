import type { GradingScale } from "@/types/academic";

/** Everything that would stop a scale from giving a correct result. */
export function scaleIssues(scale: GradingScale): string[] {
  const issues: string[] = [];
  const valid = (n: number) => Number.isFinite(n) && n >= 0;

  if (!scale.name.trim()) issues.push("Give the scale a name.");
  if (!valid(scale.maxPoints) || scale.maxPoints === 0) issues.push("Maximum grade point must be above 0.");

  if (scale.entryMode === "mark") {
    if (!valid(scale.passMark) || scale.passMark > scale.maxPoints)
      issues.push(`Pass mark must be from 0 to ${scale.maxPoints}.`);
  } else {
    if (!scale.grades.length) issues.push("Add at least one grade.");
    const seen = new Set<string>();
    for (const grade of scale.grades) {
      const symbol = grade.symbol.trim();
      if (!symbol) issues.push("Every grade needs a symbol.");
      else if (seen.has(symbol)) issues.push(`${symbol} is listed twice.`);
      seen.add(symbol);
      if (!valid(grade.points)) issues.push(`${symbol || "A grade"} needs a grade point.`);
      else if (grade.points > scale.maxPoints)
        issues.push(`${symbol || "A grade"} is worth more than the maximum of ${scale.maxPoints}.`);
    }
  }

  if (scale.entryMode === "percentage" && scale.grades.length) {
    const bounds = scale.grades.map((grade) => grade.minPercent);
    if (bounds.some((b) => b === null || !valid(b) || b > 100))
      issues.push("Set the lowest percentage for every grade, from 0 to 100.");
    else {
      if (new Set(bounds).size !== bounds.length) issues.push("Two grades start at the same percentage.");
      if (Math.min(...(bounds as number[])) !== 0) issues.push("The lowest grade must start at 0%.");
    }
  }

  for (const entry of scale.classes) {
    if (!entry.name.trim()) issues.push("Every result class needs a name.");
    if (!valid(entry.min) || entry.min > scale.maxPoints)
      issues.push(`${entry.name || "A result class"} must start between 0 and ${scale.maxPoints}.`);
  }
  return [...new Set(issues)];
}
