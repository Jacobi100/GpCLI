/**
 * "Gp" as one joined shape: the bar of the G turns down to become the stem of the p.
 * The same paths are used in src/app/icon.svg and public/brand.
 */
const G = "M12.82 9.02A5.5 5.5 0 1 0 16 14H11.5";
const P = "M16 14V24M16 14A5.5 5.5 0 1 1 27 14A5.5 5.5 0 1 1 16 14";

export function LogoMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" aria-hidden className={className}>
      <rect width="32" height="32" rx="8" className="fill-primary" />
      <g fill="none" strokeWidth="2.75" strokeLinecap="round" strokeLinejoin="round" className="stroke-primary-foreground">
        <path d={G} pathLength={1} className="logo-stroke" />
        <path d={P} pathLength={1} className="logo-stroke [--logo-delay:220ms]" />
      </g>
    </svg>
  );
}

export function Logo() {
  return (
    <span className="flex items-center gap-2">
      <LogoMark className="size-8 shrink-0" />
      <span className="text-[1.0625rem] font-semibold tracking-tight max-sm:sr-only">Gradepoint</span>
    </span>
  );
}
