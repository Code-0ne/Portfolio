import { List, Network, Download, Sun, Activity } from "lucide-react";
import { themes, type Theme } from "../themes";
import { resume } from "../data/profile";
export function TopBar({
  list,
  toggle,
  theme,
  change,
  train,
  running,
}: {
  list: boolean;
  toggle: () => void;
  theme: Theme;
  change: (t: Theme) => void;
  train: () => void;
  running: boolean;
}) {
  return (
    <header>
      <div className="wrap flex items-center">
        <a className="brand" href="#top" aria-label="Neural Map home">
          <img
            width="36"
            height="36"
            alt=""
            src={import.meta.env.BASE_URL + "favicon.svg"}
          />
          <span>Neural Map</span>
        </a>
        <nav className="ml-auto flex items-center">
          {!list && (
            <button onClick={train}>
              <Activity />
              {running ? "Skip" : "Train"}
            </button>
          )}
          <button onClick={toggle}>
            {list ? <Network /> : <List />}
            {list ? "Map view" : "List view"}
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
          <a className="primary" href={resume} download="resume.pdf">
            <Download />
            Resume
          </a>
        </nav>
      </div>
    </header>
  );
}
