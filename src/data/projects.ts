export const categories = [
  "Full-stack",
  "Systems & DSA",
  "ML & Data",
  "Hackathon",
] as const;
export interface Project {
  shortTitle?: string;
  skillIds: string[];
  experienceId?: string;
  keywords?: string[];
  category: (typeof categories)[number];
  year: number | null;
  id: string;
  title: string;
  tagline: string;
  description: string;
  problem: string;
  approach: string;
  stack: string[];
  role: string;
  outcome: string;
  demoUrl: string;
  repoUrl: string;
}
export const projects: Project[] = [
  {
    category: "Full-stack",
    year: null,
    id: "agroscan",
    skillIds: ["lang", "ml", "web", "tools"],
    experienceId: "applied",
    keywords: [
      "computer vision",
      "machine learning",
      "backend",
      "image classification",
    ],
    title: "AgroScan",
    tagline: "Crop disease detection from leaf photos",
    description:
      "A responsive web app that connects a leaf photo to a disease prediction.",
    problem:
      "A disease label alone gives a grower little guidance on what to do next.",
    approach:
      "I fine-tuned MobileNetV2 and connected a FastAPI inference service to a React interface.",
    stack: [
      "Python",
      "PyTorch",
      "MobileNetV2",
      "FastAPI",
      "React",
      "Hugging Face",
    ],
    role: "Model training, API integration and frontend development",
    outcome:
      "The app returns a prediction alongside treatment recommendations and weather insights.",
    demoUrl: "",
    repoUrl: "",
  },
  {
    category: "ML & Data",
    year: null,
    id: "cognihire",
    skillIds: ["lang", "ml", "web", "db", "tools", "cs"],
    experienceId: "applied",
    keywords: ["machine learning", "NLP", "backend", "embeddings"],
    title: "CogniHire",
    tagline: "Candidate ranking with semantic search",
    description: "A talent discovery engine designed for offline inference.",
    problem:
      "Candidate ranking needed to run without a GPU or an online inference service.",
    approach:
      "I built a multi-stage pipeline with sentence embeddings and FAISS vector search, then packaged it in Docker.",
    stack: ["Python", "FastAPI", "FAISS", "Sentence Transformers", "Docker"],
    role: "Ranking pipeline, CPU optimization and packaging",
    outcome:
      "The ranking system runs offline on CPU and can be deployed from a container.",
    demoUrl: "",
    repoUrl: "",
  },
  {
    category: "Systems & DSA",
    year: null,
    id: "dns",
    shortTitle: "DNS Assessment",
    skillIds: ["lang", "tools", "cs"],
    experienceId: "security",
    keywords: ["cybersecurity"],
    title: "Authorised DNS Resolver Exposure Assessment",
    tagline: "Security checks for DNS infrastructure",
    description:
      "A Python assessment tool for authorised reviews of resolver configurations.",
    problem: "Publicly exposed resolvers can allow unintended access.",
    approach:
      "I automated checks for open recursion, unauthorised access and potential amplification risks.",
    stack: ["Python", "DNS", "Networking", "Linux", "Scapy"],
    role: "Security assessment tooling and automated checks",
    outcome:
      "The tool identifies exposed resolvers and flags configuration issues for review.",
    demoUrl: "",
    repoUrl: "",
  },
];
