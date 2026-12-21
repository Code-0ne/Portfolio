import { it, expect } from "vitest";
import { createModel, dataset, patterns } from "./lab";
for (const shape of patterns)
  it("learns " + shape + " from a reproducible start", () => {
    const points = dataset(shape),
      net = createModel();
    const initial = net.measure(points);
    expect(createModel().measure(points)).toEqual(initial);
    for (let i = 0; i < 240; i++) net.step(points);
    const final = net.measure(points);
    expect(final.epoch).toBe(240);
    expect(final.loss).toBeLessThan(initial.loss * 0.15);
    expect(final.correct).toBeGreaterThanOrEqual(62);
  });
