import { it, expect } from "vitest";
import { buildGraph, graph } from "./graph";
import { projects } from "../data/projects";
import { activate } from "../hooks/useActiveNodes";
it("builds forward-only connections from project references", () => {
  for (const p of projects)
    expect(graph.neighbors.get(p.id)).toEqual(
      [...p.skillIds, p.experienceId].filter(Boolean),
    );
  for (const e of graph.edges)
    expect(graph.byId.get(e.from)!.layer).toBeLessThan(
      graph.byId.get(e.to)!.layer,
    );
});
it("supports a new project without experience", () =>
  expect(
    buildGraph([
      { ...projects[0], id: "new", experienceId: undefined },
    ]).neighbors.get("new"),
  ).toEqual(projects[0].skillIds));
it("rejects broken references", () =>
  expect(() =>
    buildGraph([{ ...projects[0], skillIds: ["missing"] }]),
  ).toThrow());
it("does not spread React to every web project", () =>
  expect(activate("React").projects.map((p) => p.id)).not.toContain(
    "cognihire",
  ));
it("counts linked experiences only once", () =>
  expect(activate("machine learning").experiences).toBe(
    new Set(
      activate("machine learning")
        .projects.map((p) => p.experienceId)
        .filter(Boolean),
    ).size,
  ));
it("separates direct matches from graph neighbors", () => {
  const result = activate("React");
  expect(result.results.map((n) => n.id)).toEqual([
    "agroscan",
    "admissions",
    "briefready",
    "web",
  ]);
  expect(result.active?.has("lang")).toBe(true);
});
it("supports multiword searches and empty states", () => {
  expect(activate("Python projects").projects.length).toBe(2);
  expect(activate("  ").active).toBeNull();
  expect(activate("xyzzy").results).toHaveLength(0);
});
it("finds education and frontend work", () => {
  expect(activate("IEM").results.map((n) => n.id)).toContain("degree");
  expect(activate("TypeScript").projects.map((p) => p.id)).toContain("briefready");
});
