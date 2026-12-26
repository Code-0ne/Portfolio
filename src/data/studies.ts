export type Study = {
  color: string;
  ink: string;
  steps: string[];
  decision: string;
  views: [string, string, number, number][];
};
export const studies: Record<string, Study> = {
  agroscan: {
    color: "#71f5a3",
    ink: "#08733d",
    steps: ["Leaf photo", "Foliage check", "MobileNetV2", "Care advice"],
    decision: "When should the app ask for another photo?",
    views: [
      [
        "Photo guide",
        "The upload guide lists supported crops so people can check their plant before taking a photo.",
        24,
        36,
      ],
      [
        "Diagnosis",
        "The diagnosis area stays empty until a scan finishes. A low-confidence result prompts a new photo.",
        76,
        33,
      ],
    ],
  },
  cognihire: {
    color: "#ce9cff",
    ink: "#7445ba",
    steps: ["Candidate profiles", "FAISS search", "Reranking", "CSV shortlist"],
    decision: "How can a semantic search run offline on a CPU?",
    views: [
      [
        "Dataset",
        "Importing and indexing the profiles is separate from running the ranking pipeline. The status panel shows when the dataset is ready.",
        14,
        42,
      ],
      [
        "Rankings",
        "The dashboard pairs the ranked candidates with explanations so a recruiter can inspect why someone matched.",
        66,
        36,
      ],
    ],
  },
  admissions: {
    color: "#ffc564",
    ink: "#915000",
    steps: ["Application", "Field review", "Corrections", "Resubmission"],
    decision: "How does a reviewer point to one incorrect field?",
    views: [
      [
        "Entry points",
        "New applicants can start a form, while returning students can sign in to resume an application or address feedback.",
        23,
        65,
      ],
      [
        "Course information",
        "Course and fee information is available before applicants begin filling in their details.",
        70,
        24,
      ],
    ],
  },
  briefready: {
    color: "#ff8d9b",
    ink: "#b63054",
    steps: [
      "Client message",
      "Source excerpts",
      "Scope Fork",
      "Editable brief",
    ],
    decision: "What does a client mean by “online booking”?",
    views: [
      [
        "Source text",
        "The review screen keeps the client’s exact words in view while a freelancer works through the request.",
        73,
        28.5,
      ],
      [
        "Scope Fork",
        "Two possible readings sit side by side. The freelancer can flag the choice for the client instead of guessing.",
        75,
        46,
      ],
    ],
  },
};
