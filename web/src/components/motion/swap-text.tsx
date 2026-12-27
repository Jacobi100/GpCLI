"use client";

import { AnimatePresence, motion } from "framer-motion";

/** Cross-fades a short label when it changes, such as the class of degree. */
export function SwapText({ text, className }: { text: string; className?: string }) {
  return (
    <span className={`relative inline-block ${className ?? ""}`}>
      <AnimatePresence mode="popLayout" initial={false}>
        <motion.span
          key={text}
          className="inline-block"
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -6, transition: { duration: 0.12 } }}
        >
          {text}
        </motion.span>
      </AnimatePresence>
    </span>
  );
}
