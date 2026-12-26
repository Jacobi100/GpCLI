"use client";

import { X } from "lucide-react";
import { AnimatePresence, MotionConfig, motion } from "framer-motion";
import { useSnapshot } from "@/hooks/use-academic";
import { actions } from "@/lib/storage/store";

/** Stays until dismissed or until the next edit, so nobody races a timer. */
export function UndoToast() {
  const { undo } = useSnapshot();
  return (
    <MotionConfig reducedMotion="user">
      <p role="status" className="sr-only">
        {undo ? `${undo.message}. Undo is available.` : ""}
      </p>
      <AnimatePresence>
        {undo && (
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.16, ease: "easeOut" }}
            className="fixed inset-x-4 bottom-[calc(6rem+env(safe-area-inset-bottom))] z-40 mx-auto flex w-fit max-w-[calc(100%-2rem)] items-center rounded-lg bg-foreground py-1 pr-1 pl-4 text-sm text-background lg:bottom-6 print:hidden"
          >
            <span className="py-2">{undo.message}</span>
            <button
              type="button"
              onClick={actions.undo}
              className="ml-2 min-h-11 rounded-md px-3 font-medium underline underline-offset-4 focus-visible:outline-background focus-visible:-outline-offset-4"
            >
              Undo
            </button>
            <button
              type="button"
              onClick={actions.dismissUndo}
              aria-label="Dismiss"
              className="grid size-11 shrink-0 place-items-center rounded-md focus-visible:outline-background focus-visible:-outline-offset-4"
            >
              <X className="size-4" />
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </MotionConfig>
  );
}
