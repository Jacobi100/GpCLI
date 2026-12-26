"use client";

import { useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { actions } from "@/lib/storage/store";

/** Applies ?mode= from the landing page once, then drops it from the address. */
export function ModeFromLink() {
  const mode = useSearchParams().get("mode");
  const router = useRouter();
  useEffect(() => {
    if (mode !== "gpa" && mode !== "cgpa") return;
    actions.setMode(mode);
    router.replace("/calculator", { scroll: false });
  }, [mode, router]);
  return null;
}
