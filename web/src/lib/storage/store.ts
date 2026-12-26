import type { CalculationMode, CalculationPolicy, Course, GradingScale, PriorRecord } from "@/types/academic";
import { isPreset } from "@/lib/grading/presets";
import { moveToScale } from "@/lib/grading/scale";
import { createId } from "@/lib/id";
import { INITIAL_STATE, blankCourse, blankSemester, readState, type AppState } from "./state";

const DATA_KEY = "gradepoint:data";
const REMEMBER_KEY = "gradepoint:remember";

export interface Snapshot {
  state: AppState;
  /** Whether work is saved in this browser between visits. */
  remember: boolean;
  /** Set after something is removed, until the next change. */
  undo: { message: string; state: AppState } | null;
}

export const SERVER_SNAPSHOT: Snapshot = { state: INITIAL_STATE, remember: true, undo: null };

let snapshot: Snapshot | null = null;
const listeners = new Set<() => void>();

function read(key: string): string | null {
  try {
    return localStorage.getItem(key);
  } catch {
    return null; // Storage can be blocked. The calculator still works without it.
  }
}

function write(key: string, value: string | null) {
  try {
    if (value === null) localStorage.removeItem(key);
    else localStorage.setItem(key, value);
  } catch {
    // Nothing to do: the work stays in memory for this visit.
  }
}

function load(): Snapshot {
  const remember = read(REMEMBER_KEY) !== "no";
  let state: AppState | null = null;
  try {
    state = remember ? readState(JSON.parse(read(DATA_KEY) ?? "null")) : null;
  } catch {
    state = null;
  }
  return { state: state ?? INITIAL_STATE, remember, undo: null };
}

export function getSnapshot(): Snapshot {
  snapshot ??= load();
  return snapshot;
}

function publish(next: Snapshot) {
  snapshot = next;
  listeners.forEach((listener) => listener());
}

function onOtherTab(event: StorageEvent) {
  if (event.key === DATA_KEY || event.key === REMEMBER_KEY || event.key === null) publish(load());
}

export function subscribe(listener: () => void) {
  if (!listeners.size) window.addEventListener("storage", onOtherTab);
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
    if (!listeners.size) window.removeEventListener("storage", onOtherTab);
  };
}

function commit(state: AppState, undoMessage?: string) {
  const { state: before, remember } = getSnapshot();
  if (remember) write(DATA_KEY, JSON.stringify(state));
  publish({ state, remember, undo: undoMessage ? { message: undoMessage, state: before } : null });
}

const current = () => getSnapshot().state;

function editCourses(semesterId: string, edit: (courses: Course[]) => Course[], undoMessage?: string) {
  const state = current();
  const semesters = state.semesters.map((semester) =>
    semester.id === semesterId ? { ...semester, courses: edit(semester.courses) } : semester,
  );
  commit({ ...state, semesters }, undoMessage);
}

const hasGrade = (course: Course) => Boolean(course.gradeId || course.mark.trim());

// Actions
export const actions = {
  setMode(mode: CalculationMode) {
    if (current().mode !== mode) commit({ ...current(), mode });
  },

  setScale(scale: GradingScale) {
    const state = current();
    const semesters = moveToScale(state.semesters, state.scale, scale);
    const graded = (list: typeof semesters) => list.flatMap((s) => s.courses).filter(hasGrade).length;
    const cleared = graded(state.semesters) - graded(semesters);
    commit(
      { ...state, scale, semesters, customScale: isPreset(scale) ? state.customScale : scale },
      cleared ? `Scale changed. ${cleared === 1 ? "1 grade needs" : `${cleared} grades need`} re-entering` : undefined,
    );
  },

  setPolicy(policy: CalculationPolicy) {
    commit({ ...current(), policy });
  },

  setPrior(change: Partial<PriorRecord>) {
    const state = current();
    commit({ ...state, prior: { ...state.prior, ...change } });
  },

  addSemester(): string {
    const state = current();
    const semester = blankSemester(`Semester ${state.semesters.length + 1}`);
    commit({ ...state, semesters: [...state.semesters, semester] });
    return semester.id;
  },

  renameSemester(id: string, name: string) {
    const state = current();
    commit({ ...state, semesters: state.semesters.map((s) => (s.id === id ? { ...s, name } : s)) });
  },

  removeSemester(id: string) {
    const state = current();
    const name = state.semesters.find((s) => s.id === id)?.name || "Semester";
    commit({ ...state, semesters: state.semesters.filter((s) => s.id !== id) }, `${name} removed`);
  },

  addCourse(semesterId: string): string {
    const course = blankCourse();
    editCourses(semesterId, (courses) => [...courses, course]);
    return course.id;
  },

  /** Fills blank rows' place: pasted courses go after existing ones, blanks are dropped. */
  addCourses(semesterId: string, added: Course[]) {
    editCourses(semesterId, (courses) => [
      ...courses.filter((c) => c.code || c.title || c.units || hasGrade(c)),
      ...added,
    ]);
  },

  updateCourse(semesterId: string, courseId: string, change: Partial<Course>) {
    editCourses(semesterId, (courses) => courses.map((c) => (c.id === courseId ? { ...c, ...change } : c)));
  },

  duplicateCourse(semesterId: string, courseId: string) {
    editCourses(semesterId, (courses) =>
      courses.flatMap((c) => (c.id === courseId ? [c, { ...c, id: createId() }] : [c])),
    );
  },

  removeCourse(semesterId: string, courseId: string) {
    editCourses(semesterId, (courses) => courses.filter((c) => c.id !== courseId), "Course removed");
  },

  /** Clears courses but keeps the scale and rules, which rarely change. */
  startNew() {
    const state = current();
    commit(
      { ...state, semesters: [blankSemester("Semester 1")], prior: { average: "", units: "" } },
      "Started a new calculation",
    );
  },

  undo() {
    const { undo } = getSnapshot();
    if (undo) commit(undo.state);
  },

  dismissUndo() {
    publish({ ...getSnapshot(), undo: null });
  },

  setRemember(remember: boolean) {
    write(REMEMBER_KEY, remember ? null : "no");
    write(DATA_KEY, remember ? JSON.stringify(current()) : null);
    publish({ ...getSnapshot(), remember });
  },

  /** Removes everything, including the saved copy and any undo. */
  clearSaved() {
    write(DATA_KEY, null);
    publish({ ...getSnapshot(), state: { ...INITIAL_STATE, mode: current().mode }, undo: null });
  },
};
