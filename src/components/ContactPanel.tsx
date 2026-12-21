import { useState } from "react";
import { contacts } from "../lib/graph";
import { ArrowUpRight, Copy, Download } from "lucide-react";
import { profile } from "../data/profile";

export function ContactPanel({ id }: { id?: string }) {
  const [message, setMessage] = useState("");
  const email = profile.links.Email.slice(7);
  async function copy() {
    try {
      await navigator.clipboard.writeText(email);
      setMessage("Email address copied");
    } catch {
      setMessage("Select and copy the email address above.");
    }
  }
  return (
    <>
      <div className="contacts">
        {contacts
          .filter((c) => !id || c.id === id)
          .map((c) => (
            <a
              key={c.id}
              href={c.url}
              download={c.id === "resume" ? "resume.pdf" : undefined}
            >
              {c.id === "email" ? email : c.title}
              {c.id === "resume" ? <Download /> : <ArrowUpRight />}
            </a>
          ))}
        {(!id || id === "email") && (
          <button type="button" onClick={copy}>
            <Copy />
            Copy email
          </button>
        )}
      </div>
      <div role="status">{message}</div>
    </>
  );
}
