"use client";

import { useState } from "react";
import type { CalculationPolicy, RepeatPolicy, RoundingMode } from "@/types/academic";
import { Button } from "@/components/ui/button";
import {
  Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger,
} from "@/components/ui/dialog";
import { NativeSelect, NativeSelectOption } from "@/components/ui/native-select";
import { Switch } from "@/components/ui/switch";
import { actions } from "@/lib/storage/store";

interface RulesDialogProps {
  policy: CalculationPolicy;
  trigger: React.ReactElement;
  /** Label for the trigger, e.g. "Recalculate". */
  children: React.ReactNode;
  confirmLabel: string;
}

/** Rules that differ between universities: repeats, transfers and rounding. */
export function RulesDialog({ policy, trigger, children, confirmLabel }: RulesDialogProps) {
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState(policy);
  const change = (next: Partial<CalculationPolicy>) => setDraft({ ...draft, ...next });

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        if (next) setDraft(policy);
        setOpen(next);
      }}
    >
      <DialogTrigger render={trigger}>{children}</DialogTrigger>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Calculation rules</DialogTitle>
          <DialogDescription>Universities differ on these. Check your student handbook if you aren&apos;t sure.</DialogDescription>
        </DialogHeader>
        <div className="space-y-5 py-2">
          <label className="grid content-start gap-1.5">
            <span className="font-medium">Repeated courses</span>
            <NativeSelect className="w-full" value={draft.repeats} onChange={(e) => change({ repeats: e.target.value as RepeatPolicy })}>
              <NativeSelectOption value="all">Count every attempt</NativeSelectOption>
              <NativeSelectOption value="latest">Count only the latest attempt</NativeSelectOption>
              <NativeSelectOption value="highest">Count only the best attempt</NativeSelectOption>
            </NativeSelect>
            <span className="block text-muted-foreground">Attempts are matched by course code.</span>
          </label>
          <div className="flex items-center justify-between gap-4">
            <label htmlFor="count-transfers" className="font-medium">Count transfer credits</label>
            <Switch id="count-transfers" checked={draft.countTransfers} onCheckedChange={(countTransfers) => change({ countTransfers })} />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <label className="grid content-start gap-1.5">
              <span className="font-medium">Decimal places</span>
              <NativeSelect className="w-full" value={String(draft.decimals)} onChange={(e) => change({ decimals: Number(e.target.value) })}>
                {[1, 2, 3].map((n) => <NativeSelectOption key={n} value={String(n)}>{n}</NativeSelectOption>)}
              </NativeSelect>
            </label>
            <label className="grid content-start gap-1.5">
              <span className="font-medium">Extra digits</span>
              <NativeSelect className="w-full" value={draft.rounding} onChange={(e) => change({ rounding: e.target.value as RoundingMode })}>
                <NativeSelectOption value="half-up">Round</NativeSelectOption>
                <NativeSelectOption value="truncate">Cut off</NativeSelectOption>
              </NativeSelect>
            </label>
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => setOpen(false)}>Cancel</Button>
          <Button
            onClick={() => {
              actions.setPolicy(draft);
              setOpen(false);
            }}
          >
            {confirmLabel}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
