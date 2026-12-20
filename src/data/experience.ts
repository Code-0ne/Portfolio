export interface Experience {
  id: string;
  title: string;
  detail: string;
}
export const experience: Experience[] = [
  {
    id: "applied",
    title: "Applied ML",
    detail:
      "Project experience in image classification and semantic search. I built web interfaces, served model predictions and optimized inference for CPU-only environments.",
  },
  {
    id: "security",
    title: "Network security",
    detail:
      "I built a Python tool to assess DNS resolver exposure during authorised security reviews, focusing on configuration errors and unintended access.",
  },
];
