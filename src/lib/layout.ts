import { graph, layers } from "./graph";
export type Point = { x: number; y: number };
export function layout(width: number) {
  const vertical = width < 715;
  const groups = layers.map((_, i) => graph.nodes.filter((n) => n.layer === i));
  const points = new Map<string, Point>(),
    headers: Point[] = [];
  let height = vertical
    ? 0
    : Math.max(480, ...groups.map((g) => g.length * 74 + 96));
  groups.forEach((group, i) => {
    const x = width * (0.094 + i * 0.203);
    headers.push({
      x: vertical ? width / 2 : x,
      y: vertical ? height + 34 : 34,
    });
    // Space sparse columns more tightly than the skills column.
    const step = Math.min((height - 94) / group.length, vertical ? 0 : 142);
    const cols = width < 410 ? 3 : 4;
    group.forEach((n, j) => {
      const row = Math.floor(j / cols),
        count = Math.min(cols, group.length - row * cols);
      points.set(
        n.id,
        vertical
          ? {
              x: width * (((j % cols) + 0.5) / count),
              y: height + 108 + row * 98,
            }
          : { x, y: height / 2 + 17 + (j - (group.length - 1) / 2) * step },
      );
    });
    if (vertical) height += 78 + 98 * Math.ceil(group.length / cols);
  });
  return { points, headers, height, vertical };
}
export function curve(a: Point, b: Point, vertical: boolean) {
  const x = (a.x + b.x) / 2,
    y = (a.y + b.y) / 2;
  return (
    "M" +
    a.x +
    "," +
    a.y +
    " C" +
    (vertical ? [a.x, y, b.x, y] : [x, a.y, x, b.y]).join(",") +
    " " +
    b.x +
    "," +
    b.y
  );
}
