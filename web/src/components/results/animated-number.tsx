"use client";

import { useEffect, useRef } from "react";
import { animate, useReducedMotion } from "framer-motion";
import { formatAverage } from "@/lib/format";

/** Counts to the value. Screen readers always get the final figure. */
export function AnimatedNumber({ value, decimals, from = 0 }: { value: number; decimals: number; from?: number }) {
  const ref = useRef<HTMLSpanElement>(null);
  const last = useRef(from);
  const reduced = useReducedMotion();
  const text = formatAverage(value, decimals);

  useEffect(() => {
    const element = ref.current;
    if (!element) return;
    const start = last.current;
    last.current = value;
    if (reduced || start === value) {
      element.textContent = text;
      return;
    }
    const controls = animate(start, value, {
      duration: 0.6,
      ease: "easeOut",
      onUpdate: (current) => { element.textContent = formatAverage(current, decimals); },
      onComplete: () => { element.textContent = text; },
    });
    return () => controls.stop();
  }, [value, decimals, text, reduced]);

  return (
    <>
      <span className="sr-only">{text}</span>
      <span aria-hidden ref={ref}>{text}</span>
    </>
  );
}
