import { profile } from "../data/profile";
import { projects } from "../data/projects";
import { skills } from "../data/skills";
import { experience } from "../data/experience";
import { Content } from "./DetailPanel";
import { ContactPanel } from "./ContactPanel";
export function ListView() {
  return (
    <main className="linear">
      <h1>{profile.name}</h1>
      <h2>About</h2>
      <Content id="me" />
      <h2>Skills</h2>
      {skills.map((s) => (
        <p key={s.id}>
          <strong>{s.title} </strong> · {s.items.join(", ")}
        </p>
      ))}
      <h2>Projects</h2>
      {projects.map((p) => (
        <article key={p.id}>
          <h3>{p.title}</h3>
          <Content id={p.id} />
        </article>
      ))}
      <h2>Experience</h2>
      {experience.map((e) => (
        <div key={e.id}>
          <h3>{e.title}</h3>
          <Content id={e.id} />
        </div>
      ))}
      <h2>Education</h2>
      <Content id="degree" />
      <h2>Contact</h2>
      <ContactPanel />
    </main>
  );
}
