"use client";

import { useMemo, useSyncExternalStore } from "react";
import { calculateRecord } from "@/lib/calculations/engine";
import { activePrior, activeSemesters } from "@/lib/storage/state";
import { SERVER_SNAPSHOT, getSnapshot, subscribe } from "@/lib/storage/store";

export function useSnapshot() {
  return useSyncExternalStore(subscribe, getSnapshot, () => SERVER_SNAPSHOT);
}

/** The current entries and everything calculated from them. */
export function useAcademic() {
  const { state } = useSnapshot();
  const result = useMemo(
    () => calculateRecord(activeSemesters(state), state.scale, state.policy, activePrior(state)),
    [state],
  );
  return { state, result, label: state.mode === "cgpa" ? "CGPA" : "GPA" };
}
