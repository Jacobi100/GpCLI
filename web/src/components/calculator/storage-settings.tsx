"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger,
} from "@/components/ui/dialog";
import { Switch } from "@/components/ui/switch";
import { actions } from "@/lib/storage/store";

export function StorageSettings({ remember }: { remember: boolean }) {
  const [open, setOpen] = useState(false);
  return (
    <section aria-label="Saved work" className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3 border-t pt-5 text-sm">
      <div className="flex items-start gap-3">
        <Switch id="remember" checked={remember} onCheckedChange={actions.setRemember} className="mt-0.5" aria-describedby="remember-hint" />
        <div className="max-w-prose">
          <label htmlFor="remember" className="font-medium">Save my work in this browser</label>
          <p id="remember-hint" className="text-muted-foreground">
            {remember
              ? "It stays on this device only. It won't appear in another browser or phone, and clearing browser data deletes it."
              : "Nothing is saved. Your entries disappear when you close or refresh this page."}
          </p>
        </div>
      </div>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogTrigger render={<Button variant="ghost" size="sm" className="-ml-3 text-destructive" />}>Clear saved data</DialogTrigger>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Clear saved data?</DialogTitle>
            <DialogDescription>
              This deletes your courses, semesters and custom grading scale from this browser. It can&apos;t be undone.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setOpen(false)}>Keep my data</Button>
            <Button
              variant="destructive"
              onClick={() => {
                actions.clearSaved();
                setOpen(false);
              }}
            >
              Clear data
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </section>
  );
}
