import { useState, type CSSProperties } from "react";
import { ArrowUpRight, Maximize2 } from "lucide-react";
import type { Project } from "../data/projects";
import { studies } from "../data/studies";
import { visit } from "../hooks/useTrail";

export function CaseStudy({ p }: { p: Project }) {
  const [view, select] = useState(-1);
  const study = studies[p.id],
    focus = study?.views[view];
  const [ratio, setRatio] = useState(1.74);
  // Centre the chosen region while keeping every edge inside the original screenshot.
  const scale = focus ? 1.85 : 1;
  const offset = (fraction: number, size: number) =>
    Math.min(0, Math.max(1 - size, 0.5 - (size * fraction) / 100)) * 100 + "%";
  return (
    <div
      className="study"
      style={{ "--hue": study?.color, "--ink": study?.ink } as CSSProperties}
    >
      <div className="studyMeta">
        <span>
          {p.category} · {p.year}
        </span>
        {p.demoUrl && (
          <a href={p.demoUrl} target="_blank" rel="noreferrer">
            Demo <ArrowUpRight size={15} />
          </a>
        )}
        {p.repoUrl && (
          <a href={p.repoUrl} target="_blank" rel="noreferrer">
            GitHub <ArrowUpRight size={15} />
          </a>
        )}
      </div>
      <p className="lede">{p.description}</p>
      {p.screenshot && (
        <figure className="lens">
          <a
            href={p.screenshot}
            target="_blank"
            rel="noreferrer"
            aria-label={"Open full screenshot of " + p.title}
            onClick={() => visit(p.id)}
          >
            <img
              src={p.screenshot}
              alt={p.title + " interface"}
              onLoad={(e) =>
                setRatio(
                  e.currentTarget.naturalWidth / e.currentTarget.naturalHeight,
                )
              }
              style={{
                width: scale * 100 + "%",
                left: focus ? offset(focus[2], scale) : "0%",
                top: focus ? offset(focus[3], (scale * 1.74) / ratio) : "0%",
              }}
            />
            <Maximize2 size={30} />
          </a>
          {study && (
            <>
              <div className="lensControls">
                {["Overview", ...study.views.map((v) => v[0])].map(
                  (title, i) => (
                    <button
                      key={title}
                      aria-pressed={view === i - 1}
                      onClick={() => {
                        select(i - 1);
                        visit(p.id);
                      }}
                    >
                      {title}
                    </button>
                  ),
                )}
              </div>
              <figcaption aria-live="polite">
                {focus?.[1] || p.tagline}
              </figcaption>
            </>
          )}
        </figure>
      )}
      <h3>{study?.decision || "The challenge"}</h3>
      <p>{p.problem}</p>
      {study && (
        <ol className="pipeline" aria-label="How it works">
          {study.steps.map((step) => (
            <li key={step}>{step}</li>
          ))}
        </ol>
      )}
      <p>{p.approach}</p>
      <h3>My contribution</h3>
      {p.role.split("\n\n").map((text) => (
        <p key={text}>{text}</p>
      ))}
      <h3>Outcome</h3>
      <p className="result">{p.outcome}</p>
      <h3>Built with</h3>
      <div className="tags">
        {p.stack.map((t) => (
          <span key={t}>{t}</span>
        ))}
      </div>
    </div>
  );
}
