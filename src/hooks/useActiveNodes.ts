import { useMemo } from "react";
import { projects } from "../data/projects";
import { graph } from "../lib/graph";
import { skills } from "../data/skills";
import { education } from "../data/education";

import { profile } from "../data/profile";

function normalize(text: string) {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}

// Only direct matches belong in search results. Neighbours help explain
// those matches visually without being mistaken for additional hits.
export function activate(input: string) {
  const q = normalize(input)
    .replace(/^(projects?|skills?) (using |with )?/, "")
    .replace(/ (projects?|skills?)$/, "");
  const active = new Set<string>();
  const direct = new Set<string>();
  const matches = (...terms: string[]) =>
    !!q && terms.some((t) => normalize(t).includes(q));
  const groups = skills.filter((s) => matches(s.title));
  const hits = projects.filter(
    (p) =>
      !input.trim() ||
      matches(
        p.title,
        p.shortTitle ?? "",
        p.tagline,
        p.description,
        p.approach,
        p.category,
        ...p.stack,
        ...(p.keywords ?? []),
      ) ||
      groups.some((g) => p.skillIds.includes(g.id)),
  );
  for (const p of hits) {
    direct.add(p.id);
    p.skillIds.forEach((id) => active.add(id));
    if (p.experienceId) active.add(p.experienceId);
  }
  for (const s of skills) if (matches(...s.items)) direct.add(s.id);
  for (const n of graph.nodes)
    if (matches(n.title, n.kind, n.kind + "s")) direct.add(n.id);

  if (
    matches(
      education.college,
      education.degree,
      education.school,
      ...education.certificates.map((c) => c[0]),
      "certificates",
      "IEM",
    )
  )
    direct.add("degree");
  if (matches(profile.location, profile.spoken, "about")) direct.add("me");
  for (const id of direct) active.add(id);
  if (hits.length) active.add("me");
  const results = [...direct]
    .map((id) => graph.byId.get(id)!)
    .sort(
      (a, b) =>
        Number(normalize(b.title) === q) - Number(normalize(a.title) === q),
    );
  return {
    active: input.trim() ? active : null,
    results,
    projects: hits,
    experiences: graph.nodes.filter(
      (n) => n.kind === "Experience" && active.has(n.id),
    ).length,
  };
}
export function useActiveNodes(q: string) {
  return useMemo(() => activate(q), [q]);
}
