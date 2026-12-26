type Point = { x: number; y: number; z: number };
type Vec = [number, number, number];
type Trace = { points: Point[]; weight: number };
const { sin, cos, PI } = Math;

// Model each junction in its own tangent frame, rooted at the axon.
export function junction(
  id: string,
  root: Point,
  heading: number,
  rail: (z: number) => Point,
) {
  const traces: Trace[] = [];
  const curve = (fn: (t: number) => Vec, weight = 1, count = 40) => {
    const points = Array.from({ length: count + 1 }, (_, i) => {
      const [x, y, z] = fn(i / count);
      return {
        x: root.x + x * cos(heading) + z * sin(heading),
        y: root.y - y,
        z: root.z + z * cos(heading) - x * sin(heading),
      };
    });
    traces.push({ points, weight });
  };
  const line = (a: Vec, b: Vec, weight = 1) =>
    curve(
      (t) => [
        a[0] + t * (b[0] - a[0]),
        a[1] + t * (b[1] - a[1]),
        a[2] + t * (b[2] - a[2]),
      ],
      weight,
      16,
    );
  if (id === "agroscan") {
    const leaf = (u: number, v: number): Vec => {
      const spread = 0.54 * sin(PI * u) ** 0.8 * v;
      return [
        0.83 * u - 0.205 * sin(PI * u) + spread * 0.87,
        0.12 + 1.38 * u - spread * 0.49,
        0.16 * sin(PI * u) * (1 - v * v) + 0.14 * spread,
      ];
    };
    curve((t) => [-0.044 * sin(t * PI), 0.12 * t, 0], 2);
    for (let j = -18; j <= 18; j++)
      curve((t) => leaf(t, j / 18), j === 0 || Math.abs(j) === 18 ? 2 : 0);
    for (const side of [-1, 1])
      for (let j = 1; j < 14; j++) {
        const u = j / 16;
        curve((t) => leaf(u + (1 - u) * 0.34 * t ** 1.42, t * side), 1);
        for (let k = 1; k <= 4; k++)
          curve(
            (t) =>
              leaf(
                u + (1 - u) * 0.34 * (k / 5) ** 1.42 + t * 0.05,
                side * (k / 5 + 0.13 * t),
              ),
            0,
            8,
          );
      }
  } else if (id === "cognihire") {
    for (let j = 1; j <= 16; j++) {
      const r = j / 16;
      curve(
        (t) => {
          const a = -0.99 + 5.08 * t + 0.09 * sin(j);
          const x = 0.57 * r * cos(a),
            y = 0.68 * r * sin(a);
          return [
            x + y * 0.16,
            0.83 + y + 0.06 * sin(8 * x + 2 * r),
            0.27 * (1 - r * r),
          ];
        },
        j % 4 === 0 ? 2 : 1,
        76,
      );
    }
    for (let j = -5; j <= 5; j++)
      curve(
        (t) => [
          j * 0.067 * sin(t * 1.55) + 0.09 * sin(PI * t),
          t * (0.84 - 0.093 * Math.abs(j)),
          0.27 * t,
        ],
        j === 0 ? 2 : 0,
      );
  } else if (id === "admissions") {
    for (let j = -4; j <= 4; j++)
      line([0, 0, 0], [j * 0.2, 0.25, 0.12], j % 2 ? 0 : 1);
    for (const z of [-0.22, 0.18]) {
      for (const h of [0.23, 0.28, 0.34, 1.02, 1.09])
        line([-0.89, h, z], [0.89, h, z], 1);
      for (const side of [-1, 1]) {
        line([side * 0.89, 1.09, z], [0, 1.5, z], 2);
        line([side * 0.89, 1.09, z], [side * 0.89, 1.09, -z], 1);
        for (let i = 0; i < 9; i++)
          line([side * i * 0.09, 1.1, z], [0, 1.5, z], 0);
      }
      for (let j = 0; j < 6; j++) {
        const x = -0.74 + j * 0.296;
        for (let r = 0; r < 8; r++) {
          const a = (PI * r) / 4;
          line(
            [x + 0.063 * cos(a), 0.34, z + 0.063 * sin(a)],
            [x + 0.048 * cos(a), 1.02, z + 0.048 * sin(a)],
            r % 4 ? 0 : 1,
          );
        }
      }
    }
  } else {
    for (let j = 0; j < 8; j++) {
      const angle = (j - 3.5) * 0.074;
      const page = (u: number, v: number): Vec => [
        u * cos(angle) - v * sin(angle),
        0.16 + v * cos(angle) + u * sin(angle),
        0.06 * j - 0.22 + 0.095 * sin(v * 4 + u),
      ];
      for (const side of [-1, 1])
        curve((t) => page(side * 0.45, 1.23 * t), j === 7 ? 2 : 1);
      for (const v of [0, 1.23])
        curve((t) => page(t * 0.9 - 0.45, v), j === 7 ? 2 : 1);
      curve((t) => page(0, t * 1.23), 0);
      if (j === 7)
        for (let k = 0; k < 9; k++)
          curve(
            (t) =>
              page(-0.34 + t * (k % 3 === 2 ? 0.38 : 0.67), 1.07 - k * 0.112),
            k === 0 ? 2 : 1,
          );
      const [x, y, z] = page(-0.45, 0);
      curve((t) => [x * t, y * t, z * t], 1);
    }
  }
  // Keep a one-to-one correspondence between each vertex and the incoming
  // and departing axon. Scrubbing backward reuses the same coordinates.
  return traces.map(({ points, weight }, i) => {
    const phase = i * 2.39996;
    const vertices = points.map((shape, j) => {
      const u = j / (points.length - 1);
      const reach = 0.65 + 1.35 * (0.5 + 0.5 * sin(phase));
      const height = Math.max(0, Math.min(1, (root.y - shape.y) / 1.55));
      const splay = 0.12 + 0.21 * sin(PI * u);
      return {
        shape,
        incoming: rail(root.z - reach * (1 - u)),
        outgoing: rail(root.z + reach * u),
        delay: 0.32 * height + 0.13 * (0.5 + 0.5 * cos(phase)) + 0.06 * u,
        dx: splay * sin(phase + u * 3),
        dy: splay * cos(phase + u * 3),
        dz: 0.18 * sin(phase - u * 4),
      };
    });
    return { vertices, weight };
  });
}
export function drawJunction(
  ctx: CanvasRenderingContext2D,
  traces: ReturnType<typeof junction>,
  offset: number,
  project: (p: Point) => { x: number; y: number; d: number; k: number },
  color: string,
  time: number,
  opacity: number,
  light: boolean,
) {
  const paths = [new Path2D(), new Path2D(), new Path2D()];
  const lights = new Path2D();
  let scale = 0;
  const arriving = offset < 0;
  const formation = arriving
    ? (offset + 0.51) / 0.35
    : (0.27 - offset) / 0.205;
  if (formation <= 0) return;
  const strength = Math.min(1, formation);
  traces.forEach(({ vertices, weight }, i) => {
    const path = paths[weight];
    const pulse = Math.floor(((time * 0.31 + i * 0.618) % 1) * vertices.length);
    let pen = false;
    vertices.forEach((v, j) => {
      const u = Math.max(0, Math.min(1, (formation - v.delay) / 0.49));
      const mix = u * u * (3 - 2 * u);
      const lift = 4 * mix * (1 - mix);
      const from = arriving ? v.incoming : v.outgoing;
      const q = project(
        mix === 1
          ? v.shape
          : {
              x: from.x + (v.shape.x - from.x) * mix + lift * v.dx,
              y: from.y + (v.shape.y - from.y) * mix + lift * v.dy,
              z: from.z + (v.shape.z - from.z) * mix + lift * v.dz,
            },
      );
      if (q.d < 0.33) {
        pen = false;
        return;
      }
      scale = Math.min(q.k, ctx.canvas.height * 0.56);
      if (pen) path.lineTo(q.x, q.y);
      else path.moveTo(q.x, q.y);
      pen = true;
      if (mix > 0 && ((j + i * 7) % 9 === 0 || j === pulse)) {
        const r = Math.max(0.52, q.k * (j === pulse ? 0.006 : 0.0021));
        lights.rect(q.x - r, q.y - r, 2 * r, 2 * r);
      }
    });
  });
  ctx.save();
  ctx.strokeStyle = color;
  for (const [n, width, a] of [
    [2, 0.062, 0.08],
    [1, 0.024, 0.1],
    [0, 0.003, 0.26],
    [1, 0.005, 0.82],
    [2, 0.01, 0.95],
  ]) {
    ctx.globalAlpha = opacity * a * strength;
    ctx.lineWidth = Math.max(0.55, scale * width);
    ctx.stroke(paths[n]);
  }
  ctx.fillStyle = light ? color : "#ecffff";
  ctx.globalAlpha = opacity * 0.92 * strength;
  ctx.fill(lights);
  ctx.restore();
}
