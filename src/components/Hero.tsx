import { ArrowDownRight, ArrowUpRight, Network } from "lucide-react";
import { profile } from "../data/profile";
import type { Theme } from "../themes";
import { Sculpture } from "./Sculpture";
export function Hero({
  children,
  theme,
  open,

  covered,
}: {
  children: React.ReactNode;
  theme: Theme;
  open: (id: string) => void;

  covered: boolean;
}) {
  const [first, ...last] = profile.name.split(" ");
  return (
    <section className="stage" aria-label="Introduction">
      <canvas className="opening" hidden aria-hidden="true" />
      <div className="lead">
        <div className="introRole">
          {profile.year.replace(" ", "-")} CSE student · {profile.shortCollege}
        </div>
        <h1 className="ts-title">
          {first} <span>{last.join(" ")}</span>
        </h1>
        <p>{profile.bio}</p>
        <div className="launch">
          <a className="primary ts-button" href="#project-story">
            Explore projects <ArrowDownRight />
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
      <Sculpture open={open} theme={theme} covered={covered}>
        {children}
      </Sculpture>
    </section>
  );
}
