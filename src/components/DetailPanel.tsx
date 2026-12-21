import { Certificates } from "./Certificates";
import { useEffect } from "react";
import { useAnimate } from "framer-motion/mini";
import { X, Download } from "lucide-react";
import { profile, resume } from "../data/profile";
import { projects } from "../data/projects";
import { education } from "../data/education";
import { experience } from "../data/experience";
import { skills } from "../data/skills";
import { graph, related } from "../lib/graph";
import { useKeyboardNav } from "../hooks/useKeyboardNav";
import { useReducedMotion } from "../hooks/useReducedMotion";
import { ContactPanel } from "./ContactPanel";
export function Tags({ items }: { items: string[] }) {
  return (
    <div className="tags">
      {items.map((t) => (
        <span key={t}>{t}</span>
      ))}
    </div>
  );
}
export function Content({ id }: { id: string }) {
  const p = projects.find((p) => p.id === id),
    s = skills.find((s) => s.id === id),
    e = experience.find((e) => e.id === id);
  if (p)
    return (
      <>
        {p.screenshot && (
          <img
            className="projectShot"
            src={p.screenshot}
            alt={p.title + " interface"}
            loading="lazy"
          />
        )}
        <p>{p.description}</p>
        {p.year && <p>{p.year}</p>}
        <h3>Problem</h3>
        <p>{p.problem}</p>
        <h3>Approach</h3>
        <p>{p.approach}</p>
        <h3>Tech stack</h3>
        <Tags items={p.stack} />
        <h3>My role</h3>
        {p.role.split("\n\n").map((text) => (
          <p key={text}>{text}</p>
        ))}
        <h3>Outcome</h3>
        <p>{p.outcome}</p>
        {p.demoUrl && <a href={p.demoUrl}>Live demo ↗</a>}{" "}
        {p.repoUrl && <a href={p.repoUrl}>View on GitHub ↗</a>}
      </>
    );
  if (s) return <Tags items={s.items} />;
  if (e) return <p>{e.detail}</p>;
  if (id === "me")
    return (
      <>
        <p>
          {profile.role} · {profile.year} · {profile.college}
        </p>
        <p>{profile.location}</p>
        <p>{profile.bio}</p>
        <p>{profile.community}</p>
        <p>Spoken languages: {profile.spoken}</p>
        <Tags
          items={[
            projects.length + " projects",
            skills.length + " skill groups",
            education.certificates.length + " certificates",
          ]}
        />
      </>
    );
  if (id === "degree")
    return (
      <>
        <p>{education.degree}</p>
        <p>
          {education.college} · {education.period}
        </p>
        {education.cgpa && <p>CGPA {education.cgpa}</p>}
        <Tags items={education.coursework} />
        <p>{education.school}</p>
        <h3>Certificates</h3>
        <Certificates />
      </>
    );
  return <ContactPanel id={id} />;
}
export function DetailPanel({
  id,
  open,
  close,
}: {
  id: string;
  open: (id: string) => void;
  close: () => void;
}) {
  const { dialog, key } = useKeyboardNav(id, open);
  const [scope, animate] = useAnimate(),
    reduced = useReducedMotion();
  useEffect(() => {
    if (!reduced)
      animate(
        scope.current,
        { transform: ["translateX(40px)", "translateX(0)"], opacity: [0, 1] },
        { duration: 0.19 },
      );
  }, [animate, reduced, scope]);
  const node = graph.byId.get(id)!;
  const connected = graph.neighbors
    .get(id)!
    .filter((n) => graph.byId.get(n)!.layer !== 2);
  const groups: [string, string[]][] = [
    [
      node.layer === 2 ? "Connected skills" : "Connections",
      connected.filter(
        (n) => node.layer !== 2 || graph.byId.get(n)!.layer === 1,
      ),
    ],
    [
      "Experience",
      node.layer === 2
        ? connected.filter((n) => graph.byId.get(n)!.layer === 3)
        : [],
    ],
    ["Related projects", node.layer === 2 ? [] : related(id).map((p) => p.id)],
  ];
  return (
    <dialog
      ref={dialog}
      aria-labelledby="detail"
      onKeyDown={key}
      onClose={close}
      onClick={(e) => {
        if (e.target === dialog.current) dialog.current.close();
      }}
    >
      <article ref={scope} className={"l" + node.layer}>
        <div className="panelBar flex items-center justify-between">
          <small>{node.kind}</small>
          <a href={resume} className="ml-auto mr-4" download="resume.pdf">
            <Download /> Resume
          </a>
          <button
            aria-label="Close details"
            onClick={() => dialog.current?.close()}
          >
            <X />
          </button>
        </div>
        <h2 id="detail">
          {projects.find((p) => p.id === id)?.title ?? node.title}
        </h2>
        <Content id={id} />
        {groups.map(
          ([label, ids]) =>
            ids.length > 0 && (
              <div key={label}>
                <h3>{label}</h3>
                <div className="tags">
                  {ids.map((n) => (
                    <button key={n} data-related onClick={() => open(n)}>
                      {graph.byId.get(n)!.title} ↗
                    </button>
                  ))}
                </div>
              </div>
            ),
        )}
        <p className="hint">← → follow edges · ↑ ↓ browse links · Esc close</p>
      </article>
    </dialog>
  );
}
