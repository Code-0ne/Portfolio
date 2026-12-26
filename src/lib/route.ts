const clamp = (x: number) => Math.min(1, Math.max(0, x));
const ease = (x: number) => clamp(x) ** 2 * (3 - 2 * clamp(x));
const { sin, cos, PI } = Math;

// Each integer depth is a reading stop. The flat ends keep text still while
// the camera banks along the filament between consecutive stops.
export function routeTime(scroll: number) {
  const s = clamp(scroll / 3) * 3,
    i = Math.floor(s);
  return i + ease((s - i - 0.16) / 0.68);
}
export function createRoute(
  figure: HTMLElement,
  map: HTMLElement,
  reduced: boolean,
) {
  const route = figure.querySelector<HTMLElement>(".afterRoute")!;
  const canvas = route.querySelector("canvas")!,
    ctx = canvas.getContext("2d")!;
  const panels = Array.from(route.querySelectorAll<HTMLElement>(".chapter"));
  const nav = figure.querySelector<HTMLElement>(".routeLinks")!;
  const links = Array.from(nav.querySelectorAll("a"));
  const styles = getComputedStyle(figure);
  const colors = ["one", "three", "two", "four"].map((n) =>
    styles.getPropertyValue("--" + n).trim(),
  );
  const light = figure.closest('[data-theme="Light"]');
  const pathX = (z: number) => 0.59 * sin(PI * z) + 0.08 * sin(3 * PI * z);
  const pathY = (z: number) => (w < 740 ? 0.048 : 0.19) * (1 - cos(2 * PI * z));
  let w = 0,
    h = 0,
    t = 0,
    ax = 0,
    ay = 0,
    motion = 0,
    bank = 0,
    fromX = 0,
    fromY = 0;
  function resize() {
    w = figure.clientWidth;
    h = figure.clientHeight;
    const d = Math.min(devicePixelRatio, 1.5, Math.sqrt(1500000 / (w * h)));
    canvas.width = w * d;
    canvas.height = h * d;
    ctx.setTransform(d, 0, 0, d, 0, 0);
  }
  // Shared perspective projection for the live HTML and the luminous path.
  function project(z: number, x = 0, y = 0) {
    const scale = 1 / Math.max(0.09, 1 + 3.6 * (z - t));
    const dx = (pathX(z) - pathX(t) + x) * w * scale,
      dy = (pathY(z) - pathY(t) + y) * h * scale;
    return {
      x: ax + dx * cos(bank) - dy * sin(bank),
      y: ay + dy * cos(bank) + dx * sin(bank),
      scale,
    };
  }
  function update(scroll: number, zoom: number) {
    t = reduced ? Math.round(routeTime(scroll)) : routeTime(scroll);
    nav.classList.toggle("moving", Math.abs(t - Math.round(t)) > 0.14);
    nav.inert = zoom < 0.96;
    nav.style.visibility = nav.inert ? "hidden" : "visible";
    links.forEach((a, i) =>
      i === Math.round(t)
        ? a.setAttribute("aria-current", "step")
        : a.removeAttribute("aria-current"),
    );
    map.inert = zoom < 0.91 || t > 0.04;
    map.style.visibility = t >= 0.35 ? "hidden" : "";
    route.style.visibility = t > 0 ? "visible" : "hidden";
    if (!t) {
      map.style.transform = "";
      map.style.removeProperty("opacity");
      for (const el of panels) {
        el.inert = true;
        el.style.visibility = "hidden";
      }
      return;
    }
    const root = map.querySelector<HTMLElement>('[data-node="me"]');
    if (root) {
      const stage = map.querySelector<HTMLElement>(".branchStage")!;
      fromX = root.offsetLeft + stage.offsetLeft;
      fromY = root.offsetTop + stage.offsetTop;
    }
    const enter = ease(t / 0.42);
    motion = sin(PI * t) ** 2;
    ax = fromX + (w * 0.5 - fromX) * enter;
    const level = w < 740 ? 0.085 : 0.14;
    ay = fromY + (h * level - fromY) * enter + h * (0.49 - level) * motion;
    bank = 0.19 * sin(PI * t) * motion;
    const origin = project(0);
    map.style.transformOrigin = fromX + "px " + fromY + "px";
    map.style.transform =
      "translate(" +
      (origin.x - fromX) +
      "px," +
      (origin.y - fromY) +
      "px) rotate(" +
      bank +
      "rad) scale(" +
      origin.scale +
      ")";
    map.style.opacity = String(1 - ease(t / 0.24));
    panels.forEach((el, i) => {
      const depth = i + 1 - t;
      const alpha =
        1 - ease((Math.abs(depth) - 0.015) / (depth < 0 ? 0.2 : 0.4));
      el.inert = Math.abs(depth) > 0.08;
      el.style.visibility = alpha ? "visible" : "hidden";
      if (!alpha) return;
      const p = project(i + 1, 0, 0.5 - level);
      el.style.opacity = String(alpha);
      el.style.transform =
        "translate(" +
        (p.x - w / 2) +
        "px," +
        (p.y - h / 2) +
        "px) rotate(" +
        bank +
        "rad) scale(" +
        p.scale +
        ")";
    });
  }
  function draw(time: number) {
    if (!t) return;
    ctx.clearRect(0, 0, w, h);
    ctx.globalCompositeOperation = light ? "source-over" : "lighter";
    const fade = ease(t / 0.09);
    const base = Math.min(2, Math.floor(t));
    const color =
      "rgb(" +
      [1, 3, 5]
        .map((index) => {
          const a = parseInt(colors[base].slice(index, index + 2), 16);
          const b = parseInt(colors[base + 1].slice(index, index + 2), 16);
          return Math.round(a + (b - a) * (t - base));
        })
        .join(",") +
      ")";
    const glow = (x: number, y: number, r: number, c: string, a: number) => {
      const g = ctx.createRadialGradient(x, y, 0, x, y, r);
      g.addColorStop(0, c);
      g.addColorStop(1, "transparent");
      ctx.globalAlpha = fade * a;
      ctx.fillStyle = g;
      ctx.fillRect(x - r, y - r, 2 * r, 2 * r);
    };
    glow(ax, ay, Math.min(w, h) * 0.68, color, 0.1 + motion * 0.13);
    // Dust sits at fixed depths, so reversing the wheel retraces each parallax shift.
    for (let i = 0; i < 1450; i++) {
      const z = i * 0.003;
      if (z < t - 0.22 || z > t + 1.25) continue;
      const p = project(z, 1.3 * sin(i * 92.49), 1.25 * cos(i * 47.22));
      const r = Math.min(3, p.scale * 1.4);
      ctx.fillStyle = colors[i % 4];
      ctx.globalAlpha = fade * (0.38 + motion * 0.45);
      ctx.fillRect(p.x, p.y, r, r);
    }
    // A side branch is fixed in world space, so it sweeps past the lens
    // with the same perspective as the main bundle.
    for (let i = 0; i < 320; i++) {
      const z = i * 0.014;
      if (z < t - 0.19 || z > t + 1.05) continue;
      const a = project(z),
        angle = i * 2.39996;
      const radius = 0.38 + 0.29 * sin(7.89 * i);
      const offsetX = radius * cos(angle),
        offsetY = radius * sin(angle);
      const b = project(z, offsetX, offsetY);
      const intensity =
        fade *
        (0.045 + 0.95 * motion) *
        ease((t + 1.05 - z) * 3) *
        ease((z - t + 0.19) * 10);
      ctx.strokeStyle = colors[i % 4];
      ctx.lineWidth = clamp(b.scale) * 0.85 + 0.3;
      ctx.globalAlpha = intensity * 0.34;
      ctx.beginPath();
      ctx.moveTo(a.x, a.y);
      ctx.bezierCurveTo(
        a.x + (b.x - a.x) * 0.38,
        a.y,
        b.x,
        b.y - (b.y - a.y) * 0.27,
        b.x,
        b.y,
      );
      for (let j = -1; j <= 1; j++) {
        const c = project(
          z + 0.18,
          offsetX + j * 0.25,
          offsetY + 0.32 * cos(angle + j),
        );
        ctx.moveTo(b.x, b.y);
        ctx.lineTo(c.x, c.y);
      }
      ctx.stroke();
      glow(
        b.x,
        b.y,
        Math.min(36, b.scale * 17),
        colors[i % 4],
        intensity * 0.7,
      );
      glow(b.x, b.y, Math.min(6, b.scale * 3), colors[i % 4], intensity);
    }
    const samples = Array.from({ length: 150 }, (_, i) => {
      const z = Math.max(0, t - 0.238) + i * 0.009;
      const p = project(z);
      const spread =
        Math.min(w, h) *
        p.scale *
        (0.009 + 0.102 * Math.abs(sin(PI * (z - t) * 3.2)));
      return { ...p, z, spread };
    });
    const gradient = ctx.createLinearGradient(0, 0, w, h * 0.45);
    gradient.addColorStop(0, colors[0]);
    gradient.addColorStop(0.5, color);
    gradient.addColorStop(1, colors[1]);
    ctx.lineCap = "round";
    ctx.strokeStyle = gradient;
    for (let j = -18; j <= 18; j++) {
      ctx.beginPath();
      for (const p of samples) {
        const phase = p.z * 11 + j * 0.29 + time * 0.31;
        const amp = (p.spread * j) / 18;
        ctx.lineTo(p.x + amp * sin(phase) * 0.55, p.y + amp * cos(phase));
      }
      ctx.lineWidth = j === 0 ? 1.8 : 0.85;
      ctx.globalAlpha = fade * (j === 0 ? 0.9 : 0.18 + motion * 0.14);
      ctx.stroke();
      if (j === 0)
        for (const size of [6, 16, 38]) {
          ctx.globalAlpha = (fade * 1.1) / size;
          ctx.lineWidth = size;
          ctx.stroke();
        }
    }
    for (const [i, p] of samples.entries()) {
      if (i % 7) continue;
      glow(p.x, p.y, Math.min(24, 10 * p.scale), color, 0.64);
    }
    glow(ax, ay, 48 + motion * 42, color, 0.84);
    glow(ax, ay, 14, light ? color : "#fff", 1);
  }
  return { update, resize, draw, active: () => t > 0 };
}
