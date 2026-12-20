import {
  CodeXml,
  BrainCircuit,
  Monitor,
  Database,
  Wrench,
  Cpu,
  Leaf,
  Users,
  ShieldCheck,
  GraduationCap,
  Mail,
  FileText,
  Network,
  Layers,
  Link,
  Briefcase,
} from "lucide-react";
import type { Point } from "../lib/layout";
import { graph, type Vertex } from "../lib/graph";
const icons: Record<string, typeof Link> = {
  lang: CodeXml,
  ml: BrainCircuit,
  web: Monitor,
  db: Database,
  tools: Wrench,
  cs: Cpu,
  agroscan: Leaf,
  cognihire: Users,
  dns: ShieldCheck,
  degree: GraduationCap,
  email: Mail,
  resume: FileText,
  applied: Network,
  security: ShieldCheck,
};
export type Open = (id: string) => void;
export function Node({
  node: n,
  point,
  lit,
  open,
  highlight,
}: {
  node: Vertex;
  point: Point;
  lit: boolean | null;
  open: Open;
  highlight: (id: string | null) => void;
}) {
  const Icon =
    icons[n.id] ?? (n.layer === 4 ? Link : n.layer === 3 ? Briefcase : Layers);
  return (
    <button
      data-node={n.id}
      className={
        "node l" + n.layer + (lit === false ? " faded" : lit ? " active" : "")
      }
      style={{ left: point.x, top: point.y }}
      aria-label={
        n.kind +
        ": " +
        n.title +
        ", " +
        graph.neighbors.get(n.id)!.length +
        " connections" +
        (lit ? " active" : "")
      }
      aria-haspopup="dialog"
      onMouseEnter={() => highlight(n.id)}
      onMouseLeave={() => highlight(null)}
      onFocus={() => highlight(n.id)}
      onBlur={() => highlight(null)}
      onClick={() => open(n.id)}
    >
      <span className="orb" aria-hidden="true">
        {!["me", "linkedin", "github"].includes(n.id) && <Icon />}
      </span>
      <span className="caption">{n.title}</span>
    </button>
  );
}
