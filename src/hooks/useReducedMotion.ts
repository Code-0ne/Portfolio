import { useSyncExternalStore } from "react";
function mediaQuery(rule: string) {
  const media = matchMedia(rule);
  function subscribe(fn: () => void) {
    media.addEventListener("change", fn);
    return () => media.removeEventListener("change", fn);
  }
  return function useMatches() {
    return useSyncExternalStore(subscribe, () => media.matches);
  };
}
export const useReducedMotion = mediaQuery("(prefers-reduced-motion: reduce)");
export const useMobile = mediaQuery("(max-width: 760px)");
