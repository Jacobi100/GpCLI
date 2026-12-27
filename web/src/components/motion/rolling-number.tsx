import { cn } from "@/lib/utils";

const DIGITS = ["0", "1", "2", "3", "4", "5", "6", "7", "8", "9"];

/**
 * A number whose digits roll to their new value. The movement is a CSS
 * transition, so it can change direction midway. Screen readers get plain text.
 */
export function RollingNumber({ text, className }: { text: string; className?: string }) {
  const point = text.includes(".") ? text.indexOf(".") : text.length;
  return (
    <span className={cn("inline-block whitespace-nowrap", className)}>
      <span className="sr-only">{text}</span>
      <span aria-hidden className="select-none">
        {[...text].map((char, i) => {
          // Keyed by place value, so the units digit stays the units digit at 9.8 → 10.2.
          const place = point - i;
          if (!/\d/.test(char)) return <span key={`c${place}`}>{char}</span>;
          return (
            <span key={place} className="roll-digit" style={{ "--digit": char } as React.CSSProperties}>
              <span className="invisible">{char}</span>
              <span className="roll-window">
                <span className="roll-column">
                  {DIGITS.map((digit) => <span key={digit}>{digit}</span>)}
                </span>
              </span>
            </span>
          );
        })}
      </span>
    </span>
  );
}
