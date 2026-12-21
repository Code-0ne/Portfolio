export const categories = [
  "Full-stack",
  "Systems & DSA",
  "ML & Data",
  "Hackathon",
] as const;
export interface Project {
  screenshot?: string;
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
    year: 2026,
    id: "agroscan",
    screenshot: "./screenshots/agroscan.jpg",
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
      "AgroScan pairs leaf photo analysis with treatment guidance and a local weather forecast.",
    problem:
      "A blurry photo or a picture of something other than a leaf can produce a misleading prediction.",
    approach:
      "The FastAPI service checks the image for foliage before running MobileNetV2 trained on PlantVillage. The React interface asks for another photo when confidence is low.",
    stack: [
      "Python",
      "PyTorch",
      "React",
      "MobileNetV2",
      "FastAPI",
      "Hugging Face",
      "Open-Meteo",
    ],
    role: "I integrated image classification with the web interface, treatment lookup and weather guidance.",
    outcome:
      "The model covers 38 healthy and diseased leaf classes. The app uses a three-day Open-Meteo forecast to inform its advice.",
    demoUrl: "",
    repoUrl: "https://github.com/Code-0ne/AgroScan",
  },
  {
    category: "ML & Data",
    year: 2026,
    id: "cognihire",
    screenshot: "./screenshots/cognihire.png",
    skillIds: ["lang", "ml", "db", "tools", "cs"],
    experienceId: "applied",
    keywords: ["machine learning", "NLP", "embeddings", "Redrob", "desktop"],
    title: "CogniHire",
    tagline: "Candidate ranking with semantic search",
    description:
      "A desktop candidate search tool built with Rwitabrato Hanpal for the Redrob Intelligent Candidate Discovery Challenge.",
    problem:
      "Keyword filters miss candidates who describe relevant work in different terms. The challenge also required offline ranking on a CPU.",
    approach:
      "Sentence Transformers and FAISS retrieve similar profiles. Career history and job requirements help narrow the list before a cross-encoder reranks candidates.",
    stack: [
      "Python",
      "FAISS",
      "Sentence Transformers",
      "CustomTkinter",
      "Docker",
    ],
    role: "I improved experience parsing, ranking explanations and the desktop dashboard.",
    outcome:
      "Users can import candidate profiles, inspect the reasoning behind rankings and export the top 100 matches as a CSV.",
    demoUrl: "",
    repoUrl: "https://github.com/Code-0ne/CogniHire",
  },
  {
    id: "admissions",
    screenshot: "./screenshots/admissions.jpg",
    category: "Full-stack",
    year: 2026,
    title: "IEM Admission Portal",
    tagline: "Application reviews and field-level corrections",
    description:
      "A shared admissions system where applicants submit documents and administrators review their applications.",
    problem:
      "When a reviewer requests a correction, applicants need to know exactly which fields to revisit.",
    approach:
      "Reviewers select sections and fields, then add a comment. React highlights those fields for resubmission. The Express API uses Supabase for authentication and MongoDB for uploaded documents.",
    role: "I designed and built the entire admission portal, from the React forms applicants fill out to the dashboard administrators use to review them. I built separate sign-in flows, added password recovery and connected the Express API to Supabase for authentication and MongoDB for document storage.\n\nI also built the correction process on both sides. A reviewer can flag individual fields and explain what needs to change. When the applicant signs back in, the form highlights those fields and lets them resubmit. I configured deployment routing so the interface and API run together on Vercel.",
    outcome:
      "Applicants can correct specific entries and resubmit the form. The payment flow generates a simulated receipt only.",
    stack: ["React", "Express", "Supabase", "MongoDB", "Vite", "Node.js"],
    experienceId: "portal",
    keywords: ["admissions", "web", "backend", "forms", "authentication"],
    skillIds: ["web", "db", "tools"],
    demoUrl: "https://iem-admission-portal-delta.vercel.app",
    repoUrl: "https://github.com/Code-0ne/IEM_Admission_Portal",
  },
  {
    category: "Hackathon",
    year: 2026,
    id: "briefready",
    screenshot: "./screenshots/briefready.png",
    title: "BriefReady",
    tagline: "From client messages to a project brief",
    skillIds: ["lang", "web", "tools"],
    experienceId: "frontend",
    keywords: ["scope", "freelance", "web", "client requests"],
    description:
      "BriefReady helps freelancers turn a rough client request into a brief they can review together before agreeing on a price.",
    problem:
      "A client asks for online booking. Do they want a form that sends an email, or a calendar that reserves a slot in real time? The answer changes the estimate.",
    approach:
      "The review screen pairs each requirement with the original wording. A Scope Fork shows two possible interpretations side by side so the freelancer can ask a specific question before committing to either.",
    stack: ["Next.js", "TypeScript", "React"],
    role: "I owned the frontend on our two-person team. I built the flow from pasting a request to reviewing decisions and editing the final brief.\n\nI designed the review cards to keep the source text visible while people compare options. I also worked on mobile layouts, keyboard navigation and the export controls.",
    outcome:
      "Freelancers can share a brief that separates agreed work from open questions. The clinic example lets visitors try the whole process offline without an account.",
    demoUrl: "https://briefready-olive-tau.vercel.app",
    repoUrl: "https://github.com/GhostisLive/BriefReady",
  },
];
