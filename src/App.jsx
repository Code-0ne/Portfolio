const projects = [
  "AgroScan",
  "CogniHire",
  "Authorised DNS Resolver Exposure Assessment",
];

export default function App() {
  return (
    <main className="page">
      <div className="content">
        <header className="intro">
          <span className="accent-bar" aria-hidden="true" />
          <h1>Anushka Ghosh</h1>
          <p className="tagline">Computer Science Engineering Student</p>
        </header>

        <section className="projects-section" aria-labelledby="projects-heading">
          <h2 id="projects-heading">Projects</h2>
          <ul className="projects">
            {projects.map((project, index) => (
              <li key={project}>
                <span className="project-index">
                  {String(index + 1).padStart(2, "0")}
                </span>
                <span className="project-name">{project}</span>
                <span className="project-arrow" aria-hidden="true">↗</span>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </main>
  );
}
