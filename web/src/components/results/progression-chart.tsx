"use client";

import { Bar, CartesianGrid, ComposedChart, LabelList, Line, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { useReducedMotion } from "framer-motion";
import type { SemesterResult } from "@/lib/calculations/engine";
import { formatAverage } from "@/lib/format";

interface ProgressionChartProps {
  semesters: SemesterResult[];
  maxPoints: number;
  decimals: number;
}

export default function ProgressionChart({ semesters, maxPoints, decimals }: ProgressionChartProps) {
  const moving = !useReducedMotion();
  const data = semesters.map(({ semester, summary, cumulative }, i) => ({
    name: semester.name || `Semester ${i + 1}`,
    gpa: summary.average,
    cgpa: cumulative.average,
  }));
  const last = data.length - 1;
  const tick = { fill: "var(--muted-foreground)", fontSize: 12 };

  return (
    <figure>
      <figcaption className="mb-4 flex flex-wrap items-center gap-x-5 gap-y-1 text-sm text-muted-foreground">
        <span className="flex items-center gap-2"><span aria-hidden className="h-3 w-2.5 rounded-t-xs bg-chart-bar" /> Semester GPA</span>
        <span className="flex items-center gap-2"><span aria-hidden className="h-0.5 w-4 bg-chart-line" /> CGPA to date</span>
      </figcaption>
      {/* The semester table on this page holds the same figures as text. */}
      <div aria-hidden className="h-64 w-full">
        <ResponsiveContainer width="100%" height="100%" initialDimension={{ width: 640, height: 256 }}>
          <ComposedChart data={data} margin={{ top: 20, right: 12, bottom: 0, left: -18 }} accessibilityLayer={false}>
            <CartesianGrid vertical={false} stroke="var(--border)" />
            <XAxis dataKey="name" tick={tick} tickLine={false} axisLine={{ stroke: "var(--input)" }} interval="preserveStartEnd" />
            <YAxis domain={[0, maxPoints]} tick={tick} tickLine={false} axisLine={false} tickCount={6} />
            <Tooltip
              cursor={{ fill: "var(--muted)" }}
              content={({ active, payload, label }) =>
                active && payload?.length ? (
                  <div className="rounded-md border bg-popover px-3 py-2 text-sm">
                    <p className="font-medium">{label}</p>
                    <p className="text-muted-foreground">GPA <span className="font-medium text-foreground">{formatAverage(payload[0].payload.gpa, decimals)}</span></p>
                    <p className="text-muted-foreground">CGPA <span className="font-medium text-foreground">{formatAverage(payload[0].payload.cgpa, decimals)}</span></p>
                  </div>
                ) : null
              }
            />
            <Bar dataKey="gpa" fill="var(--chart-bar)" maxBarSize={24} radius={[4, 4, 0, 0]} isAnimationActive={moving} animationDuration={500} animationEasing="ease-out" />
            <Line dataKey="cgpa" type="linear" connectNulls stroke="var(--chart-line)" strokeWidth={2} isAnimationActive={moving} animationBegin={250} animationDuration={700} animationEasing="ease-out"
              dot={{ r: 4, fill: "var(--chart-line)", stroke: "var(--background)", strokeWidth: 2 }}
              activeDot={{ r: 5, fill: "var(--chart-line)", stroke: "var(--background)", strokeWidth: 2 }}>
              <LabelList
                dataKey="cgpa"
                content={({ x, y, index, value }) =>
                  index === last && value != null ? (
                    <text x={Number(x)} y={Number(y) - 12} textAnchor="middle" fill="var(--foreground)" fontSize={13} fontWeight={600}>
                      {formatAverage(Number(value), decimals)}
                    </text>
                  ) : null
                }
              />
            </Line>
          </ComposedChart>
        </ResponsiveContainer>
      </div>
    </figure>
  );
}
