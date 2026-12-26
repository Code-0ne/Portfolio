import { networkFlight, axon, view } from "./networkFlight";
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

  mono: boolean,
  light: boolean,
) {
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

      // Weave the latitude of each loop around the other loops.
      const phi =
        0.86 * sin(2 * t + a) +
        0.43 * sin(3 * t - 2 * a) +
        0.14 * cos(5 * t + 3 * a);
      const r = 0.925 + 0.027 * sin(3 * t + 2 * a);
      const p = pt(r * cos(phi) * cos(t), r * sin(phi), r * cos(phi) * sin(t));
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
  const fly = networkFlight(light, mono);
  let yaw = 0.48,
    pitch = 0.4;
  function draw(
    time: number,
    surface = canvas,
    zoom = 0,
    unfold = 0,
    cursor = 0,
    pull = 0,
    formation = 1,
  ) {
    const ctx = surface.getContext("2d")!;
    const w = surface.width,
      h = surface.height,
      size = Math.min(w * 0.39, h * 0.424);
    const angle = yaw + unfold * 0.55;
    const lens = zoom + unfold * unfold * 0.46;
    const cy = cos(angle),
      sy = sin(angle),
      cp = cos(pitch),
      sp = sin(pitch);
    const tilt = -0.38,
      ct = cos(tilt),
      st = sin(tilt);
    function project(p: Point) {
      const x = p.x * cy + p.z * sy,
        z = p.z * cy - p.x * sy,
        y = p.y * cp - z * sp;
      p.depth = z * cp + p.y * sp;
      const scale =
        (size * (1 + lens * 3.5)) /
        Math.max(0.12, 1 - (0.12 + lens * 0.74) * p.depth);
      p.u = w / 2 + scale * (ct * x - st * y);
      p.v = h / 2 + scale * (st * x + ct * y);
    }
    ctx.clearRect(0, 0, w, h);
    ctx.globalCompositeOperation = light ? "source-over" : "lighter";
    const grad = ctx.createLinearGradient(w * 0.2, h * 0.32, w * 0.8, h * 0.66);
    colors.forEach((c, i) => grad.addColorStop(i / 2, c));
    ctx.fillStyle = grad;
    ctx.strokeStyle = grad;
    if (unfold > 0)
      fly(ctx, time, cursor, unfold * unfold * (3 - 2 * unfold), pull);
    if (unfold === 1) return;
    if (unfold < 1)
      for (const p of dust) {
        project(p);
        ctx.globalAlpha = (1 - unfold) * Math.max(0.04, 0.32 + 0.2 * p.depth);
        const s = size * 0.005;
        ctx.fillRect(p.u, p.v, s, s);
      }
    // Each loop pulls onto the same projected axon as the incoming camera.
    const camera = view(w, h, cursor);
    const path = Array.from({ length: segments + 1 }, (_, j) => {
      const u = j / segments;
      const k = camera.project(axon(camera.eye.z + 0.5 + 11.5 * u * u));
      return { x: k.x, y: k.y, width: Math.min(size * 0.23, k.k * 0.082) };
    });
    if (unfold < 1)
      for (const [i, line] of strands.entries()) {
        ctx.beginPath();
        for (let j = 0; j < line.length; j++) {
          const p = line[j];
          project(p);
          // Scatter each loop into particles along a spiral, then tighten it
          // into the exact points used by the interactive sphere.
          if (formation < 1) {
            const q = (1 - formation) ** (0.8 + (j % 7) * 0.13);
            const angle = i * 2.399 + j * 0.77 + q * 1.7;
            p.u += q * w * 0.59 * cos(angle);
            p.v += q * h * 0.62 * sin(angle);
          }
          if (unfold) {
            const k = path[j],
              phase = (i * tau) / strands.length;
            const wave = phase * 2 + j * 0.18 + time * 0.56;
            const wavefront = Math.max(
              0,
              Math.min(
                1,
                (unfold - 0.23 * (1 - j / segments) - 0.06 * (1 + sin(phase))) /
                  0.65,
              ),
            );
            const mix = wavefront * wavefront * (3 - 2 * wavefront);
            p.u += (k.x + k.width * sin(wave) * sin(phase) - p.u) * mix;
            p.v += (k.y + k.width * cos(wave) * cos(phase) - p.v) * mix;
          }
          ctx.lineTo(p.u, p.v);
          if ((i + j) % 4 === 0) {
            ctx.globalAlpha = (1 - unfold) * (0.52 + p.depth * 0.37);
            const s = size * (0.0045 + 0.002 * p.depth);
            ctx.fillRect(p.u, p.v, s, s);
          }
        }
        ctx.lineWidth = size * 0.0026;
        ctx.globalAlpha =
          Math.max(0, (formation - 0.91) / 0.09) ** 3 *
          (i % 6 === 0 ? 0.42 : 0.145) *
          (1 - unfold);
        ctx.stroke();
      }
    ctx.beginPath();
    if (unfold) {
      ctx.save();
      ctx.beginPath();
      for (const k of path) ctx.lineTo(k.x, k.y);
      for (const [width, alpha] of [
        [0.095, 0.055],
        [0.036, 0.13],
        [0.014, 0.48],
        [0.004, 0.96],
      ]) {
        ctx.lineWidth = size * width;
        ctx.globalAlpha = alpha * unfold * (1 - unfold);
        ctx.strokeStyle = width < 0.005 && !light ? "white" : grad;
        ctx.stroke();
      }
      ctx.restore();
      ctx.beginPath();
    }
    for (const [a, b] of links) {
      ctx.moveTo(a.u, a.v);
      ctx.lineTo(b.u, b.v);
    }
    ctx.lineWidth = size * 0.0035;
    ctx.globalAlpha = formation ** 12 * 0.42 * (1 - unfold) ** 3;
    ctx.stroke();
    function glow(p: Point, r: number) {
      const c = p.u < w * 0.405 ? 0 : p.u > w * 0.57 ? 2 : 1;
      ctx.globalAlpha =
        (1 - unfold) * ((0.35 + 0.65 * formation) * (0.78 + 0.18 * p.depth));
      ctx.drawImage(flares[c], p.u - r, p.v - r, 2 * r, 2 * r);
    }
    if (unfold) {
      const k = path[Math.round(segments * (0.22 + 0.26 * unfold))];
      glow({ ...pt(0, 0, 0), u: k.x, v: k.y }, size * 0.24 * unfold);
    }
    hubs.forEach((p, i) =>
      glow(
        p,
        size *
          (1 - 0.68 * unfold) *
          (0.07 + 0.024 * (i % 4) + 0.018 * sin(time * 2 + i)),
      ),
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
