import { useSyncExternalStore } from "react";
import { projects } from "../data/projects";
const key = "portfolio:trail";
const valid = new Set(projects.map((p) => p.id));
function restore(): string[] {
  try {
    return JSON.parse(sessionStorage.getItem(key) || "[]").filter(
      (id: string) => valid.has(id),
    );
  } catch {
    return [];
  }
}
let trail = restore();
const listeners = new Set<() => void>();
function change(next: string[]) {
  trail = next;
  try {
    sessionStorage.setItem(key, JSON.stringify(next));
  } catch {
    /* Private browsing still gets an in-memory trail. */
  }
  listeners.forEach((fn) => fn());
}
export function visit(id: string) {
  if (valid.has(id) && !trail.includes(id)) change([...trail, id]);
}
export function clearTrail() {
  change([]);
}
export function useTrail() {
  return useSyncExternalStore(
    (fn) => {
      listeners.add(fn);
      return () => {
        listeners.delete(fn);
      };
    },
    () => trail,
  );
}
