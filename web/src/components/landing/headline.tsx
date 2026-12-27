"use client";

import { useEffect, useRef } from "react";

const LINES = ["Your academic", "performance,", "calculated simply"];

/**
 * The letters swing up out of a mask, line by line, then stretch towards the
 * pointer. The entrance is CSS, so it needs no JavaScript. The lines never
 * wrap: the type scales with the viewport instead.
 */
export function Headline() {
  const ref = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    const heading = ref.current!;
    const canHover = matchMedia("(hover: hover) and (pointer: fine)").matches;
    if (!canHover || matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const letters = [...heading.querySelectorAll<HTMLElement>(".headline-letter")];
    let frame = 0;
    let resting = true;

    function rest() {
      cancelAnimationFrame(frame);
      if (resting) return;
      resting = true;
      heading.classList.remove("is-near");
      for (const letter of letters) letter.style.scale = letter.style.color = "";
    }

    function follow(x: number, y: number) {
      const box = heading.getBoundingClientRect();
      const reach = Math.max(140, box.height / 2);
      if (y < box.top - reach || y > box.bottom + reach) return rest();
      resting = false;
      heading.classList.add("is-near");
      // Measure every letter before changing any, so the page is laid out once.
      const pull = letters.map((letter) => {
        const { left, top, width, height } = letter.getBoundingClientRect();
        return Math.max(0, 1 - Math.hypot(left + width / 2 - x, top + height / 2 - y) / reach);
      });
      letters.forEach((letter, i) => {
        letter.style.scale = `1 ${1 + pull[i] ** 2 * 0.34}`;
        letter.style.color = pull[i] > 0.55 ? "var(--primary)" : "";
      });
    }

    function onMove({ clientX, clientY }: PointerEvent) {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => follow(clientX, clientY));
    }

    // Once the entrance is over, the masks open so stretched letters aren't cut off.
    const open = setTimeout(() => heading.classList.add("is-live"), 2600);
    const root = document.documentElement;
    window.addEventListener("pointermove", onMove, { passive: true });
    root.addEventListener("pointerleave", rest);
    return () => {
      clearTimeout(open);
      cancelAnimationFrame(frame);
      window.removeEventListener("pointermove", onMove);
      root.removeEventListener("pointerleave", rest);
    };
  }, []);

  return (
    <h1
      ref={ref}
      aria-label={LINES.join(" ")}
      className="text-[min(11vw,3.75rem)] leading-[1.05] font-semibold tracking-tight whitespace-nowrap lg:text-[min(5.47vw,3.75rem)]"
    >
      {LINES.map((line, row) => (
        <span key={line} className="headline-line" style={{ "--line": row } as React.CSSProperties}>
          {[...line].map((char, i) =>
            char === " " ? " " : (
              <span key={i} className="headline-letter" style={{ "--letter": i } as React.CSSProperties}>{char}</span>
            ),
          )}
        </span>
      ))}
    </h1>
  );
}
