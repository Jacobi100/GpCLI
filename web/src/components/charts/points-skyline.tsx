"use client";

import type { CourseOutcome } from "@/lib/calculations/engine";
import { formatNumber } from "@/lib/format";
import { cn } from "@/lib/utils";

/** Stronger results wear more of the accent. Height carries the value; colour only echoes it. */
export const barColor = (ratio: number) =>
  `color-mix(in oklab, var(--primary) ${Math.round(35 + 65 * ratio)}%, var(--chart-bar))`;

/** Cuts a full-height bar down to size. Zero still leaves a visible stub. */
export const barClip = (ratio: number) => `inset(calc(${(1 - ratio) * 100}% - 3px) 0 0 0 round 3px 3px 0 0)`;

interface PointsSkylineProps {
  outcomes: CourseOutcome[];
  maxPoints: number;
  average: number | null;
  activeId: string | null;
  onActiveChange: (id: string | null) => void;
  onSelect: (id: string) => void;
}

/**
 * One bar per course: width is units, height is grade point, so its area is its
 * quality points. The line is the average. Every figure is also in the course
 * rows, so this stays out of the accessibility tree.
 */
export function PointsSkyline({ outcomes, maxPoints, average, activeId, onActiveChange, onSelect }: PointsSkylineProps) {
  const bars = outcomes.filter((outcome) => !outcome.reason);
  const active = bars.find((bar) => bar.course.id === activeId);

  return (
    <div aria-hidden>
      <div className="relative h-28 overflow-hidden border-b border-input" onPointerLeave={() => onActiveChange(null)}>
        <div className="flex h-full gap-0.5">
          {bars.map(({ course, units, points }) => (
            <div
              key={course.id}
              className="h-full min-w-0.5 cursor-pointer"
              style={{ flex: `${units} 1 0` }}
              onPointerEnter={() => onActiveChange(course.id)}
              onClick={() => onSelect(course.id)}
            >
              <div
                className={cn("skyline-bar h-full", active && active.course.id !== course.id && "opacity-40")}
                style={{ background: barColor(points! / maxPoints), clipPath: barClip(points! / maxPoints) }}
              />
            </div>
          ))}
        </div>
        {average !== null && (
          <div className="skyline-line" style={{ transform: `translateY(${(1 - average / maxPoints) * 100}%)` }} />
        )}
      </div>
      <p className="mt-2 min-h-10 text-xs text-muted-foreground">
        {active ? (
          <>
            <span className="font-medium text-foreground">{active.course.code || active.course.title || "Course"}</span>
            <br />
            {formatNumber(active.units!)} units × {formatNumber(active.points!)} = {formatNumber(active.units! * active.points!)} quality points
          </>
        ) : bars.length ? (
          "Width is units, height is grade point. The line is your average."
        ) : (
          "Your courses build up here as you add them."
        )}
      </p>
    </div>
  );
}
