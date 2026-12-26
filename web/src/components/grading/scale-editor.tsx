"use client";

import { useState } from "react";
import { Plus, X } from "lucide-react";
import type { EntryMode, GradingScale } from "@/types/academic";
import { Button } from "@/components/ui/button";
import {
  Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { NativeSelect, NativeSelectOption } from "@/components/ui/native-select";
import { Switch } from "@/components/ui/switch";
import { isPreset } from "@/lib/grading/presets";
import { withPlusMinus, withoutPlusMinus } from "@/lib/grading/scale";
import { createId } from "@/lib/id";
import { actions } from "@/lib/storage/store";
import { parseDecimal } from "@/lib/validation/numbers";
import { scaleIssues } from "@/lib/validation/scale";

// Numbers are edited as text so half-typed values like "3." aren't mangled.
interface DraftGrade { id: string; symbol: string; points: string; minPercent: string; passing: boolean }
interface DraftClass { id: string; name: string; min: string }
interface Draft {
  name: string;
  maxPoints: string;
  passMark: string;
  entryMode: EntryMode;
  countZeroPoints: boolean;
  plusMinus: boolean;
  grades: DraftGrade[];
  classes: DraftClass[];
}

const toText = (value: number | null) => (value === null ? "" : String(value));
const toNumber = (value: string) => parseDecimal(value, 3) ?? NaN;

function toDraft(scale: GradingScale): Draft {
  return {
    name: isPreset(scale) ? `${scale.name} (customized)` : scale.name,
    maxPoints: toText(scale.maxPoints),
    passMark: toText(scale.passMark),
    entryMode: scale.entryMode,
    countZeroPoints: scale.countZeroPoints,
    plusMinus: scale.plusMinus,
    grades: scale.grades.map((g) => ({ ...g, points: toText(g.points), minPercent: toText(g.minPercent) })),
    classes: scale.classes.map((c) => ({ ...c, min: toText(c.min) })),
  };
}

function toScale(draft: Draft): GradingScale {
  return {
    id: "custom",
    name: draft.name.trim(),
    maxPoints: toNumber(draft.maxPoints),
    passMark: draft.entryMode === "mark" ? toNumber(draft.passMark) : 0,
    entryMode: draft.entryMode,
    countZeroPoints: draft.countZeroPoints,
    plusMinus: draft.plusMinus,
    grades: draft.grades.map((g) => ({
      id: g.id,
      symbol: g.symbol.trim(),
      points: toNumber(g.points),
      passing: g.passing,
      minPercent: g.minPercent.trim() ? toNumber(g.minPercent) : null,
    })),
    classes: draft.classes.map((c) => ({ id: c.id, name: c.name.trim(), min: toNumber(c.min) })),
  };
}

/** Evenly spaced placeholder boundaries, best grade first and the last at 0. */
function exampleBoundaries(count: number): number[] {
  if (count < 2) return [0];
  const step = count > 2 ? 40 / (count - 2) : 0;
  return Array.from({ length: count }, (_, i) => (i === count - 1 ? 0 : Math.round(80 - i * step)));
}

interface ScaleEditorProps {
  scale: GradingScale;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function ScaleEditor({ scale, open, onOpenChange }: ScaleEditorProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="flex max-h-[calc(100dvh-2rem)] flex-col sm:max-w-2xl">
        {/* Mounted per opening, so it always starts from the current scale. */}
        <EditorForm scale={scale} onClose={() => onOpenChange(false)} />
      </DialogContent>
    </Dialog>
  );
}

function EditorForm({ scale, onClose }: { scale: GradingScale; onClose: () => void }) {
  const [draft, setDraft] = useState(() => toDraft(scale));
  const [issues, setIssues] = useState<string[]>([]);
  const change = (next: Partial<Draft>) => {
    setDraft({ ...draft, ...next });
    setIssues([]);
  };
  const changeGrade = (id: string, next: Partial<DraftGrade>) =>
    change({ grades: draft.grades.map((g) => (g.id === id ? { ...g, ...next } : g)) });
  const changeClass = (id: string, next: Partial<DraftClass>) =>
    change({ classes: draft.classes.map((c) => (c.id === id ? { ...c, ...next } : c)) });

  const usesGrades = draft.entryMode !== "mark";
  const usesPercent = draft.entryMode === "percentage";
  const gradeColumns = usesPercent
    ? "grid-cols-[minmax(0,1fr)_minmax(0,1fr)_minmax(0,1fr)_3rem_2.75rem]"
    : "grid-cols-[minmax(0,1fr)_minmax(0,1fr)_3rem_2.75rem]";

  function togglePlusMinus(plusMinus: boolean) {
    const numeric = draft.grades.map((g) => ({
      ...g, points: Number.isNaN(toNumber(g.points)) ? 0 : toNumber(g.points), minPercent: g.minPercent.trim() ? toNumber(g.minPercent) : null,
    }));
    const next = plusMinus ? withPlusMinus(numeric, createId) : withoutPlusMinus(numeric);
    change({ plusMinus, grades: next.map((g) => ({ ...g, points: toText(g.points), minPercent: toText(g.minPercent) })) });
  }

  function fillExample() {
    const order = [...draft.grades].sort((a, b) => toNumber(b.points) - toNumber(a.points));
    const bounds = exampleBoundaries(order.length);
    change({ grades: order.map((g, i) => ({ ...g, minPercent: String(bounds[i]) })) });
  }

  function save(event: React.FormEvent) {
    event.preventDefault();
    const next = toScale(draft);
    const found = scaleIssues(next);
    setIssues(found);
    if (found.length) return;
    actions.setScale(next);
    onClose();
  }

  return (
    <form onSubmit={save} noValidate className="flex min-h-0 flex-1 flex-col gap-4">
      <DialogHeader>
        <DialogTitle>Customize grading scale</DialogTitle>
        <DialogDescription>Match these values to your university&apos;s grading table.</DialogDescription>
      </DialogHeader>

      <div className="-mx-4 min-h-0 flex-1 space-y-6 overflow-y-auto overscroll-contain px-4 py-1">
        <div className="grid gap-4 sm:grid-cols-[minmax(0,1fr)_9rem]">
          <Labelled label="Name">
            <Input value={draft.name} onChange={(e) => change({ name: e.target.value })} maxLength={60} autoComplete="off" />
          </Labelled>
          <Labelled label="Maximum point">
            <Input value={draft.maxPoints} onChange={(e) => change({ maxPoints: e.target.value })} inputMode="decimal" maxLength={6} autoComplete="off" />
          </Labelled>
          <Labelled label="How you enter results">
            <NativeSelect className="w-full" value={draft.entryMode} onChange={(e) => change({ entryMode: e.target.value as EntryMode })}>
              <NativeSelectOption value="grade">Choose a grade, like A or B+</NativeSelectOption>
              <NativeSelectOption value="percentage">Type a percentage, converted to a grade</NativeSelectOption>
              <NativeSelectOption value="mark">Type a mark that is averaged directly</NativeSelectOption>
            </NativeSelect>
          </Labelled>
          {!usesGrades && (
            <Labelled label="Pass mark">
              <Input value={draft.passMark} onChange={(e) => change({ passMark: e.target.value })} inputMode="decimal" maxLength={6} autoComplete="off" />
            </Labelled>
          )}
        </div>

        {usesGrades && (
          <fieldset>
            <legend className="font-medium">Grades</legend>
            {usesPercent && (
              <p className="mt-1 text-muted-foreground">
                “From %” is the lowest percentage that earns the grade. It differs between universities, so copy it from
                yours.{" "}
                <button type="button" onClick={fillExample} className="text-primary underline underline-offset-4">
                  Fill in example values
                </button>{" "}
                to edit.
              </p>
            )}
            <div aria-hidden className={`mt-3 grid gap-2 text-xs text-muted-foreground ${gradeColumns}`}>
              <span>Grade</span>
              <span>Grade point</span>
              {usesPercent && <span>From %</span>}
              <span className="text-center">Pass</span>
            </div>
            <ul className="mt-1 space-y-2">
              {draft.grades.map((grade, i) => {
                const name = grade.symbol || `Grade ${i + 1}`;
                return (
                  <li key={grade.id} className={`grid items-center gap-2 ${gradeColumns}`}>
                    <Input value={grade.symbol} onChange={(e) => changeGrade(grade.id, { symbol: e.target.value })} aria-label={`Grade ${i + 1} symbol`} maxLength={8} autoComplete="off" />
                    <Input value={grade.points} onChange={(e) => changeGrade(grade.id, { points: e.target.value })} aria-label={`${name}: grade point`} inputMode="decimal" maxLength={6} autoComplete="off" />
                    {usesPercent && (
                      <Input value={grade.minPercent} onChange={(e) => changeGrade(grade.id, { minPercent: e.target.value })} aria-label={`${name}: lowest percentage`} inputMode="decimal" maxLength={6} autoComplete="off" />
                    )}
                    <label className="grid size-11 place-items-center justify-self-center">
                      <span className="sr-only">{name} is a pass</span>
                      <input type="checkbox" checked={grade.passing} onChange={(e) => changeGrade(grade.id, { passing: e.target.checked })} className="size-5 accent-primary" />
                    </label>
                    <Button variant="ghost" size="icon" type="button" className="text-muted-foreground" aria-label={`Remove ${name}`} onClick={() => change({ grades: draft.grades.filter((g) => g.id !== grade.id) })}>
                      <X />
                    </Button>
                  </li>
                );
              })}
            </ul>
            <Button variant="outline" size="sm" type="button" className="mt-3" onClick={() => change({ grades: [...draft.grades, { id: createId(), symbol: "", points: "", minPercent: "", passing: true }] })}>
              <Plus /> Add grade
            </Button>
          </fieldset>
        )}

        <div className="space-y-4">
          {usesGrades && (
            <Toggle id="plus-minus" label="Plus and minus grades" hint="Adds grades like B+ and A- between the others. Switching off removes them." checked={draft.plusMinus} onChange={togglePlusMinus} />
          )}
          <Toggle id="zero-points" label="Zero-point results count" hint="On: a failed course's units lower the average. Off: courses worth 0 points are left out." checked={draft.countZeroPoints} onChange={(countZeroPoints) => change({ countZeroPoints })} />
        </div>

        <fieldset>
          <legend className="font-medium">Result classes (optional)</legend>
          <p className="mt-1 text-muted-foreground">Names for ranges of averages, such as First Class or Merit.</p>
          <ul className="mt-3 space-y-2">
            {draft.classes.map((entry, i) => (
              <li key={entry.id} className="grid grid-cols-[minmax(0,1fr)_6rem_2.75rem] items-center gap-2">
                <Input value={entry.name} onChange={(e) => changeClass(entry.id, { name: e.target.value })} aria-label={`Class ${i + 1} name`} placeholder="Name" maxLength={40} autoComplete="off" />
                <Input value={entry.min} onChange={(e) => changeClass(entry.id, { min: e.target.value })} aria-label={`${entry.name || `Class ${i + 1}`}: lowest average`} placeholder="From" inputMode="decimal" maxLength={6} autoComplete="off" />
                <Button variant="ghost" size="icon" type="button" className="text-muted-foreground" aria-label={`Remove ${entry.name || `class ${i + 1}`}`} onClick={() => change({ classes: draft.classes.filter((c) => c.id !== entry.id) })}>
                  <X />
                </Button>
              </li>
            ))}
          </ul>
          <Button variant="outline" size="sm" type="button" className="mt-3" onClick={() => change({ classes: [...draft.classes, { id: createId(), name: "", min: "" }] })}>
            <Plus /> Add class
          </Button>
        </fieldset>
      </div>

      <div role="alert" className="text-destructive">
        {issues.length > 0 && (
          <ul className="space-y-1">
            {issues.slice(0, 4).map((issue) => <li key={issue}>{issue}</li>)}
          </ul>
        )}
      </div>
      <DialogFooter>
        <Button variant="outline" type="button" onClick={onClose}>Cancel</Button>
        <Button type="submit">Save scale</Button>
      </DialogFooter>
    </form>
  );
}

function Labelled({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="grid content-start gap-1.5">
      <span className="font-medium">{label}</span>
      {children}
    </label>
  );
}

function Toggle({ id, label, hint, checked, onChange }: {
  id: string; label: string; hint: string; checked: boolean; onChange: (checked: boolean) => void;
}) {
  return (
    <div className="flex items-start justify-between gap-4">
      <div>
        <label htmlFor={id} className="font-medium">{label}</label>
        <p id={`${id}-hint`} className="text-muted-foreground">{hint}</p>
      </div>
      <Switch id={id} checked={checked} onCheckedChange={onChange} aria-describedby={`${id}-hint`} className="mt-0.5" />
    </div>
  );
}
