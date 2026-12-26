import { clearTrail, useTrail } from "../hooks/useTrail";
import { projects } from "../data/projects";
import { useRef, useState, useLayoutEffect, useMemo } from "react";
import { useBranches } from "../hooks/useBranches";
import { graph } from "../lib/graph";
import { curve, layout } from "../lib/layout";
import { Node, type Open } from "./Node";
import { LayerLabel } from "./LayerLabel";
import { Edge } from "./Edge";
import { Legend } from "./Legend";
import { useReducedMotion } from "../hooks/useReducedMotion";
export function NetworkCanvas({
  open,
  active,

  selected,
}: {
  open: Open;
  active: Set<string> | null;

  selected: string | null;
}) {
  const ref = useRef<HTMLDivElement>(null),
    svg = useRef<SVGSVGElement>(null);
  const [{ width, height: available }, set] = useState({ width: 0, height: 0 }),
    [hover, highlight] = useState<string | null>(null);
  const trail = useTrail();
  const tracedSkills = new Set(
    projects.filter((p) => trail.includes(p.id)).flatMap((p) => p.skillIds),
  );
  const reduced = useReducedMotion();
  useLayoutEffect(() => {
    const box = ref.current!;
    const resize = () =>
      set({ width: box.clientWidth, height: box.clientHeight });
    resize();
    const observer = new ResizeObserver(resize);
    observer.observe(box);
    function visibility() {
      if (document.hidden) svg.current?.pauseAnimations();
      else svg.current?.unpauseAnimations();
    }
    document.addEventListener("visibilitychange", visibility);
    return () => {
      observer.disconnect();
      document.removeEventListener("visibilitychange", visibility);
    };
  }, []);
  const { points, headers, vertical } = useMemo(
    () => layout(width, available),
    [width, available],
  );
  useBranches(ref, points);
  const focus = selected || hover;
  const shown = focus
    ? new Set([focus, ...graph.neighbors.get(focus)!])
    : active;
  return (
    <>
      {trail.length > 0 && (
        <button
          className="traceCount"
          onClick={clearTrail}
          aria-label="Clear explored project trail"
          title="Clear explored project trail"
        >
          Explored {trail.length}/{projects.length} · Reset
        </button>
      )}
      <div className={vertical ? "branchStage" : "branchStage wide"}>
        <section id="graph" aria-label="Interactive network">
          <div
            ref={ref}
            className={vertical ? "map vertical" : "map horizontal"}
          >
            {width > 0 && (
              <>
                <svg ref={svg} width="100%" height="100%" aria-hidden="true">
                  {graph.edges.map(({ from, to }, i) => {
                    const lit = focus
                      ? focus === from || focus === to
                      : shown
                        ? shown.has(from) && shown.has(to)
                        : null;
                    return (
                      <Edge
                        traced={
                          trail.includes(from) ||
                          trail.includes(to) ||
                          (from === "me" && tracedSkills.has(to))
                        }
                        key={from + to}
                        layer={graph.byId.get(from)!.layer}
                        d={curve(points.get(from)!, points.get(to)!, vertical)}
                        lit={lit}
                        signal={
                          !reduced &&
                          (lit === true ||
                            trail.includes(from) ||
                            trail.includes(to) ||
                            i % 5 === 1)
                        }
                      />
                    );
                  })}
                </svg>
                {headers.map((point, i) => (
                  <LayerLabel key={i} index={i} point={point} />
                ))}
                {graph.nodes.map((n) => (
                  <Node
                    key={n.id}
                    traced={trail.includes(n.id)}
                    node={n}
                    point={points.get(n.id)!}
                    lit={shown ? shown.has(n.id) : null}
                    open={open}
                    highlight={highlight}
                  />
                ))}
              </>
            )}
          </div>
          <Legend />
        </section>
      </div>
    </>
  );
}
