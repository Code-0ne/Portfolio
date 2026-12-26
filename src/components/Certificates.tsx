import { useState } from "react";
import { ArrowUpRight, ChevronDown } from "lucide-react";
import { education } from "../data/education";
const subjects = [
  "Data analytics & visualisation",
  "Programming & databases",
  "Machine learning",
];
export function Certificates() {
  const [expanded, set] = useState(0);
  return (
    <div className="subjects">
      {subjects.map((name, i) => {
        const group = education.certificates.filter(
          ([title]) =>
            (/analytics|visualisation/i.test(title)
              ? 0
              : /machine learning/i.test(title)
                ? 2
                : 1) === i,
        );
        return (
          <div key={name}>
            <button
              aria-expanded={i === expanded}
              onClick={() => set(expanded === i ? -1 : i)}
            >
              {name}
              <small>{group.length}</small>
              <ChevronDown size={16} />
            </button>
            {expanded === i &&
              group.map(([title, url]) => (
                <a
                  key={url}
                  className="certificate"
                  href={url}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  {title}
                  <ArrowUpRight size={15} aria-hidden="true" />
                </a>
              ))}
          </div>
        );
      })}
    </div>
  );
}
