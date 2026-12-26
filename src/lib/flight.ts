import { graph } from "./graph";
import type { sculpture } from "./sculpture";

const clamp = (x: number) => Math.min(1, Math.max(0, x));
function smooth(x: number, a: number, b: number) {
  const v = clamp((x - a) / (b - a));
  return v * v * (3 - 2 * v);
}

// One reversible camera path. Wheel and touch control the same playhead as autoplay.
export function createFlight(
  canvas: HTMLCanvasElement,
  scene: ReturnType<typeof sculpture>,
  reduced: boolean,
  time: () => number,
  freeze: (value: boolean) => void,
) {
  const dialog = canvas.closest("figure")!.querySelector("dialog")!;
  const map = canvas
    .closest("figure")!
    .querySelector<HTMLElement>(".orbitMap")!;
  const back = map.querySelector<HTMLButtonElement>(".backSphere")!;
  const rail = dialog.querySelector("input")!;
  const field = dialog.querySelector("canvas")!;
  const ctx = field.getContext("2d")!;
  const shell = document.createElement("canvas");
  const shellCtx = shell.getContext("2d")!;
  let mask: CanvasGradient;
  const style = getComputedStyle(canvas);
  const colors = ["one", "two", "three", "four", "five"].map((k) =>
    style.getPropertyValue("--" + k).trim(),
  );
  const nodes = graph.nodes.map((n, i) => ({
    ...n,
    angle: i * 2.39996,
    x: 0,
    y: 0,
    endX: 0,
    endY: 0,
    color: colors[n.layer],
  }));
  const lookup = new Map(nodes.map((n) => [n.id, n]));
  const edges = graph.edges.map((e) => [
    lookup.get(e.from)!,
    lookup.get(e.to)!,
  ]);
  const stars = Array.from({ length: 520 }, (_, i) => ({
    angle: i * 2.39996,
    z: (i * 0.618034) % 1,
    r: 0.04 + 0.49 * ((i * 0.75488) % 1),
  }));
  let fromProject = false,
    vertical = false;
  let pos = 0,
    goal = 0,
    frame = 0,
    last = 0,
    auto = false,
    atMap = false,
    box = canvas.getBoundingClientRect();
  function place(end: boolean) {
    atMap = end;

    const el = end
      ? document.getElementById("network")!
      : canvas.closest(".storyTrack")!;
    el.scrollIntoView({ behavior: "instant", block: "start" });

    if (!end) {
      box = canvas.getBoundingClientRect();
      fromProject = false;
    }
    if (end) {
      map.dispatchEvent(new Event("show-network"));
      measure();
    }
  }
  function measure() {
    vertical = map.querySelector("#graph")!.clientWidth < 715;
    for (const n of nodes) {
      const orb = map
        .querySelector('[data-node="' + n.id + '"] .orb')
        ?.getBoundingClientRect();
      if (orb) {
        n.endX = orb.left + orb.width / 2;
        n.endY = orb.top + orb.height / 2;
      }
    }
  }
  function finish(end: boolean) {
    cancelAnimationFrame(frame);
    dialog.close();
    place(end);
    history.replaceState(history.state, "", end ? "#network" : "#top");
    (end
      ? back
      : canvas.closest("figure")!.querySelector<HTMLButtonElement>(".unfold")!
    ).focus({ preventScroll: true });
    freeze(false);
  }
  function resize() {
    const ratio = Math.min(1.5, devicePixelRatio);
    field.width = innerWidth * ratio;
    field.height = innerHeight * ratio;
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    shell.width = canvas.width;
    shell.height = canvas.height;
    const radius = Math.min(shell.width, shell.height) / 2;
    mask = shellCtx.createRadialGradient(
      shell.width / 2,
      shell.height / 2,
      radius * 0.77,
      shell.width / 2,
      shell.height / 2,
      radius,
    );
    mask.addColorStop(0, "black");
    mask.addColorStop(1, "transparent");
    if (dialog.open) place(atMap);
  }
  function render() {
    const w = innerWidth,
      h = innerHeight,
      p = pos;
    const center = smooth(p, 0, 0.42),
      rush = smooth(p, 0.12, 0.75),
      spread = smooth(p, 0.39, 0.94);
    const cx = w / 2 + (box.left + box.width / 2 - w / 2) * (1 - center);
    const cy = h / 2 + (box.top + box.height / 2 - h / 2) * (1 - center);
    const radius = Math.min(w, h);
    dialog.style.opacity = String(
      Math.min(smooth(p, 0, 0.14), 1 - smooth(p, 0.78, 1)),
    );
    rail.value = String(Math.round((auto ? p : goal) * 1000));
    ctx.clearRect(0, 0, w, h);
    ctx.save();
    ctx.translate(cx, cy);
    const halo = ctx.createRadialGradient(0, 0, 0, 0, 0, radius * 0.76);
    halo.addColorStop(0, colors[1] + "38");
    halo.addColorStop(0.48, colors[2] + "16");
    halo.addColorStop(1, colors[2] + "00");
    ctx.fillStyle = halo;
    ctx.fillRect(-w, -h, w * 2, h * 2);
    if (p < 0.65) {
      if (fromProject) {
        shellCtx.clearRect(0, 0, shell.width, shell.height);
        shellCtx.drawImage(canvas, 0, 0, shell.width, shell.height);
      } else scene.draw(time() + p, shell, smooth(p, 0.09, 0.7) * 0.48);
      shellCtx.save();
      shellCtx.globalCompositeOperation = "destination-in";
      shellCtx.globalAlpha = 1;
      shellCtx.fillStyle = mask;
      shellCtx.fillRect(0, 0, shell.width, shell.height);
      shellCtx.restore();
      ctx.save();
      ctx.rotate(-rush * 0.19);
      const scale = 1 + (fromProject ? 1.75 : 0.8) * rush;
      ctx.scale(scale, scale);
      ctx.globalAlpha = 1 - smooth(p, 0.32, 0.65);
      ctx.drawImage(
        shell,
        -box.width / 2,
        -box.height / 2,
        box.width,
        box.height,
      );
      ctx.restore();
    }
    // Perspective streaks grow as the camera passes each particle.
    ctx.rotate(-0.19 * rush);
    for (const s of stars) {
      const z = (s.z + 2 - rush * 1.55) % 1;
      const r = (radius * s.r) / (0.045 + z);
      const x = Math.cos(s.angle) * r,
        y = Math.sin(s.angle) * r;
      const tail = 1 - (0.006 + 0.16 * Math.sin(Math.PI * rush) ** 4) * (1 - z);
      ctx.globalAlpha = (1 - spread) * Math.min(1, p * 5) * (1 - z) * 0.75;
      ctx.strokeStyle = colors[(s.angle % 3) | 0];
      ctx.lineWidth = 1.6 - z;
      ctx.beginPath();
      ctx.moveTo(x * tail, y * tail);
      ctx.lineTo(x, y);
      ctx.stroke();
    }
    ctx.restore();
    if (p < 0.28) return;
    const light = smooth(p, 0.28, 0.56);
    const ys = nodes.map((n) => n.endY);
    const top = Math.min(...ys),
      span = Math.max(1, Math.max(...ys) - top);
    for (const [i, n] of nodes.entries()) {
      const a = n.angle + 0.94 * rush,
        r = radius * (0.075 + (0.29 * (i % 7)) / 7) * (0.25 + light);
      const x = w / 2 + r * Math.cos(a),
        y = h / 2 + r * Math.sin(a);
      n.x = x + (n.endX - x) * spread;
      // Frame the full network before aligning with the live page.
      const previewY = h * 0.16 + ((n.endY - top) * h * 0.6) / span;
      const dest = previewY + (n.endY - previewY) * smooth(p, 0.54, 0.91);
      n.y = y + (dest - y) * spread;
    }
    for (const [i, [a, b]] of edges.entries()) {
      ctx.globalAlpha = 0.48 * light;
      ctx.strokeStyle = a.color;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(a.x, a.y);
      // Match the live graph's Bézier handles and ride that same curve.
      const mx = (a.x + b.x) / 2,
        my = (a.y + b.y) / 2;
      const x1 = vertical ? a.x : mx,
        y1 = vertical ? my : a.y;
      const x2 = vertical ? b.x : mx,
        y2 = vertical ? my : b.y;
      ctx.bezierCurveTo(x1, y1, x2, y2, b.x, b.y);
      ctx.stroke();
      const u = (p * 2.5 + i * 0.618) % 1,
        v = 1 - u;
      ctx.fillStyle = b.color;
      ctx.beginPath();
      ctx.arc(
        v ** 3 * a.x + 3 * v * v * u * x1 + 3 * v * u * u * x2 + u ** 3 * b.x,
        v ** 3 * a.y + 3 * v * v * u * y1 + 3 * v * u * u * y2 + u ** 3 * b.y,
        1.6,
        0,
        Math.PI * 2,
      );
      ctx.fill();
    }
    for (const n of nodes) {
      const r = (n.layer === 2 ? 10 : 5) * light + 1;
      const g = ctx.createRadialGradient(n.x, n.y, 0, n.x, n.y, r * 5);
      g.addColorStop(0, n.color);
      g.addColorStop(0.2, n.color + "88");
      g.addColorStop(1, n.color + "00");
      ctx.globalAlpha = light;
      ctx.fillStyle = g;
      ctx.fillRect(n.x - r * 5, n.y - r * 5, r * 10, r * 10);
      ctx.fillStyle = n.color;
      ctx.beginPath();
      ctx.arc(n.x, n.y, r * 0.64, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  function tick(now: number) {
    const dt = Math.min(64, now - last);
    last = now;
    const delta = goal - pos;
    pos += auto
      ? Math.sign(delta) * Math.min(Math.abs(delta), dt / 2850)
      : delta * (1 - Math.exp(-dt / 85));
    if (Math.abs(goal - pos) < 0.001) pos = goal;
    if (!atMap && pos > 0.49) place(true);
    if (atMap && pos < 0.48) place(false);
    if (pos === goal && (pos === 0 || pos === 1)) {
      finish(pos === 1);
      return;
    }
    render();
    if (pos !== goal) frame = requestAnimationFrame(tick);
  }
  function seek(value: number, play = false) {
    goal = value < 0.075 ? 0 : value > 0.925 ? 1 : clamp(value);
    auto = play;
    cancelAnimationFrame(frame);
    last = performance.now();
    frame = requestAnimationFrame(tick);
  }
  function start(reverse = false) {
    if (document.querySelector("dialog[open]")) return;
    if (reduced) {
      finish(!reverse);
      return;
    }
    // Read actual positions on every launch, including the reverse trip.
    box = canvas.getBoundingClientRect();
    fromProject =
      !reverse &&
      canvas.closest("figure")!.dataset.project !== "sphere" &&
      box.bottom > 0 &&
      box.top < innerHeight;
    if (reverse) measure();
    if (box.top >= innerHeight || box.bottom <= 0 || reverse)
      box = new DOMRect(0, 0, innerWidth, innerHeight);
    freeze(true);
    atMap = reverse;
    pos = reverse ? 1 : 0;
    dialog.style.opacity = "0";
    dialog.showModal();
    resize();
    seek(reverse ? 0 : 1, true);
  }
  function wheel(e: WheelEvent) {
    if (e.ctrlKey || !e.deltaY || reduced) return;
    const step = Math.max(
      -0.22,
      Math.min(0.22, (e.deltaY * (e.deltaMode === 1 ? 18 : 1)) / 840),
    );

    e.preventDefault();
    seek((auto ? pos : goal) + step);
  }
  let y = 0;
  field.onpointerdown = (e) => {
    field.setPointerCapture(e.pointerId);
    y = e.clientY;
    seek(pos);
  };
  field.onpointermove = (e) => {
    if (field.hasPointerCapture(e.pointerId)) {
      seek(goal + (y - e.clientY) / innerHeight);
      y = e.clientY;
    }
  };
  rail.oninput = () => seek(Number(rail.value) / 1000);
  dialog.oncancel = (e) => {
    e.preventDefault();
    finish(false);
  };
  dialog.querySelector("button")!.onclick = () => seek(0, true);
  dialog.querySelectorAll("button")[1].onclick = () => finish(true);
  const reverse = () => start(true);
  const onResize = () => {
    if (dialog.open) {
      resize();
      if (atMap) measure();
      render();
    }
  };
  window.addEventListener("resize", onResize);
  back.addEventListener("click", reverse);
  dialog.addEventListener("wheel", wheel, { passive: false });
  return {
    start,
    dispose() {
      cancelAnimationFrame(frame);
      dialog.close();
      window.removeEventListener("resize", onResize);
      back.removeEventListener("click", reverse);
      dialog.removeEventListener("wheel", wheel);
    },
  };
}
