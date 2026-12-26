import { studies } from "../data/studies";
import { releaseAt, revealAt } from "./sequence";
import { junction, drawJunction } from "./junction";
import { projects } from "../data/projects";
const { sin, cos, PI } = Math;
const clamp = (x: number) => Math.min(1, Math.max(0, x));
const step = 7;
function smooth(x: number) {
  const v = clamp(x);
  return v * v * (3 - 2 * v);
}
// Shared projection for the screenshot and the fibers feeding its edge.
function preview(w: number, h: number, p: number) {
  const portrait = w / h < 1.07;
  const offset = p - Math.max(0, Math.round(p));
  const release = releaseAt(offset);
  const amount = revealAt(offset) * (1 - release);
  const width = portrait
    ? Math.min(w * 0.966, h * 0.62)
    : Math.min(
        w * 0.58,
        Math.min(h * 1.035, Math.max(h * 0.74, (h * 0.47 - 68) * 3.48)),
      );
  const x = w * (portrait ? 0.5 : 0.655),
    y = h * (portrait ? 0.56 : 0.47);
  return { portrait, amount, release, scale: revealAt(offset), width, x, y };
}

// The cut edge and the luminous strands sample the same staggered front.
// Local coordinates run from the symbol-facing edge to the far edge.
const strands = 68;
function front(j: number, release: number) {
  const delay = 0.19 * sin(j * 2.43) + 0.09 * cos(j * 0.37);
  return clamp(release + delay * 4 * release * (1 - release));
}
function unravelMask(portrait: boolean, release: number) {
  const points = portrait ? ["0% 100%", "100% 100%"] : ["100% 0%", "100% 100%"];
  for (let j = strands - 1; j >= 0; j--) {
    const edge = front(j, release) * 100;
    for (const n of [j + 1, j]) {
      const across = (n * 100) / strands;
      points.push(
        portrait ? across + "% " + edge + "%" : edge + "% " + across + "%",
      );
    }
  }
  return "polygon(" + points.join(",") + ")";
}
type Point = { x: number; y: number; z: number };
export function axon(z: number): Point {
  const u = (z * PI) / step;
  return {
    x: 1.58 * sin(u) + 0.44 * sin(2 * u + 0.3),
    y: 0.68 * cos(u * 1.55) + 0.22 * sin(3 * u),
    z,
  };
}

// The camera follows the axon itself. Look ahead along its chord and bank
// through bends. Project anchors and Canvas geometry share the same view.
export function view(w: number, h: number, p: number) {
  const eye = axon(step * p - 2.45);
  const aim = axon(eye.z + 2.45);
  const travel = sin(PI * p) ** 2;
  eye.y -= 0.56 - 0.31 * travel;
  aim.y -= 0.66 - 0.54 * travel;
  const yaw = Math.atan2(aim.x - eye.x, aim.z - eye.z);
  const pitch = Math.atan2(
    aim.y - eye.y,
    Math.hypot(aim.x - eye.x, aim.z - eye.z),
  );
  const bank = 0.115 * sin(p * PI * 2);
  const a = cos(yaw),
    b = sin(yaw),
    c = cos(pitch),
    s = sin(pitch),
    r = cos(bank),
    q = sin(bank);
  const { portrait, amount } = preview(w, h, p);
  const dock = amount;
  const focal =
    Math.min(w * 1.02, h * 0.91) *
    (1 -
      (portrait
        ? Math.max(0.32, 1 - (0.45 * h) / Math.min(w * 1.02, h * 0.91))
        : 0.17) *
        dock);
  const cx = w * (0.5 - (portrait ? 0 : 0.275) * dock);
  const cy = h * (0.46 - (portrait ? 0.183 : 0.025) * dock);
  function project(pt: Point) {
    const x = pt.x - eye.x,
      y = pt.y - eye.y,
      z = pt.z - eye.z;
    const right = a * x - b * z,
      forward = b * x + a * z,
      down = c * y - s * forward;
    const d = forward * c + y * s,
      k = focal / Math.max(0.05, d);
    return {
      x: cx + k * (right * r - down * q),
      y: cy + k * (down * r + right * q),
      d,
      k,
    };
  }
  return { project, focal, bank, yaw, eye, travel };
}

// Grow from the projected center of the symbol, keeping the connector
// endpoints on the moving preview instead of drawing ahead of it.
function emergingImage(
  w: number,
  h: number,
  p: number,
  i: number,
  project: ReturnType<typeof view>["project"],
) {
  const shot = preview(w, h, p);
  const node = axon(i * step);
  const origin = project({ ...node, y: node.y - 0.76 });
  const a = shot.scale;
  return {
    ...shot,
    x: origin.x + (shot.x - origin.x) * a,
    y: origin.y + (shot.y - origin.y) * a,
    width: shot.width * a,
  };
}
export function lastJunction(w: number, h: number, p: number) {
  return view(w, h, p).project(axon((projects.length - 1) * step));
}
export function placeTargets(
  screens: HTMLElement[],
  w: number,
  h: number,
  p: number,
) {
  const camera = view(w, h, p);
  screens.forEach((el, i) => {
    const shot = emergingImage(w, h, p, i, camera.project);
    const image = el.nextElementSibling as HTMLElement;
    const show = shot.amount > 0 && Math.abs(p - i) < 0.5;
    image.style.visibility = show ? "visible" : "hidden";
    if (show) {
      image.style.width = shot.width / shot.scale + "px";
      image.style.left = shot.x + "px";
      image.style.top = shot.y + "px";
      image.style.setProperty("--bloom", String(shot.scale));
      image.style.clipPath = shot.release
        ? unravelMask(shot.portrait, shot.release)
        : "";
      image.style.opacity = String(
        shot.scale * (1 - smooth((shot.release - 0.65) / 0.35)),
      );
    }
    const node = axon(i * step);
    const { x, y, d, k } = camera.project({ ...node, y: node.y - 0.77 });
    const active = Math.abs(p - i) < 0.26 && d > 1;
    el.style.visibility = active ? "visible" : "hidden";
    if (!active) return;
    el.style.width = 1.5 * k + "px";
    el.style.height = 1.52 * k + "px";
    el.style.left = x + "px";
    el.style.top = y + "px";
  });
}

export function networkFlight(light: boolean, mono: boolean) {
  const models = projects.map(({ id }, i) => {
    const root = axon(i * step),
      eye = axon(root.z - 2.45);
    return junction(id, root, Math.atan2(root.x - eye.x, 2.45), axon);
  });
  let seed = 321;
  const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const palette = mono
    ? ["#54f8ba", "#a0ff72", "#56e892"]
    : light
      ? ["#176cc1", "#7a3ac8", "#087e93"]
      : ["#27e8ff", "#b387ff", "#599dff"];
  const extent = step * (projects.length + 2);
  function scatter(z: number, r: number) {
    const center = axon(z),
      a = rand() * PI * 2;
    return { x: center.x + cos(a) * r, y: center.y + sin(a) * r, z };
  }
  const neurons = Array.from({ length: Math.ceil(extent * 19) }, (_, i) => ({
    ...scatter(i / 19 - 8, 1.08 + rand() * 3.5),
    size: 0.025 + rand() ** 3 * 0.26,
    color: i % 3,
  }));
  const fibers = neurons.flatMap((u, i) =>
    neurons.slice(i + 1, i + 43).flatMap((v, j) => {
      const len = Math.hypot(u.x - v.x, u.y - v.y, u.z - v.z);
      return len < 1.94 ? [{ i, j: i + j + 1, bend: rand() - 0.5 }] : [];
    }),
  );
  const motes = Array.from({ length: Math.ceil(extent * 88) }, (_, i) =>
    scatter(i / 88 - 8, 0.52 + rand() * 4.3),
  );
  const sprites = palette.map((color) => {
    const sheet = document.createElement("canvas");
    sheet.width = sheet.height = 96;
    const ctx = sheet.getContext("2d")!,
      g = ctx.createRadialGradient(48, 48, 0, 48, 48, 48);
    g.addColorStop(0, light ? color : "white");
    g.addColorStop(0.065, color);
    g.addColorStop(0.19, color + "67");
    g.addColorStop(0.47, color + "23");
    g.addColorStop(1, color + "00");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 96, 96);
    return sheet;
  });
  return (
    ctx: CanvasRenderingContext2D,
    t: number,
    p: number,
    alpha: number,
    pull = 0,
  ) => {
    const w = ctx.canvas.width,
      h = ctx.canvas.height;
    const { eye, project: projectBase, focal, travel } = view(w, h, p);
    const center = projectBase(axon((projects.length - 1) * step));
    const lens = Math.exp(-pull * Math.log(w < h ? 3.5 : 4.8));
    const cx =
      center.x +
      ((Number(ctx.canvas.dataset.mapX) || 0.5) * w - center.x) * pull;
    const cy =
      center.y +
      ((Number(ctx.canvas.dataset.mapY) || 0.5) * h - center.y) * pull;
    const project = !pull
      ? projectBase
      : (point: Point) => {
          const v = projectBase(point);
          return {
            x: cx + (v.x - center.x) * lens,
            y: cy + (v.y - center.y) * lens,
            k: v.k * lens,
            d: v.d,
          };
        };
    ctx.save();
    ctx.globalCompositeOperation = light ? "source-over" : "lighter";
    const flare = (
      x: number,
      y: number,
      r: number,
      color: number,
      strength: number,
    ) => {
      ctx.globalAlpha = clamp(strength * alpha);
      ctx.drawImage(sprites[color], x - r, y - r, 2 * r, 2 * r);
    };
    const focus = project(axon(eye.z + 3));
    flare(focus.x, focus.y, focal * 1.45, 2, 0.54);
    ctx.beginPath();
    for (const m of motes) {
      if (m.z < eye.z || m.z > eye.z + 12) continue;
      const a = project(m);
      if (a.d < 0.18 || a.x < 0 || a.x > w || a.y < 0 || a.y > h) continue;
      ctx.moveTo(a.x, a.y);
      const length = 0.002 + (0.032 * travel) / a.d;
      ctx.lineTo(
        a.x + (a.x - w * 0.5) * length,
        a.y + (a.y - h * 0.46) * length,
      );
    }
    ctx.strokeStyle = palette[0];
    ctx.lineWidth = 1.15;
    ctx.globalAlpha = 0.58 * alpha;
    ctx.stroke();
    const points = neurons.map((n) => project(n));
    const bands = Array.from({ length: 12 }, () => new Path2D());
    for (const { i, j, bend } of fibers) {
      const a = points[i],
        b = points[j];
      if (Math.min(a.d, b.d) < 0.18 || Math.max(a.d, b.d) > 13) continue;
      const layer = Math.min(3, Math.floor((a.d + b.d) / 5));
      const path = bands[layer * 3 + (i % 3)];
      path.moveTo(a.x, a.y);
      path.quadraticCurveTo(
        (a.x + b.x) * 0.5 + (a.y - b.y) * bend * 0.46,
        (a.y + b.y) * 0.5 + (b.x - a.x) * bend * 0.46,
        b.x,
        b.y,
      );
    }
    bands.forEach((path, i) => {
      const level = Math.floor(i / 3);
      ctx.globalAlpha = alpha * [0.42, 0.34, 0.2, 0.08][level];
      ctx.strokeStyle = palette[i % 3];
      ctx.lineWidth = Math.max(0.6, (focal * 0.002) / (level + 1));
      ctx.stroke(path);
    });
    points.forEach(({ x, y, d, k }, i) => {
      if (d < 0.24 || d > 13) return;
      const n = neurons[i],
        r = k * n.size;
      if (x < -r || y < -r || x > w + r || y > h + r) return;
      flare(
        x,
        y,
        r,
        n.color,
        clamp((13 - d) / 5) * (0.76 + 0.22 * sin(t * 2 + i)),
      );
    });
    // Side branches tie each junction into the surrounding mesh.
    for (let j = Math.ceil(eye.z * 1.4); j < (eye.z + 10) * 1.4; j++) {
      const z = j / 1.4,
        node = project(axon(z));
      if (node.d < 0.25) continue;
      const i = Math.floor((z + 8) * 19),
        b = points[i];
      if (!b || b.d < 0.3) continue;
      ctx.beginPath();
      ctx.moveTo(node.x, node.y);
      ctx.bezierCurveTo(
        node.x,
        node.y + node.k * 0.27,
        b.x,
        b.y - b.k * 0.22,
        b.x,
        b.y,
      );
      ctx.strokeStyle = palette[i % 3];
      ctx.globalAlpha = alpha * 0.39;
      ctx.lineWidth = Math.min(3, 0.009 * node.k);
      ctx.stroke();
      flare(node.x, node.y, 0.11 * node.k, 0, 0.88);
    }
    // Extrude a tapered ribbon perpendicular to the projected tangent.
    // All layers share the same samples, including the distant end.
    const rail = Array.from({ length: 241 }, (_, i) =>
      project(axon(eye.z + 0.14 + i * 0.05)),
    );
    const ribbon = rail.map((pt, i) => {
      const before = rail[Math.max(0, i - 1)],
        after = rail[Math.min(rail.length - 1, i + 1)];
      const dx = after.x - before.x,
        dy = after.y - before.y;
      const half =
        (clamp((rail.length - 1 - i) / 82) *
          Math.max(0.48, Math.min(focal * 0.014, 0.005 * pt.k))) /
        Math.max(0.001, Math.hypot(dx, dy));
      return { x: pt.x, y: pt.y, nx: -dy * half, ny: dx * half };
    });
    for (const [spread, strength] of [
      [30, 0.018],
      [20, 0.026],
      [12, 0.042],
      [7, 0.08],
      [4, 0.16],
      [2, 0.38],
      [1.28, 0.92],
      [0.62, 1],
    ]) {
      ctx.beginPath();
      for (const v of ribbon)
        ctx.lineTo(v.x + v.nx * spread, v.y + v.ny * spread);
      for (let i = ribbon.length - 1; i >= 0; i--) {
        const v = ribbon[i];
        ctx.lineTo(v.x - v.nx * spread, v.y - v.ny * spread);
      }
      ctx.closePath();
      ctx.globalAlpha = alpha * strength;
      const nearest = projects[Math.round(p)];
      const tint =
        nearest && !mono
          ? studies[nearest.id]?.[light ? "ink" : "color"]
          : null;
      ctx.fillStyle =
        spread < 1 && !light
          ? "#f1ffff"
          : tint && Math.abs(p - Math.round(p)) < 0.21
            ? tint
            : palette[0];
      ctx.fill();
    }
    models.forEach((model, i) => {
      const a = project(axon(i * step));
      if (a.d < 0.18 || a.d > 12) return;
      const intensity =
        alpha * clamp((a.d - 0.65) / 0.9) * clamp((10 - a.d) / 4);
      const color = mono
        ? palette[i % 3]
        : (studies[projects[i].id]?.[light ? "ink" : "color"] ??
          palette[i % 3]);
      drawJunction(ctx, model, p - i, project, color, t, intensity, light);
      const shot = emergingImage(w, h, p, i, project);
      if (shot.amount > 0 && Math.abs(p - i) < 0.5) {
        const { x, y, width, portrait, amount } = shot;
        ctx.save();
        ctx.strokeStyle = color;
        // Draw the departing pixels into successive points along the actual axon.
        const release = shot.release;
        if (release > 0) {
          const energy = Math.sin(PI * release) ** 0.55;
          for (let j = 0; j < strands; j++) {
            const edge = front(j, release);
            const across = (j + 0.5) / strands - 0.5;
            const sx = x + width * (portrait ? across : edge - 0.5);
            const sy = y + (width / 1.74) * (portrait ? edge - 0.5 : across);
            const z = i * step + 0.25 + release * (4.4 + sin(j * 1.39) * 1.4);
            const dest = project(axon(z));
            const bend = width * (0.08 + 0.15 * edge);
            const kx = sx - (portrait ? 0 : bend);
            const ky = sy - (portrait ? bend : 0);
            const mx = a.x + across * width * (portrait ? 0.65 : 0.19);
            const my = a.y + across * width * (portrait ? 0.15 : 0.52);
            ctx.beginPath();
            ctx.moveTo(sx, sy);
            ctx.bezierCurveTo(kx, ky, mx, my, dest.x, dest.y);
            ctx.lineWidth = Math.max(0.65, width * 0.0014);
            ctx.globalAlpha = alpha * energy * (j % 5 ? 0.34 : 0.79);
            ctx.stroke();
            const u = (edge * 1.6 + j * 0.618) % 1,
              v = 1 - u;
            flare(
              sx * v ** 3 +
                3 * kx * v * v * u +
                3 * mx * v * u * u +
                dest.x * u ** 3,
              sy * v ** 3 +
                3 * ky * v * v * u +
                3 * my * v * u * u +
                dest.y * u ** 3,
              width * 0.017,
              0,
              energy,
            );
            if (j % 3 === 0) flare(sx, sy, width * 0.022, 1, energy);
          }
        }
        for (let j = -7; j <= 7; j++) {
          const endX = portrait ? x + width * j * 0.055 : x - width * 0.46;
          const endY = portrait ? y - width * 0.246 : y + width * j * 0.033;
          const dx = endX - a.x,
            dy = endY - a.y;
          const c1x = a.x + dx * 0.36 + (portrait ? j * 0.005 : 0) * width;
          const c1y = a.y + dy * 0.2 + (!portrait ? j * 0.009 : 0) * width;
          const c2x = endX - dx * 0.18,
            c2y = endY - dy * 0.38;
          ctx.beginPath();
          ctx.moveTo(a.x, a.y);
          ctx.bezierCurveTo(c1x, c1y, c2x, c2y, endX, endY);
          ctx.globalAlpha = amount * (j % 3 === 0 ? 0.69 : 0.28);
          ctx.lineWidth = Math.max(0.6, width * 0.002);
          ctx.stroke();
          const u = (t * 0.43 + j * 0.386 + 6) % 1,
            v = 1 - u;
          flare(
            v ** 3 * a.x +
              3 * v * v * u * c1x +
              3 * v * u * u * c2x +
              u ** 3 * endX,
            v ** 3 * a.y +
              3 * v * v * u * c1y +
              3 * v * u * u * c2y +
              u ** 3 * endY,
            width * 0.024,
            0,
            amount * 0.88,
          );
        }
        ctx.restore();
      }
      flare(a.x, a.y, 0.42 * a.k, 1, intensity);
      flare(a.x, a.y, 0.32 * a.k, 0, intensity);
      ctx.beginPath();
      ctx.arc(a.x, a.y, 0.083 * a.k, 0, 2 * PI);
      ctx.globalAlpha = intensity;
      ctx.lineWidth = 1.6;
      ctx.strokeStyle = palette[0];
      ctx.stroke();
    });
    // A bright impulse guides the eye around the next bend.
    const guide = eye.z + 2.45 - travel * 0.93 + 0.06 * sin(t * 1.9);
    const lead =
      guide + ((projects.length - 1) * step - guide) * smooth(pull * 5);
    for (let j = 0; j < 12; j++) {
      const a = project(axon(lead - j * 0.035));
      flare(a.x, a.y, (a.k * 0.22) / (1 + j * 0.5), 0, 1 - j / 12);
    }
    ctx.restore();
  };
}
