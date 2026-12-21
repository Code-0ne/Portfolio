// Tiny classifier: two coordinates → eight tanh neurons → one probability.
// Seeds make restarts repeatable, so experiments can be compared.
export type Sample = { x: number; y: number; label: 0 | 1 };
export const patterns = ["Moons", "Rings", "XOR"] as const;
export type Pattern = (typeof patterns)[number];
function random(seed: number) {
  return () => {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  };
}
export function dataset(pattern: Pattern): Sample[] {
  const rand = random(42);
  return Array.from({ length: 64 }, (_, i) => {
    const label = (i % 2) as 0 | 1;
    const angle = (Math.floor(i / 2) * Math.PI) / 31;
    const jitter = () => 0.075 * (rand() - 0.5);
    if (pattern === "Moons") {
      const x = Math.cos(angle) - 0.5,
        y = Math.sin(angle) - 0.26;
      return {
        x: (label ? -x : x) * 0.55 + jitter(),
        y: (label ? -y : y) + jitter(),
        label,
      };
    }
    if (pattern === "Rings") {
      const r = (label ? 0.76 : 0.3) + jitter();
      return {
        x: r * Math.cos(2 * angle) + jitter(),
        y: r * Math.sin(2 * angle) + jitter(),
        label,
      };
    }
    const sign = i % 4 < 2 ? 1 : -1;
    return {
      x: sign * (0.19 + 0.65 * rand()),
      y: sign * (label ? 1 : -1) * (0.19 + 0.65 * rand()),
      label,
    };
  });
}
export function createModel() {
  const rand = random(127);
  const w = Float64Array.from({ length: 33 }, () => rand() * 2 - 1);
  const hidden = new Float64Array(8),
    gradient = new Float64Array(w.length);
  const mean = gradient.slice(),
    variance = gradient.slice();
  let epoch = 0;
  function predict(x: number, y: number) {
    let z = w[32];
    for (let i = 0; i < 8; i++) {
      const k = i * 4;
      hidden[i] = Math.tanh(x * w[k] + y * w[k + 1] + w[k + 2]);
      z += w[k + 3] * hidden[i];
    }
    return 1 / (1 + Math.exp(-z));
  }
  function step(points: Sample[]) {
    gradient.fill(0);
    for (const { x, y, label } of points) {
      // Binary cross-entropy through sigmoid has derivative p - label.
      const delta = (predict(x, y) - label) / points.length;
      gradient[32] += delta;
      for (let i = 0; i < 8; i++) {
        const k = 4 * i,
          h = hidden[i];
        const back = delta * w[k + 3] * (1 - h * h);
        gradient[k] += back * x;
        gradient[k + 1] += back * y;
        gradient[k + 2] += back;
        gradient[k + 3] += delta * h;
      }
    }
    epoch++;
    // Adam updates, with bias correction for the early steps.
    const scale = (0.045 * Math.sqrt(1 - 0.999 ** epoch)) / (1 - 0.9 ** epoch);
    for (let i = 0; i < w.length; i++) {
      const g = gradient[i];
      mean[i] = 0.9 * mean[i] + 0.1 * g;
      variance[i] = 0.999 * variance[i] + 0.001 * g * g;
      w[i] -= (scale * mean[i]) / (Math.sqrt(variance[i]) + 1e-8);
    }
  }
  function measure(points: Sample[]) {
    let loss = 0,
      correct = 0;
    for (const { x, y, label } of points) {
      const p = predict(x, y);
      loss -= Math.log(Math.max(1e-12, label ? p : 1 - p));
      if (Number(p >= 0.5) === label) correct++;
    }
    return { epoch, loss: loss / points.length, correct };
  }
  return { predict, step, measure };
}
