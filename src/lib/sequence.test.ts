import { expect, it } from "vitest";
import { firstStop, projectPosition, revealAt, releaseAt } from "./sequence";

it.each([0, 1, 2, 3])(
  "holds symbol %i before revealing its screenshot",
  (i) => {
    const offset = (delta: number) =>
      projectPosition(firstStop + i + delta, 4) - i;
    expect(offset(-0.28)).toBeGreaterThan(-0.16);
    expect(revealAt(offset(-0.28))).toBe(0);
    expect(revealAt(offset(-0.16))).toBeGreaterThan(0);
    expect(revealAt(offset(-0.16))).toBeLessThan(1);
    expect(revealAt(offset(0))).toBe(1);
    expect(revealAt(offset(-0.07))).toBeGreaterThan(revealAt(offset(-0.16)));
    expect(releaseAt(offset(0))).toBe(0);
    expect(releaseAt(offset(0.24))).toBeGreaterThan(0);
    expect(releaseAt(offset(0.24))).toBeLessThan(1);
    expect(releaseAt(offset(0.34))).toBe(1);
  },
);

it("travels through both ends of the project route without stopping at the boundaries", () => {
  const at = (p: number) => projectPosition(p, 4);
  const join = firstStop - 0.5;
  expect(at(0.48)).toBeLessThan(at(join));
  expect(at(join + 0.001) - at(join)).toBeCloseTo(
    at(join) - at(join - 0.001),
    5,
  );
  expect(at(4.55)).toBeGreaterThan(3.27);
  expect(at(4.55)).toBeLessThan(3.5);
});
