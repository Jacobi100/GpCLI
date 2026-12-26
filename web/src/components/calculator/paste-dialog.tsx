"use client";

import { useState } from "react";
import type { GradingScale } from "@/types/academic";
import { Button } from "@/components/ui/button";
import {
  Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger,
} from "@/components/ui/dialog";
import { plural } from "@/lib/format";
import { actions } from "@/lib/storage/store";
import { parsePasted } from "@/lib/validation/paste";

interface PasteDialogProps {
  semesterId: string;
  scale: GradingScale;
  trigger: React.ReactNode;
}

export function PasteDialog({ semesterId, scale, trigger }: PasteDialogProps) {
  const [open, setOpen] = useState(false);
  const [text, setText] = useState("");
  const lines = parsePasted(text, scale);
  const unfinished = lines.filter((line) => line.missing);
  const result = scale.entryMode === "grade" ? scale.grades[0]?.symbol : scale.entryMode === "percentage" ? "72" : "14";

  function add() {
    if (!lines.length) return;
    actions.addCourses(semesterId, lines.map((line) => line.course));
    setText("");
    setOpen(false);
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger render={<Button variant="ghost" size="sm" />}>{trigger}</DialogTrigger>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Paste a list of courses</DialogTitle>
          <DialogDescription>
            One course per line: code, title if you want it, units, then {scale.entryMode === "grade" ? "grade" : "mark"}.
            Columns copied from a spreadsheet work too.
          </DialogDescription>
        </DialogHeader>
        <label htmlFor={`paste-${semesterId}`} className="sr-only">Courses</label>
        <textarea
          id={`paste-${semesterId}`}
          value={text}
          onChange={(event) => setText(event.target.value)}
          rows={7}
          spellCheck={false}
          placeholder={`MTH101, Calculus, 3, ${result}\nPHY101, 2, ${result}`}
          className="w-full resize-y rounded-md border border-input bg-card px-3 py-2 text-base placeholder:text-muted-foreground"
        />
        <div role="status" className="min-h-10 text-muted-foreground">
          {lines.length > 0 && (
            <p>
              {plural(lines.length, "course")} found.
              {unfinished.length > 0 &&
                ` ${unfinished.slice(0, 3).map((l) => `${l.course.code} needs ${l.missing}`).join("; ")}${unfinished.length > 3 ? `; and ${unfinished.length - 3} more` : ""}. You can fill these in after adding.`}
            </p>
          )}
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => setOpen(false)}>Cancel</Button>
          <Button onClick={add} disabled={!lines.length}>
            {lines.length ? `Add ${plural(lines.length, "course")}` : "Add courses"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
