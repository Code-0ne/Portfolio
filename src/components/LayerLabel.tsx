import { layers } from "../lib/graph";
import type { Point } from "../lib/layout";
export function LayerLabel({
  index: i,
  point: p,
}: {
  index: number;
  point: Point;
}) {
  return (
    <div className={"layer l" + i} style={{ left: p.x, top: p.y }}>
      <strong>{layers[i][0]}</strong>
      <small>{layers[i][1]}</small>
    </div>
  );
}
