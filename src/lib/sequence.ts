// One scroll unit per project. Both manual scrolling and playback use this ruler.
export const projectUnit = (height: number) => Math.max(420, height * 1.62);
export const firstStop = 1.12;
function ease(value: number) {
  const x = Math.max(0, Math.min(1, value));
  return x * x * (3 - 2 * x);
}

// Unwind the camera's slow approach so the image keeps growing near the stop.
export function revealAt(offset: number) {
  return ease(1 - Math.pow(Math.max(0, -offset - 0.002) / 0.108, 0.55));
}
export function releaseAt(offset: number) {
  return ease((offset - 0.012) / 0.178);
}
export function projectPosition(progress: number, count: number) {
  // Carry the camera through the sphere and past the last symbol. Match
  // the speed of the regular route exactly at the first half-step.
  const path = Math.min(count - 1 + 0.43, progress - firstStop);
  if (path < -0.5) return -0.5 + 0.32 * Math.tanh(((path + 0.5) * 1.91) / 0.32);
  return path - (0.91 * Math.sin(2 * Math.PI * path)) / (2 * Math.PI);
}
