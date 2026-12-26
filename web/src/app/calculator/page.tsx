import type { Metadata } from "next";
import { Suspense } from "react";
import { CalculatorView } from "@/components/calculator/calculator-view";
import { ModeFromLink } from "@/components/calculator/mode-from-link";

export const metadata: Metadata = { title: "Calculator" };

export default function CalculatorPage() {
  return (
    <>
      <Suspense><ModeFromLink /></Suspense>
      <CalculatorView />
    </>
  );
}
