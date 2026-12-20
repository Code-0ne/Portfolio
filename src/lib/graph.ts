import { profile, resume } from "../data/profile";
import { skills, type Skill } from "../data/skills";
import { projects, type Project } from "../data/projects";
import { experience, type Experience } from "../data/experience";
export const layers = [
  ["About", "Input layer"],
  ["Skills", "Hidden layer 1"],
  ["Projects", "Hidden layer 2"],
  ["Experience & education", "Hidden layer 3"],
  ["Contact", "Output layer"],
];
export type Vertex = {
  id: string;
  title: string;
  layer: number;
  kind:
    "Profile" | "Skill" | "Project" | "Experience" | "Education" | "Contact";
  url?: string;
};
export const contacts: Vertex[] = Object.entries({
  ...profile.links,
  Resume: resume,
})
  .filter(([, url]) => url)
  .map(([title, url]) => ({
    id: title.toLowerCase(),
    title,
    url,
    layer: 4,
    kind: "Contact",
  }));
export function buildGraph(
  ps: Project[] = projects,
  ss: Skill[] = skills,
  es: Experience[] = experience,
) {
  const nodes: Vertex[] = [
    { id: "me", title: profile.name, layer: 0, kind: "Profile" },
  ];
  const edges: { from: string; to: string }[] = [];
  const add = (from: string, to: string) => edges.push({ from, to });
  for (const s of ss) {
    nodes.push({ id: s.id, title: s.title, layer: 1, kind: "Skill" });
    add("me", s.id);
  }
  for (const p of ps) {
    nodes.push({
      id: p.id,
      title: p.shortTitle ?? p.title,
      layer: 2,
      kind: "Project",
    });
    for (const skill of new Set(p.skillIds)) add(skill, p.id);
    if (p.experienceId) add(p.id, p.experienceId);
  }
  for (const e of es)
    nodes.push({ id: e.id, title: e.title, layer: 3, kind: "Experience" });
  nodes.push({
    id: "degree",
    title: "B.Tech CSE",
    layer: 3,
    kind: "Education",
  });
  // Education is a parallel branch. Do not imply that any project was a course assignment.
  for (const s of ss.filter((s) => ["db", "cs"].includes(s.id)))
    add(s.id, "degree");
  for (const n of nodes.filter((n) => n.layer === 3))
    for (const c of contacts) add(n.id, c.id);
  nodes.push(...contacts);
  const byId = new Map(nodes.map((n) => [n.id, n]));
  if (byId.size !== nodes.length) throw Error("Duplicate node id");
  const neighbors = new Map(nodes.map((n) => [n.id, [] as string[]]));
  for (const { from, to } of edges) {
    if (
      !byId.has(from) ||
      !byId.has(to) ||
      byId.get(from)!.layer >= byId.get(to)!.layer
    )
      throw Error("Invalid connection " + from + " → " + to);
    neighbors.get(from)!.push(to);
    neighbors.get(to)!.push(from);
  }
  return { nodes, edges, byId, neighbors };
}
export const graph = buildGraph();
export function related(id: string) {
  const n = graph.byId.get(id)!;
  return projects.filter(
    (p) =>
      n.layer === 0 ||
      n.layer === 4 ||
      p.id === id ||
      p.skillIds.includes(id) ||
      p.experienceId === id ||
      (id === "degree" &&
        p.skillIds.some((s) => graph.neighbors.get(id)!.includes(s))),
  );
}
