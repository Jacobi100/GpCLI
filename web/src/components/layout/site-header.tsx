"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { usePathname } from "next/navigation";
import { Logo } from "@/components/brand/logo";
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
    <motion.header layoutRoot className="sticky top-0 z-30 border-b bg-background print:hidden">
      <div className="mx-auto flex h-14 max-w-6xl items-center gap-1 px-4 sm:gap-6 sm:px-6">
        <Link href="/" className="logo-link mr-auto flex min-h-11 items-center rounded-md sm:mr-0">
          <Logo />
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
                  "group relative flex h-14 items-center px-2.5 text-sm whitespace-nowrap max-[22rem]:px-2 text-muted-foreground transition-colors duration-150 hover:text-foreground sm:px-3",
                  active && "font-medium text-foreground",
                )}
              >
                {label}
                {!active && (
                  <span aria-hidden className="absolute inset-x-2.5 -bottom-px h-0.5 origin-left scale-x-0 bg-input transition-[scale] duration-150 ease-out group-hover:scale-x-100 sm:inset-x-3" />
                )}
                {active && <motion.span layoutId="nav-underline" className="absolute inset-x-2.5 -bottom-px h-0.5 bg-primary sm:inset-x-3" />}
              </Link>
            );
          })}
        </nav>
        <ThemeToggle />
      </div>
    </motion.header>
  );
}
