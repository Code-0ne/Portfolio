import { useState } from "react";
import { themes, type Theme } from "../themes";
export function useTheme() {
  const [theme, set] = useState<Theme>(() => {
    try {
      return (
        themes.find((t) => t === localStorage.getItem("neural-theme")) ??
        themes[0]
      );
    } catch {
      return themes[0];
    }
  });
  return {
    theme,
    change(t: Theme) {
      set(t);
      try {
        localStorage.setItem("neural-theme", t);
      } catch {
        /* Private mode */
      }
    },
  };
}
