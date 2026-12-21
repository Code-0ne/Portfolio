import { ArrowDownRight, ArrowUpRight, Network } from "lucide-react";
import { profile } from "../data/profile";
import type { Theme } from "../themes";
import { Sculpture } from "./Sculpture";
export function Hero({
  theme,

  covered,
}: {
  theme: Theme;

  covered: boolean;
}) {
  const [first, ...last] = profile.name.split(" ");
  return (
    <section className="stage" aria-label="Introduction">
      <div className="lead">
        <div className="eyebrow">
          <i /> {profile.year.replace(" ", "-")} CSE student ·{" "}
          {profile.shortCollege}
        </div>
        <h1>
          {first}
          <br />
          <span>{last.join(" ")}</span>
        </h1>
        <p>{profile.bio}</p>
        <div className="launch">
          <a className="primary" href="#projects">
            View projects <ArrowDownRight />
          </a>
          <a className="mapLink" href="#network">
            <Network /> Skills map
          </a>
        </div>
        <div className="social">
          {(["GitHub", "LinkedIn", "Email"] as const).map((n) => (
            <a key={n} href={profile.links[n]}>
              {n} <ArrowUpRight />
            </a>
          ))}
        </div>
      </div>
      <Sculpture theme={theme} covered={covered} />
    </section>
  );
}
