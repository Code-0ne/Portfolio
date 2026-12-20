import { useRef, useState, useLayoutEffect, useMemo } from "react";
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
  training,
  selected,
}: {
  open: Open;
  active: Set<string> | null;
  training: boolean;
  selected: string | null;
}) {
  const ref = useRef<HTMLDivElement>(null),
    svg = useRef<SVGSVGElement>(null);
  const [width, set] = useState(0),
    [hover, highlight] = useState<string | null>(null);
  const reduced = useReducedMotion();
  useLayoutEffect(() => {
    const box = ref.current!;
    const resize = () => set(box.clientWidth);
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
  const { points, headers, height, vertical } = useMemo(
    () => layout(width),
    [width],
  );
  const focus = selected || hover;
  const shown = focus
    ? new Set([focus, ...graph.neighbors.get(focus)!])
    : active;
  return (
    <section
      id="network"
      aria-label="Interactive network"
      className={training ? "training" : ""}
    >
      <div
        ref={ref}
        className={vertical ? "map vertical" : "map horizontal"}
        style={{ height: width ? height : 510 }}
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
                    key={from + to}
                    layer={graph.byId.get(from)!.layer}
                    d={curve(points.get(from)!, points.get(to)!, vertical)}
                    lit={lit}
                    signal={
                      !reduced && (lit === true || i % 5 === 1 || training)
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
  );
}
