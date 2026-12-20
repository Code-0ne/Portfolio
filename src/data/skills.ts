export interface Skill {
  id: string;
  title: string;
  items: string[];
}
export const skills: Skill[] = [
  { id: "lang", title: "Languages", items: ["Python", "Java"] },
  {
    id: "ml",
    title: "ML / AI",
    items: [
      "Machine learning",
      "PyTorch",
      "MobileNetV2",
      "Sentence Transformers",
      "Computer vision",
      "NLP",
    ],
  },
  { id: "web", title: "Web", items: ["React", "FastAPI", "Flask", "Backend"] },
  {
    id: "db",
    title: "Databases",
    items: ["Database management systems", "FAISS vector search"],
  },
  {
    id: "tools",
    title: "Tools",
    items: ["Git", "GitHub", "Hugging Face", "Docker", "Linux", "Scapy"],
  },
  {
    id: "cs",
    title: "CS Fundamentals",
    items: [
      "Data structures and algorithms",
      "Object-oriented programming",
      "Networking",
    ],
  },
];
