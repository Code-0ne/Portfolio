import { profile as p, resume } from "../data/profile";
import { ArrowDown, ArrowUpRight } from "lucide-react";
export function Hero() {
  return (
    <div className="hero">
      <h1>
        {p.name}
        <span>.</span>
      </h1>
      <p>
        {p.year.replace(" ", "-")} B.Tech CSE student <b>·</b> {p.shortCollege}
      </p>
      <div className="flex gap-5">
        <a
          href="#network"
          onClick={() =>
            document
              .querySelector<HTMLButtonElement>('[data-node="me"]')
              ?.focus({ preventScroll: true })
          }
        >
          Explore network <ArrowDown />
        </a>
        <a download="resume.pdf" href={resume}>
          Resume <ArrowUpRight />
        </a>
      </div>
    </div>
  );
}
