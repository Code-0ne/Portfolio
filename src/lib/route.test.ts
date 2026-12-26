import { it, expect } from "vitest";
import { routeTime } from "./route";

it("holds each stop still and allows a continuous reverse journey", () => {
  for (let i = 0; i <= 3; i++) {
    expect(routeTime(i - 0.15)).toBe(i);
    expect(routeTime(i + 0.15)).toBe(i);
  }
  for (let n = 1; n <= 300; n++) {
    const step = routeTime(n / 100) - routeTime((n - 1) / 100);
    expect(step).toBeGreaterThanOrEqual(0);
    expect(step).toBeLessThan(0.023);
  }
});
