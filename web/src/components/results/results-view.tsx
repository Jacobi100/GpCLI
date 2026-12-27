"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Button, buttonVariants } from "@/components/ui/button";
import { ClassTrack } from "@/components/charts/class-track";
import { RollingNumber } from "@/components/motion/rolling-number";
import { SwapText } from "@/components/motion/swap-text";
import { RulesDialog } from "@/components/calculator/rules-dialog";
import { useAcademic } from "@/hooks/use-academic";
import { qualityOf, unitsOf } from "@/lib/calculations/average";
import { priorTotals } from "@/lib/calculations/engine";
import { formatAverage, formatNumber, plural } from "@/lib/format";
import { classFor } from "@/lib/grading/scale";
import { activePrior } from "@/lib/storage/state";
import { actions } from "@/lib/storage/store";
import { cn } from "@/lib/utils";
import { ExportMenu } from "./export-menu";
import { SemesterBreakdown } from "./semester-breakdown";

const ProgressionChart = dynamic(() => import("./progression-chart"), {
  ssr: false,
  loading: () => <div className="h-73" />,
});

export function ResultsView() {
  const router = useRouter();
  const { state, result, label } = useAcademic();
  const { scale, policy, mode } = state;
  const { overall } = result;

  if (overall.average === null) {
    return (
      <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
        <h1 className="text-2xl font-semibold tracking-tight">No results yet</h1>
        <p className="mt-2 text-muted-foreground">
          Enter units and a grade for at least one course to see your {label}.
        </p>
        <Link href="/calculator" className={cn(buttonVariants({ size: "lg" }), "mt-6")}>
          Enter courses
        </Link>
      </div>
    );
  }

  const named = classFor(scale, overall.average);
  const charted = result.semesters.filter(({ summary }) => summary.average !== null);
  const notCounted = overall.outcomes.filter((outcome) => outcome.reason).length;
  const hasPrior = priorTotals(activePrior(state), scale).units > 0;

  return (
    <div className="mx-auto max-w-6xl px-4 pt-8 pb-16 sm:px-6 sm:pt-12 print:p-0">
      <section className="grid gap-x-12 gap-y-8 lg:grid-cols-[auto_minmax(0,1fr)] lg:items-end">
        <div>
          <h1 className="text-lg font-medium">Your {label}</h1>
          <p className="mt-1 flex items-baseline gap-3">
            <span className="text-[clamp(5.5rem,24vw,11rem)] leading-[0.95] font-semibold tracking-tight proportional-nums">
              <RollingNumber text={formatAverage(overall.average, policy.decimals)} />
            </span>
            <span className="text-lg text-muted-foreground">of {scale.maxPoints.toFixed(1)}</span>
          </p>
          {named && (
            <p className="mt-3 text-2xl font-semibold tracking-tight">
              <SwapText text={named.name} />
            </p>
          )}
        </div>

        <div className="border-t pt-4 lg:mb-2">
          <dl className="grid grid-cols-3 gap-4">
            {[
              ["Quality points", formatNumber(qualityOf(overall.totals))],
              ["Credit units", formatNumber(unitsOf(overall.totals))],
              ["Courses", String(overall.counted)],
            ].map(([name, value]) => (
              <div key={name}>
                <dt className="text-sm text-muted-foreground">{name}</dt>
                <dd className="mt-1 text-2xl font-semibold tracking-tight sm:text-3xl">
                  <RollingNumber text={value} />
                </dd>
              </div>
            ))}
          </dl>
          <p className="mt-4 text-sm text-muted-foreground">
            {formatNumber(qualityOf(overall.totals))} quality points ÷ {plural(unitsOf(overall.totals), "unit")}, on the{" "}
            {scale.name}.{hasPrior && " Includes your earlier CGPA and units."}
            {notCounted > 0 &&
              ` ${notCounted === 1 ? "1 course isn't" : `${notCounted} courses aren't`} counted; the reasons are below.`}
          </p>
        </div>
      </section>

      <div className="mt-8">
        <ClassTrack scale={scale} value={overall.average} decimals={policy.decimals} />
      </div>

      <div className="mt-6 flex flex-wrap items-center gap-2 print:hidden">
        <Link href="/calculator" className={cn(buttonVariants())}>
          Edit courses
        </Link>
        <RulesDialog policy={policy} trigger={<Button variant="outline" />} confirmLabel="Recalculate">
          Recalculate
        </RulesDialog>
        <Button
          variant="outline"
          onClick={() => {
            actions.startNew();
            router.push("/calculator");
          }}
        >
          Start new
        </Button>
        <ExportMenu state={state} result={result} label={label} />
      </div>

      {mode === "cgpa" && charted.length > 1 && (
        <section className="mt-12">
          <h2 className="mb-3 text-lg font-semibold">Progress by semester</h2>
          <ProgressionChart semesters={charted} maxPoints={scale.maxPoints} decimals={policy.decimals} />
        </section>
      )}

      {overall.outcomes.length > 0 && (
        <section className="mt-12">
          <h2 className="mb-3 text-lg font-semibold">{mode === "cgpa" ? "Semester breakdown" : "Course breakdown"}</h2>
          <SemesterBreakdown result={result} decimals={policy.decimals} cumulative={mode === "cgpa"} />
        </section>
      )}

      <p className="mt-10 text-sm text-muted-foreground print:hidden">
        Planning ahead?{" "}
        <Link href="/simulator" className="text-primary underline underline-offset-4">
          See what your next grades would do
        </Link>
        .
      </p>
    </div>
  );
}
