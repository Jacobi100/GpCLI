"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ThemeToggle } from "./theme-toggle";
import { cn } from "@/lib/utils";

const LINKS = [
  { href: "/calculator", label: "Calculator" },
  { href: "/results", label: "Results" },
  { href: "/simulator", label: "What if" },
];

export function SiteHeader() {
  const pathname = usePathname();
  return (
    <header className="sticky top-0 z-30 border-b bg-background print:hidden">
      <div className="mx-auto flex h-14 max-w-6xl items-center gap-1 px-4 sm:gap-6 sm:px-6">
        <Link href="/" className="mr-auto flex min-h-11 items-center font-semibold sm:mr-0">
          <span className="sr-only sm:not-sr-only">Gradepoint</span>
          <span aria-hidden className="text-lg sm:hidden">Gp</span>
          <span aria-hidden className="ml-0.5 size-1.5 translate-y-1 rounded-full bg-primary" />
        </Link>
        <nav aria-label="Main" className="flex sm:mr-auto">
          {LINKS.map(({ href, label }) => {
            const active = pathname === href;
            return (
              <Link
                key={href}
                href={href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "relative flex h-14 items-center px-2.5 text-sm whitespace-nowrap max-[22rem]:px-2 text-muted-foreground hover:text-foreground sm:px-3",
                  active && "font-medium text-foreground after:absolute after:inset-x-2.5 after:-bottom-px after:h-0.5 after:bg-primary sm:after:inset-x-3",
                )}
              >
                {label}
              </Link>
            );
          })}
        </nav>
        <ThemeToggle />
      </div>
    </header>
  );
}
