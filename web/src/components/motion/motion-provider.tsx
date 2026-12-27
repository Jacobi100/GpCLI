"use client";

import { MotionConfig } from "framer-motion";

/** One spring for the whole app, switched off for people who ask for less motion. */
export function MotionProvider({ children }: { children: React.ReactNode }) {
  return (
    <MotionConfig reducedMotion="user" transition={{ type: "spring", duration: 0.35, bounce: 0 }}>
      {children}
    </MotionConfig>
  );
}
