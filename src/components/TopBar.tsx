import { List, Network, Download, Sun, Menu, X } from "lucide-react";
import { useState } from "react";
import { themes, type Theme } from "../themes";
import { resume } from "../data/profile";
export function TopBar({
  list,
  toggle,
  theme,
  change,
}: {
  list: boolean;
  toggle: () => void;
  theme: Theme;
  change: (t: Theme) => void;
}) {
  const [expanded, set] = useState(false);
  return (
    <header
      onKeyDown={(e) => {
        if (e.key === "Escape") set(false);
      }}
    >
      <div className="wrap mast">
        <a
          className="brand"
          href="#top"
          aria-label="AG. Anushka Ghosh home"
          onClick={() => set(false)}
        >
          <img
            src={import.meta.env.BASE_URL + "favicon.svg"}
            width="34"
            height="34"
            alt=""
          />
          AG<span>.</span>
        </a>
        <nav
          id="links"
          aria-label="Portfolio sections"
          className={expanded ? "expanded" : ""}
        >
          {(list
            ? [
                "About",
                "Skills",
                "Projects",
                "Experience",
                "Education",
                "Contact",
              ]
            : ["Projects", "Network", "About", "Contact"]
          ).map((label) => (
            <a
              key={label}
              onClick={() => set(false)}
              href={"#" + label.toLowerCase()}
            >
              {label}
            </a>
          ))}
        </nav>
        <div className="controls">
          <button
            aria-label={list ? "Map view" : "List view"}
            onClick={() => {
              set(false);
              toggle();
            }}
          >
            {list ? <Network /> : <List />}
            <span>{list ? "Map view" : "List view"}</span>
          </button>
          <label className="theme" title={theme}>
            <Sun />
            <select
              value={theme}
              aria-label="Color theme"
              onChange={(e) => change(e.target.value as Theme)}
            >
              {themes.map((t) => (
                <option key={t}>{t}</option>
              ))}
            </select>
          </label>
          <a href={resume} download="resume.pdf">
            <Download />
            Resume
          </a>
          <button
            className="hamburger"
            aria-expanded={expanded}
            aria-controls="links"
            aria-label="Navigation"
            onClick={() => set(!expanded)}
          >
            {expanded ? <X /> : <Menu />}
          </button>
        </div>
      </div>
    </header>
  );
}
