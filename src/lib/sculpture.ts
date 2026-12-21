// A deterministic 3D sketch. Each strand is a sampled space curve.
// Rotation and projection happen at draw time, without a WebGL dependency.
type Point = {
  x: number;
  y: number;
  z: number;
  u: number;
  v: number;
  depth: number;
};
const { sin, cos, PI } = Math;
const tau = 2 * PI;
const pt = (x: number, y: number, z: number): Point => ({
  x,
  y,
  z,
  u: 0,
  v: 0,
  depth: 0,
});

export function sculpture(
  canvas: HTMLCanvasElement,
  index: number,
  mono: boolean,
  light: boolean,
) {
  const ctx = canvas.getContext("2d")!;
  let seed = 123;
  const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const strands: Point[][] = [],
    hubs: Point[] = [],
    dust: Point[] = [];
  const segments = 116;
  for (let i = 0; i < 92; i++) {
    const strand: Point[] = [];
    const a = (i * tau) / 92;
    for (let j = 0; j <= segments; j++) {
      const t = (tau * j) / segments;
      let p: Point;
      if (index === 0) {
        // Weave the latitude of each loop around the other loops.
        const phi =
          0.86 * sin(2 * t + a) +
          0.43 * sin(3 * t - 2 * a) +
          0.14 * cos(5 * t + 3 * a);
        const r = 0.86 + 0.095 * sin(3 * t + 2 * a) + 0.045 * cos(7 * t - a);
        p = pt(r * cos(phi) * cos(t), r * sin(phi), r * cos(phi) * sin(t));
      } else if (index === 1) {
        const y = (j / segments) * 2 - 1,
          angle = y * 5.2 + (i % 2) * PI + 0.19 * sin(a * 3);
        const r = 0.42 + 0.12 * cos(3 * a);
        p = pt(r * cos(angle), y, r * sin(angle));
      } else {
        const r = 0.64 + 0.28 * cos(3 * t + a);
        p = pt(r * cos(2 * t), r * sin(2 * t), 0.45 * sin(3 * t + a));
      }
      strand.push(p);
    }
    strands.push(strand);
    if (i % 2 === 0) hubs.push(strand[Math.floor(random() * segments)]);
  }
  for (let i = 0; i < 1450; i++) {
    const a = tau * random(),
      b = Math.acos(2 * random() - 1),
      r = 0.6 + random() ** 2 * 1.25;
    dust.push(pt(r * sin(b) * cos(a), r * sin(b) * sin(a), r * cos(b)));
  }
  const colors = mono
    ? ["#65ff99", "#60ebaf", "#cafd6a"]
    : light
      ? ["#008897", "#1868f6", "#8331c8"]
      : ["#38ffef", "#4794ff", "#cb70ff"];
  // Cache radial light sprites instead of blurring every point each frame.
  const flares = colors.map((c) => {
    const layer = document.createElement("canvas");
    layer.width = layer.height = 96;
    const l = layer.getContext("2d")!,
      g = l.createRadialGradient(48, 48, 0, 48, 48, 48);
    g.addColorStop(0, "#ffffff");
    g.addColorStop(0.06, "#ecffff");
    g.addColorStop(0.12, c);
    g.addColorStop(0.3, c + "50");
    g.addColorStop(1, c + "00");
    l.fillStyle = g;
    l.fillRect(0, 0, 96, 96);
    return layer;
  });
  const links = hubs.flatMap((p, i) =>
    hubs
      .slice(i + 1)
      .filter((q) => Math.hypot(p.x - q.x, p.y - q.y, p.z - q.z) < 0.73)
      .map((q) => [p, q]),
  );
  let yaw = 0.48,
    pitch = index === 0 ? 0.4 : 0.18;
  function draw(time: number) {
    const w = canvas.width,
      h = canvas.height,
      size = Math.min(w * 0.39, h * 0.424);
    const cy = cos(yaw),
      sy = sin(yaw),
      cp = cos(pitch),
      sp = sin(pitch);
    const tilt = index === 1 ? 0.63 : -0.38,
      ct = cos(tilt),
      st = sin(tilt);
    function project(p: Point) {
      const x = p.x * cy + p.z * sy,
        z = p.z * cy - p.x * sy,
        y = p.y * cp - z * sp;
      p.depth = z * cp + p.y * sp;
      const scale = size / (1 - 0.12 * p.depth);
      p.u = w / 2 + scale * (ct * x - st * y);
      p.v = h / 2 + scale * (st * x + ct * y);
    }
    ctx.clearRect(0, 0, w, h);
    ctx.globalCompositeOperation = light ? "source-over" : "lighter";
    const grad = ctx.createLinearGradient(w * 0.2, h * 0.32, w * 0.8, h * 0.66);
    colors.forEach((c, i) => grad.addColorStop(i / 2, c));
    ctx.fillStyle = grad;
    ctx.strokeStyle = grad;
    for (const p of dust) {
      project(p);
      ctx.globalAlpha = Math.max(0.04, 0.32 + 0.2 * p.depth);
      const s = size * 0.005;
      ctx.fillRect(p.u, p.v, s, s);
    }
    for (const [i, line] of strands.entries()) {
      ctx.beginPath();
      for (let j = 0; j < line.length; j++) {
        const p = line[j];
        project(p);
        ctx.lineTo(p.u, p.v);
        if ((i + j) % 4 === 0) {
          ctx.globalAlpha = 0.52 + p.depth * 0.37;
          const s = size * (0.0045 + 0.002 * p.depth);
          ctx.fillRect(p.u, p.v, s, s);
        }
      }
      ctx.lineWidth = size * 0.0026;
      ctx.globalAlpha = i % 6 === 0 ? 0.42 : 0.145;
      ctx.stroke();
    }
    ctx.beginPath();
    for (const [a, b] of links) {
      ctx.moveTo(a.u, a.v);
      ctx.lineTo(b.u, b.v);
    }
    ctx.lineWidth = size * 0.0035;
    ctx.globalAlpha = 0.42;
    ctx.stroke();
    if (index === 1) {
      ctx.beginPath();
      for (let j = 0; j <= segments; j += 4) {
        const a = strands[0][j],
          b = strands[1][j];
        ctx.moveTo(a.u, a.v);
        ctx.lineTo(b.u, b.v);
      }
      ctx.globalAlpha = 0.7;
      ctx.stroke();
    }
    function glow(p: Point, r: number) {
      const c = p.u < w * 0.405 ? 0 : p.u > w * 0.57 ? 2 : 1;
      ctx.globalAlpha = 0.78 + 0.18 * p.depth;
      ctx.drawImage(flares[c], p.u - r, p.v - r, 2 * r, 2 * r);
    }
    hubs.forEach((p, i) =>
      glow(p, size * (0.07 + 0.024 * (i % 4) + 0.018 * sin(time * 2 + i))),
    );
    for (let i = 0; i < strands.length; i += 7)
      glow(
        strands[i][Math.floor((time * 11 + i * 23) % segments)],
        size * 0.068,
      );
  }
  return {
    draw,
    turn(dx: number, dy: number) {
      yaw += dx;
      pitch += dy;
    },
  };
}
