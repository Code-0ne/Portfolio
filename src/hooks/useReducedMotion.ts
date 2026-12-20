import { useSyncExternalStore } from "react";
const query = matchMedia("(prefers-reduced-motion: reduce)");
function subscribe(fn: () => void) {
  query.addEventListener("change", fn);
  return () => query.removeEventListener("change", fn);
}
export function useReducedMotion() {
  return useSyncExternalStore(subscribe, () => query.matches);
}
