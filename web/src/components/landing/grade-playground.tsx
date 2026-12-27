"use client";

import { useRef, useState } from "react";
import type { Course, GradingScale } from "@/types/academic";
import { barClip, barColor } from "@/components/charts/points-skyline";
import { RollingNumber } from "@/components/motion/rolling-number";
import { SwapText } from "@/components/motion/swap-text";
import { NativeSelect, NativeSelectOption } from "@/components/ui/native-select";
import { qualityOf, unitsOf } from "@/lib/calculations/average";
import { DEFAULT_POLICY, summarise } from "@/lib/calculations/engine";
import { formatAverage, formatNumber } from "@/lib/format";
import { PRESETS } from "@/lib/grading/presets";
import { classFor } from "@/lib/grading/scale";
import { blankCourse } from "@/lib/storage/state";

const COURSES = [
  { title: "Calculus", units: 4, start: 1 },
  { title: "Coding", units: 3, start: 0.8 },
  { title: "Physics", units: 3, start: 0.6 },
  { title: "Writing", units: 2, start: 0.8 },
];
const SCALES = PRESETS.filter((scale) => scale.entryMode !== "percentage");

interface Option { label: string; points: number; entry: Partial<Course> }

/** Every result a scale allows, lowest first. */
function optionsFor(scale: GradingScale): Option[] {
  if (scale.entryMode === "mark")
    return Array.from({ length: scale.maxPoints + 1 }, (_, mark) => ({ label: String(mark), points: mark, entry: { mark: String(mark) } }));
  return [...scale.grades]
    .sort((a, b) => a.points - b.points)
    .map((grade) => ({ label: grade.symbol, points: grade.points, entry: { gradeId: grade.id } }));
}

const nearest = (options: Option[], points: number) =>
  options.reduce((best, option, i) => (Math.abs(option.points - points) < Math.abs(options[best].points - points) ? i : best), 0);

/** A calculator you play with: drag a bar and watch the average move. Uses the real engine. */
export function GradePlayground() {
  const [scale, setScale] = useState(SCALES[0]);
  const options = optionsFor(scale);
  const [picks, setPicks] = useState(() => COURSES.map(({ start }) => nearest(optionsFor(SCALES[0]), start * SCALES[0].maxPoints)));
  const [dragging, setDragging] = useState<number | null>(null);
  const [touched, setTouched] = useState(false);
  const plot = useRef<HTMLDivElement>(null);

  const courses = COURSES.map(({ title, units }, i): Course => ({
    ...blankCourse(`example-${i}`), title, units: String(units), ...options[picks[i]].entry,
  }));
  const summary = summarise(courses, scale, DEFAULT_POLICY);
  const average = summary.average!;
  const named = classFor(scale, average);

  function pick(index: number, next: number) {
    const clamped = Math.max(0, Math.min(options.length - 1, next));
    setTouched(true);
    setPicks((current) => (current[index] === clamped ? current : current.map((p, i) => (i === index ? clamped : p))));
  }

  function pickAt(index: number, clientY: number) {
    const box = plot.current!.getBoundingClientRect();
    pick(index, nearest(options, ((box.bottom - clientY) / box.height) * scale.maxPoints));
  }

  function changeScale(id: string) {
    const next = SCALES.find((entry) => entry.id === id)!;
    const nextOptions = optionsFor(next);
    // Keep each bar at about the same height on the new scale.
    setPicks(picks.map((p) => nearest(nextOptions, (options[p].points / scale.maxPoints) * next.maxPoints)));
    setScale(next);
  }

  function onKeyDown(event: React.KeyboardEvent, index: number) {
    const moves: Record<string, number> = {
      ArrowUp: picks[index] + 1, ArrowRight: picks[index] + 1,
      ArrowDown: picks[index] - 1, ArrowLeft: picks[index] - 1,
      Home: 0, End: options.length - 1,
    };
    if (!(event.key in moves)) return;
    event.preventDefault();
    pick(index, moves[event.key]);
  }

  return (
    <section aria-label="Try an example" className="overflow-hidden rounded-xl border bg-card">
      <div className="flex items-center justify-between gap-4 border-b bg-muted py-2 pr-2 pl-4">
        <h2 className="text-sm font-medium">Example, not your grades</h2>
        <NativeSelect className="max-w-40 min-w-0" value={scale.id} aria-label="Grading scale for the example" onChange={(event) => changeScale(event.target.value)}>
          {SCALES.map((entry) => (
            <NativeSelectOption key={entry.id} value={entry.id}>{entry.id === "letter" ? "Plus and minus" : entry.name}</NativeSelectOption>
          ))}
        </NativeSelect>
      </div>

      <div className="px-4 pt-10">
        <div ref={plot} className="relative flex h-44 gap-1.5 border-b border-input sm:h-52">
          {COURSES.map(({ title, units }, i) => {
            const option = options[picks[i]];
            const ratio = option.points / scale.maxPoints;
            return (
              <div
                key={title}
                role="slider"
                tabIndex={0}
                aria-orientation="vertical"
                aria-label={`${title}, ${units} units: grade`}
                aria-valuemin={0}
                aria-valuemax={options.length - 1}
                aria-valuenow={picks[i]}
                aria-valuetext={`${option.label}, ${plainPoints(option.points)}`}
                data-dragging={dragging === i || undefined}
                className="group relative h-full min-w-0 cursor-ns-resize rounded-t-sm select-none"
                style={{ flex: `${units} 1 0` }}
                onKeyDown={(event) => onKeyDown(event, i)}
                onPointerDown={(event) => {
                  // On touch only the grip drags, so the page can still scroll over the chart.
                  const grip = (event.target as HTMLElement).closest("[data-grip]");
                  if (event.pointerType === "mouse" ? event.button !== 0 : !grip) return;
                  event.currentTarget.setPointerCapture(event.pointerId);
                  setDragging(i);
                  pickAt(i, event.clientY);
                }}
                onPointerMove={(event) => dragging === i && pickAt(i, event.clientY)}
                onPointerUp={() => setDragging(null)}
                onPointerCancel={() => setDragging(null)}
                onClick={(event) => pickAt(i, event.clientY)}
              >
                <div className="skyline-bar h-full" style={{ background: barColor(ratio), clipPath: barClip(ratio), "--bar": touched ? 0 : i } as React.CSSProperties} />
                <div className="skyline-top pointer-events-none absolute inset-0 z-1" style={{ transform: `translateY(${(1 - ratio) * 100}%)`, "--bar": touched ? 0 : i } as React.CSSProperties}>
                  <span className="absolute -top-8 left-1/2 -translate-x-1/2 bg-card px-1.5 font-semibold">{option.label}</span>
                  <span data-grip className="pointer-events-auto absolute inset-x-0 -top-5 flex h-11 touch-none justify-center pt-6.5">
                    <span className={`h-1 w-6 rounded-full transition-[background-color,scale] duration-150 group-hover:scale-x-125 ${ratio > 0.08 ? "bg-primary-foreground/70 group-hover:bg-primary-foreground" : "bg-transparent"} ${!touched && i === 1 ? "grip-nudge" : ""}`} />
                  </span>
                </div>
              </div>
            );
          })}
          <div aria-hidden className="skyline-line" style={{ transform: `translateY(${(1 - average / scale.maxPoints) * 100}%)` }} />
        </div>
        <div aria-hidden className="flex gap-1.5 pt-2 text-center text-xs">
          {COURSES.map(({ title, units }) => (
            <span key={title} className="min-w-0" style={{ flex: `${units} 1 0` }}>
              {title}
              <span className="block text-muted-foreground">{units} units</span>
            </span>
          ))}
        </div>
      </div>

      <div className="flex items-end justify-between gap-4 px-4 pt-6 pb-4">
        <div className="text-sm text-muted-foreground">
          {named && <SwapText text={named.name} className="font-medium text-foreground" />}
          <p>
            {formatNumber(qualityOf(summary.totals))} points ÷ {formatNumber(unitsOf(summary.totals))} units
          </p>
        </div>
        <RollingNumber text={formatAverage(average, 2)} className="text-6xl leading-none font-semibold tracking-tight proportional-nums sm:text-7xl" />
      </div>
      <p className="border-t px-4 py-2.5 text-sm text-muted-foreground">Drag a bar to change its grade. The dashed line is the GPA.</p>
    </section>
  );
}

const plainPoints = (points: number) => `${formatNumber(points)} ${points === 1 ? "point" : "points"}`;
