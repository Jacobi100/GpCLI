"use client";

import { useState } from "react";
import { Copy, Download, Printer } from "lucide-react";
import { Button } from "@/components/ui/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import type { AcademicResult } from "@/lib/calculations/engine";
import type { AppState } from "@/lib/storage/state";
import { toCsv, toText } from "@/lib/export";

export function ExportMenu({ state, result, label }: { state: AppState; result: AcademicResult; label: string }) {
  const [status, setStatus] = useState("");

  function print() {
    // Closed sections don't print, so open them all first.
    document.querySelectorAll<HTMLDetailsElement>("main details").forEach((details) => { details.open = true; });
    requestAnimationFrame(() => window.print());
  }

  function downloadCsv() {
    const url = URL.createObjectURL(new Blob(["\uFEFF", toCsv(state, result, label)], { type: "text/csv;charset=utf-8" }));
    const link = document.createElement("a");
    link.href = url;
    link.download = `${label.toLowerCase()}-results.csv`;
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    setStatus("CSV file downloaded.");
  }

  async function copy() {
    try {
      await navigator.clipboard.writeText(toText(state, result, label));
      setStatus("Summary copied.");
    } catch {
      setStatus("Your browser blocked copying. Download the CSV instead.");
    }
  }

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger render={<Button variant="outline" />}><Download /> Export results</DropdownMenuTrigger>
        <DropdownMenuContent>
          <DropdownMenuItem onClick={print}><Printer /> Print or save as PDF</DropdownMenuItem>
          <DropdownMenuItem onClick={downloadCsv}><Download /> Download CSV</DropdownMenuItem>
          <DropdownMenuItem onClick={copy}><Copy /> Copy summary</DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
      <span role="status" className="text-sm text-muted-foreground">{status}</span>
    </>
  );
}
