import { Certificates } from "./Certificates";
import { Guestbook } from "./Guestbook";
import { profile } from "../data/profile";
import { ContactPanel } from "./ContactPanel";
export function About() {
  return (
    <>
      <div className="afterRoute">
        <canvas aria-hidden="true" />
        <section className="chapter about">
          <div>
            <span className="sectionSignal">About me</span>
            <h2>Anushka Ghosh</h2>
            <p>
              I’m a {profile.year.toLowerCase().replace(" ", "-")} computer
              science student at the {profile.college}. I’m interested in how
              people use machine learning, from a farmer checking a leaf photo
              to a recruiter exploring search results.
            </p>
            <p>
              {profile.location} · {profile.spoken}
            </p>
          </div>
          <div>
            <h3>Certifications</h3>
            <Certificates />
          </div>
        </section>
        <section className="chapter reach">
          <h2>
            Get in touch<span>.</span>
          </h2>
          <ContactPanel />
        </section>
        <Guestbook embedded />
      </div>
      <nav className="routeLinks" aria-label="Journey stops">
        {["Network", "About", "Contact", "Guestbook"].map((label) => (
          <a key={label} href={"#" + label.toLowerCase()}>
            {label}
          </a>
        ))}
        <a href="#top" aria-label="Back to top">
          ↑
        </a>
      </nav>
    </>
  );
}
