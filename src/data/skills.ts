export interface Skill {
  id: string;
  title: string;
  items: string[];
}
export const skills: Skill[] = [
  {
    id: "lang",
    title: "Languages",
    items: ["Python", "Java", "C", "JavaScript", "TypeScript"],
  },
  {
    id: "ml",
    title: "ML / AI",
    items: [
      "Machine learning",
      "PyTorch",
      "OpenCV",
      "MobileNetV2",
      "Sentence Transformers",
      "Computer vision",
      "NLP",
    ],
  },
  {
    id: "web",
    title: "Web",
    items: [
      "React",
      "Next.js",
      "FastAPI",
      "Flask",
      "HTML",
      "CSS",
      "Express",
      "Node.js",
      "Backend",
    ],
  },
  {
    id: "db",
    title: "Databases",
    items: [
      "Database management systems",
      "FAISS vector search",
      "MySQL",
      "PostgreSQL",
      "MongoDB",
      "Supabase",
    ],
  },
  {
    id: "tools",
    title: "Tools",
    items: [
      "Git",
      "GitHub",
      "Hugging Face",
      "Docker",
      "Linux",
      "Scapy",
      "Vite",
      "VS Code",
    ],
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
