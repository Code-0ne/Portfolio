import { ArrowUpRight } from "lucide-react";
import { projects } from "../data/projects";
import type { Open } from "./Node";

export function Projects({ open }: { open: Open }) {
  return (
    <section className="work chapter" id="projects">
      <div className="eyebrow">01 / Projects</div>
      <h2>Selected work</h2>
      <div className="showcase">
        {projects.map((p, i) => (
          <div className="repoCard" key={p.id}>
            <button
              className={"projectRow l" + [0, 2, 1, 4][i % 4]}
              onClick={() => open(p.id)}
              aria-haspopup="dialog"
            >
              {p.screenshot && (
                <span className="print">
                  <img loading="lazy" src={p.screenshot} alt="" />
                  <ArrowUpRight />
                </span>
              )}
              <strong>{p.shortTitle ?? p.title}</strong>
              <span>{p.tagline}</span>
              <span className="stack">{p.stack.slice(0, 3).join(" · ")}</span>
            </button>
            {p.repoUrl && (
              <a
                className="repoLink"
                href={p.repoUrl}
                aria-label={"View " + p.title + " on GitHub"}
              >
                GitHub <ArrowUpRight />
              </a>
            )}
          </div>
        ))}
      </div>
    </section>
  );
}
