import { ArrowUpRight } from "lucide-react";
import { education } from "../data/education";

export function Certificates() {
  return education.certificates.map(([title, url]) => (
    <a className="certificate" key={url} href={url} target="_blank" rel="noopener noreferrer">
      {title} <ArrowUpRight size={16} aria-hidden="true" />
    </a>
  ));
}
