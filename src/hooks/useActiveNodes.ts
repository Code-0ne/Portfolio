import { useMemo } from "react";
import { projects } from "../data/projects";
import { graph } from "../lib/graph";
import { skills } from "../data/skills";
// Match concrete tools directly. A React query should not match every Web project.
export function activate(input: string) {
  const q = input.trim().toLowerCase();
  const active = new Set<string>();
  const groups = skills.filter(
    (s) => s.title.toLowerCase().includes(q) || (q === "ml" && s.id === "ml"),
  );
  const matches = projects.filter(
    (p) =>
      [
        p.title,
        p.shortTitle ?? p.title,
        p.tagline,
        p.description,
        p.approach,
        p.category,
        ...p.stack,
        ...(p.keywords ?? []),
      ].some((v) => v.toLowerCase().includes(q)) ||
      groups.some((g) => p.skillIds.includes(g.id)),
  );
  for (const p of matches) {
    active.add(p.id);
    p.skillIds.forEach((id) => active.add(id));
    if (p.experienceId) active.add(p.experienceId);
  }
  for (const s of skills)
    if (s.items.some((v) => v.toLowerCase().includes(q))) active.add(s.id);
  for (const n of graph.nodes)
    if (n.title.toLowerCase().includes(q)) active.add(n.id);
  if (matches.length) active.add("me");
  return {
    active: q ? active : null,
    projects: matches,
    experiences: graph.nodes.filter(
      (n) => n.kind === "Experience" && active.has(n.id),
    ).length,
  };
}
export function useActiveNodes(query: string) {
  return useMemo(() => activate(query), [query]);
}
