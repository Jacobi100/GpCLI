"use client";

import { useState } from "react";
import type { GradingScale } from "@/types/academic";
import { formatAverage } from "@/lib/format";
import { classFor } from "@/lib/grading/scale";

interface ClassTrackProps {
  scale: GradingScale;
  value: number;
  decimals: number;
  /** An earlier value to mark for comparison. */
  compare?: number | null;
}

/** Where an average sits on the scale. Point at, tap or tab to a class to see the gap to it. */
export function ClassTrack({ scale, value, decimals, compare = null }: ClassTrackProps) {
  const [picked, setPicked] = useState<string | null>(null);
  const ordered = [...scale.classes].sort((a, b) => a.min - b.min);
  const segments = ordered.map((entry, i) => ({ ...entry, max: ordered[i + 1]?.min ?? scale.maxPoints }));
  // A scale can start its lowest class above 0. Keep that gap to scale.
  const lead = ordered.length ? ordered[0].min : scale.maxPoints;
  const show = (n: number) => formatAverage(n, Math.max(decimals, 2));
  const percent = (n: number) => `${(n / scale.maxPoints) * 100}%`;

  const current = classFor(scale, value);
  const nextUp = ordered.find((entry) => entry.min > value);
  const target = segments.find((entry) => entry.id === picked);

  let text = "";
  if (target && target.id !== current?.id) {
    text = target.min > value
      ? `${target.name} starts at ${show(target.min)}, ${show(target.min - value)} above this.`
      : `${target.name} is ${show(target.min)} up to ${show(target.max)}, below this.`;
  } else if (current && nextUp) text = `${show(nextUp.min - value)} more to reach ${nextUp.name}.`;
  else if (current) text = `${current.name} starts at ${show(current.min)}, the highest class on this scale.`;

  const pieces = (className: string) => (
    <>
      {lead > 0 && <span className={className} style={{ flex: `${lead} 1 0` }} />}
      {segments.map((entry) => (
        <span key={entry.id} className={className} style={{ flex: `${entry.max - entry.min} 1 0` }} />
      ))}
    </>
  );

  return (
    <div onPointerLeave={() => setPicked(null)}>
      <div className="relative h-11">
        <div aria-hidden className="absolute inset-x-0 top-1/2 flex h-2.5 -translate-y-1/2 gap-0.5">{pieces("rounded-xs bg-chart-bar/60")}</div>
        <div
          aria-hidden
          className="track-fill absolute inset-x-0 top-1/2 flex h-2.5 -translate-y-1/2 gap-0.5"
          style={{ clipPath: `inset(0 calc(100% - ${percent(value)}) 0 0)` }}
        >
          {pieces("rounded-xs bg-primary")}
        </div>
        {compare !== null && (
          <span aria-hidden className="absolute top-1/2 h-6 w-0.5 -translate-1/2 bg-muted-foreground" style={{ left: percent(compare) }} />
        )}
        {/* The marker's box slides past the right edge, so it is clipped to keep the page from scrolling sideways. */}
        <span aria-hidden className="pointer-events-none absolute -inset-x-1 inset-y-0 overflow-hidden px-1">
          <span className="track-marker relative block h-full" style={{ transform: `translateX(${percent(value)})` }}>
            <span className="absolute top-1/2 left-0 h-7 w-1 -translate-1/2 rounded-full bg-foreground ring-2 ring-background" />
          </span>
        </span>
        {segments.length > 0 && (
          <div className="absolute inset-0 flex">
            {lead > 0 && <span style={{ flex: `${lead} 1 0` }} />}
            {segments.map((entry) => (
              <button
                key={entry.id}
                type="button"
                style={{ flex: `${entry.max - entry.min} 1 0` }}
                className="min-w-0 rounded-md"
                aria-label={`${entry.name}, from ${show(entry.min)}`}
                aria-pressed={picked === entry.id}
                onPointerEnter={(event) => event.pointerType === "mouse" && setPicked(entry.id)}
                onFocus={() => setPicked(entry.id)}
                onBlur={() => setPicked(null)}
                onClick={() => setPicked(entry.id)}
              />
            ))}
          </div>
        )}
      </div>
      {text && <p aria-live="polite" className="text-sm text-muted-foreground">{text}</p>}
    </div>
  );
}
