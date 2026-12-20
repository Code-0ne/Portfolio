import { contacts } from "../lib/graph";
import { ArrowUpRight } from "lucide-react";
export function ContactPanel({ id }: { id?: string }) {
  return (
    <div className="contacts">
      {contacts
        .filter((c) => !id || c.id === id)
        .map((c) => (
          <a
            key={c.id}
            href={c.url}
            download={c.id === "resume" ? "resume.pdf" : undefined}
          >
            {c.id === "email" ? c.url?.slice(7) : c.title}
            <ArrowUpRight />
          </a>
        ))}
    </div>
  );
}
