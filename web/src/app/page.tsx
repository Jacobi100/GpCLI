import Link from "next/link";
import { GradePlayground } from "@/components/landing/grade-playground";
import { Reveal } from "@/components/motion/reveal";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const FEATURES = [
  {
    title: "Works with your scale",
    text: "Start from a 4.0, 5.0, 10-point, 20-point, percentage or letter scale, then change any value to match your university.",
  },
  {
    title: "Counts every unit properly",
    text: "Your CGPA is worked out from units and grade points, not by averaging semester GPAs. You choose how repeated courses count.",
  },
  {
    title: "Shows what comes next",
    text: "Try out future grades, or find the GPA you need next semester to reach the CGPA you want.",
  },
];

export default function Home() {
  return (
    <div className="mx-auto max-w-6xl px-4 sm:px-6">
      <div className="grid items-center gap-10 py-10 sm:py-16 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)] lg:gap-16 lg:py-24">
        <div>
          <h1 className="rise text-4xl leading-[1.05] font-semibold tracking-tight sm:text-6xl">
            Your academic performance, calculated simply
          </h1>
          <p className="rise mt-5 max-w-[46ch] text-lg text-muted-foreground [--rise:1]">
            Work out your GPA or CGPA on any university&apos;s grading scale. Enter your courses, units and grades, and see
            the result with its working.
          </p>
          <div className="rise mt-8 flex flex-col gap-3 [--rise:2] sm:flex-row">
            <Link href="/calculator?mode=gpa" className={cn(buttonVariants({ size: "lg" }))}>Calculate my GPA</Link>
            <Link href="/calculator?mode=cgpa" className={cn(buttonVariants({ size: "lg", variant: "outline" }))}>Calculate my CGPA</Link>
          </div>
          <p className="rise mt-5 text-sm text-muted-foreground [--rise:3]">
            No account required. Your calculations stay in your browser.
          </p>
        </div>
        <div className="rise [--bar-stagger:80ms] [--rise:2]"><GradePlayground /></div>
      </div>

      <section aria-label="Features" className="grid gap-8 border-t py-10 sm:grid-cols-3 sm:py-14">
        {FEATURES.map(({ title, text }, i) => (
          <Reveal key={title} delay={i * 0.1}>
            <h2 className="font-semibold">{title}</h2>
            <p className="mt-1.5 text-muted-foreground">{text}</p>
          </Reveal>
        ))}
      </section>
    </div>
  );
}
