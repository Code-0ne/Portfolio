import { Certificates } from "./Certificates";
import { Guestbook } from "./Guestbook";
import { profile } from "../data/profile";
import { ContactPanel } from "./ContactPanel";
export function About() {
  return (
    <>
      <section id="about" className="chapter about">
        <div>
          <div className="eyebrow">03 / About</div>
          <h2>Behind the map</h2>
          <p>
            I’m a {profile.year.toLowerCase().replace(" ", "-")} computer
            science student at the {profile.college}. I like working on the
            pieces between a model and the person using it, from a leaf photo in
            a web app to a search engine that runs offline.
          </p>
          <p>{profile.community}</p>
          <p>
            {profile.location} · {profile.spoken}
          </p>
        </div>
        <div>
          <div className="eyebrow">Certifications</div>
          <Certificates />
        </div>
      </section>
      <section id="contact" className="chapter reach">
        <div className="eyebrow">04 / Contact</div>
        <h2>
          Get in touch<span>.</span>
        </h2>
        <ContactPanel />
      </section>
      <Guestbook />
    </>
  );
}
