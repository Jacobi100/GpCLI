import Link from "next/link";
import { Route, Sigma, SlidersHorizontal } from "lucide-react";
import { GradePlayground } from "@/components/landing/grade-playground";
import { Reveal } from "@/components/motion/reveal";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const FEATURES = [
  {
    icon: SlidersHorizontal,
    title: "Works with your scale",
    text: "Start from a 4.0, 5.0, 10-point, 20-point, percentage or letter scale, then change any value to match your university.",
  },
  {
    icon: Sigma,
    title: "Counts every unit properly",
    text: "Your CGPA is worked out from units and grade points, not by averaging semester GPAs. You choose how repeated courses count.",
  },
  {
    icon: Route,
    title: "Shows what comes next",
    text: "Try out future grades, or find the GPA you need next semester to reach the CGPA you want.",
  },
];

export default function Home() {
  return (
    <div className="mx-auto max-w-6xl px-4 sm:px-6">
      <div className="grid items-center gap-12 pt-10 pb-14 sm:pt-16 sm:pb-20 lg:grid-cols-2 lg:gap-14 lg:py-20 xl:gap-20">
        <div>
          <h1 className="rise text-[2.5rem] leading-[1.05] font-semibold tracking-tight text-balance sm:text-6xl lg:text-[3.5rem] xl:text-6xl">
            Your academic performance, calculated simply
          </h1>
          <p className="rise mt-6 max-w-[44ch] text-lg text-balance text-muted-foreground [--rise:1]">
            Work out your GPA or CGPA on any university&apos;s grading scale. Enter your courses, units and grades, and see
            the result with its working.
          </p>
          <div className="rise mt-9 flex flex-col gap-3 [--rise:2] sm:flex-row">
            <Link href="/calculator?mode=gpa" className={cn(buttonVariants({ size: "lg" }))}>Calculate my GPA</Link>
            <Link href="/calculator?mode=cgpa" className={cn(buttonVariants({ size: "lg", variant: "outline" }))}>Calculate my CGPA</Link>
          </div>
          <p className="rise mt-4 text-sm text-muted-foreground [--rise:3]">
            No account required. Your calculations stay in your browser.
          </p>
        </div>
        <div className="rise [--bar-stagger:80ms] [--rise:2]"><GradePlayground /></div>
      </div>

      <section aria-label="Features" className="grid gap-9 border-t py-12 md:grid-cols-3 md:gap-10 md:py-16 lg:gap-14">
        {FEATURES.map(({ icon: Icon, title, text }, i) => (
          <Reveal key={title} delay={i * 0.1}>
            <div className="flex gap-4 md:flex-col">
              <Icon aria-hidden strokeWidth={1.75} className="mt-0.5 size-6 shrink-0 text-primary" />
              <div>
                <h2 className="text-lg font-semibold tracking-tight">{title}</h2>
                <p className="mt-2 max-w-[52ch] text-pretty text-muted-foreground">{text}</p>
              </div>
            </div>
          </Reveal>
        ))}
      </section>
    </div>
  );
}
