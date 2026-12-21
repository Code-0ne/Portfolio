import { activate } from "../hooks/useActiveNodes";
import { projects } from "../data/projects";
import { skills } from "../data/skills";
import { profile } from "../data/profile";
import { experience } from "../data/experience";
import { contacts } from "./graph";
export const suggestions = [
  "What projects use Python?",
  "What are your ML skills?",
  "Are you open to internships?",
  "How can I contact you?",
];
export function answerQuestion(query: string): { text: string; ids: string[] } {
  const q = query.trim().toLowerCase();

  if (/internship|available|availability|open to|hiring/.test(q))
    return {
      text: "Availability isn’t listed. Please email Anushka to ask.",
      ids: ["email"],
    };
  if (/contact|email|github|linkedin|reach/.test(q))
    return {
      text:
        "Email " +
        profile.links.Email.slice(7) +
        " or choose a contact method.",
      ids: contacts.map((c) => c.id),
    };
  if (/resume|résumé|\bcv\b/.test(q))
    return { text: "Download the CV using Resume.", ids: ["resume"] };
  if (/college|education|degree|study/.test(q))
    return { text: profile.degree + " at " + profile.college, ids: ["degree"] };
  if (/experience/.test(q))
    return {
      text: experience.map((e) => e.detail).join(" "),
      ids: experience.map((e) => e.id),
    };
  if (/skills?|technologies/.test(q) && !q.includes("project")) {
    const groups = skills.filter(
      (s) =>
        q.includes(s.title.toLowerCase()) ||
        (s.id === "ml" && /\b(ml|ai)\b|machine learning/.test(q)),
    );
    return {
      text: groups.length
        ? groups.map((s) => s.items.join(", ")).join(". ")
        : skills.map((s) => s.title).join(", "),
      ids: (groups.length ? groups : skills).map((s) => s.id),
    };
  }
  const terms = [
    ...new Set([
      ...projects.flatMap((p) => [
        p.title,
        p.id,
        p.shortTitle ?? p.title,
        ...p.stack,
        ...(p.keywords ?? []),
      ]),
      ...skills.flatMap((s) => [s.title, ...s.items]),
      "ml",
      "hackathon",
    ]),
  ].sort((a, b) => b.length - a.length);
  const term = terms.find((t) =>
    (" " + q.replace(/[?!,]/g, " ") + " ").includes(
      " " + t.toLowerCase() + " ",
    ),
  );
  if (term || /projects?/.test(q)) {
    if (!term && /\b(use|using|with)\b/.test(q))
      return {
        text: "I couldn’t find that technology in the listed projects.",
        ids: [],
      };
    const found = activate(term ?? "").projects;
    return {
      text:
        found.map((p) => p.title + " — " + p.tagline).join(". ") ||
        "No matching projects are listed.",
      ids: found.map((p) => p.id),
    };
  }
  return {
    text: "I can answer questions about my projects, skills, experience and contact info.",
    ids: [],
  };
}
