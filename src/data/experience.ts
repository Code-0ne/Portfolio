export interface Experience {
  id: string;
  title: string;
  detail: string;
}
export const experience: Experience[] = [
  {
    id: "portal",
    title: "Full-stack development",
    detail:
      "I built the entire IEM Admission Portal, from correction requests to account recovery and deployment.",
  },
  {
    id: "applied",
    title: "Applied ML",
    detail:
      "Project experience in image classification and semantic search. I built web interfaces, served model predictions and optimized inference for CPU-only environments.",
  },
  {
    id: "frontend",
    title: "Frontend development",
    detail:
      "I built the BriefReady interface for reviewing client requests, comparing scope options and exporting a project brief.",
  },
];
