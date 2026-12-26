"use client";

import { SlidersHorizontal } from "lucide-react";
import type { CalculationPolicy, GradingScale } from "@/types/academic";
import { RulesDialog } from "@/components/calculator/rules-dialog";
import { Button } from "@/components/ui/button";
import { NativeSelect, NativeSelectOption } from "@/components/ui/native-select";
import { formatNumber } from "@/lib/format";
import { PRESETS } from "@/lib/grading/presets";
import { actions } from "@/lib/storage/store";
import { scaleIssues } from "@/lib/validation/scale";
import { ScaleEditor } from "./scale-editor";

interface ScaleBarProps {
  scale: GradingScale;
  customScale: GradingScale | null;
  policy: CalculationPolicy;
  editing: boolean;
  onEditingChange: (editing: boolean) => void;
}

export function ScaleBar({ scale, customScale, policy, editing, onEditingChange }: ScaleBarProps) {
  const options = customScale ? [...PRESETS, customScale] : PRESETS;
  const incomplete = scaleIssues(scale).length > 0;

  return (
    <section aria-label="Grading scale" className="space-y-3">
      <div className="flex flex-wrap items-end gap-2">
        <label className="grid flex-1 max-sm:basis-full sm:min-w-60 gap-1.5 sm:max-w-xs">
          <span className="text-sm font-medium">Grading scale</span>
          <NativeSelect
            className="w-full"
            value={scale.id}
            onChange={(event) => {
              const next = options.find((option) => option.id === event.target.value);
              if (next) actions.setScale(next);
            }}
          >
            {options.map((option) => (
              <NativeSelectOption key={option.id} value={option.id}>{option.name}</NativeSelectOption>
            ))}
          </NativeSelect>
        </label>
        <Button variant="outline" className="max-sm:flex-1 max-sm:px-3" onClick={() => onEditingChange(true)}>
          <SlidersHorizontal className="max-sm:hidden" /> Customize grading scale
        </Button>
        <RulesDialog policy={policy} trigger={<Button variant="outline" className="max-sm:flex-1 max-sm:px-3" />} confirmLabel="Save rules">
          Calculation rules
        </RulesDialog>
      </div>

      {incomplete ? (
        <p className="text-sm text-warning">
          Percentages convert to grades differently at every university. Choose “Customize grading scale” to enter yours
          before you calculate.
        </p>
      ) : (
        <dl className="flex flex-wrap gap-x-4 gap-y-1 text-sm">
          <div className="flex gap-1.5">
            <dt className="text-muted-foreground">Maximum</dt>
            <dd className="font-semibold">{scale.maxPoints.toFixed(1)}</dd>
          </div>
          {scale.entryMode === "mark" ? (
            <div className="flex gap-1.5">
              <dt className="text-muted-foreground">Pass mark</dt>
              <dd className="font-medium">{formatNumber(scale.passMark)}</dd>
            </div>
          ) : (
            scale.grades.map((grade) => (
              <div key={grade.id} className="flex gap-1.5">
                <dt className="text-muted-foreground">
                  {grade.symbol}
                  {scale.entryMode === "percentage" && ` (${formatNumber(grade.minPercent ?? 0)}%+)`}
                </dt>
                <dd className="font-medium">{formatNumber(grade.points)}</dd>
              </div>
            ))
          )}
        </dl>
      )}
      <ScaleEditor scale={scale} open={editing} onOpenChange={onEditingChange} />
    </section>
  );
}
