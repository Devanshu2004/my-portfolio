export type Experience = {
  org: string;
  role: string;
  period: string;
  location: string;
  logo?: string;
  logoBg?: string;
  monogram?: string;
  points: string[];
  chips: string[];
  related?: { label: string; href: string }[];
};

export const experience: Experience[] = [
  {
    org: "Boston University, Faculty of Computing & Data Sciences",
    role: "Graduate Research Assistant",
    period: "Jun 2026 – Present",
    location: "Boston, MA",
    logo: "/logos/bu.svg",
    points: [
      "Engineered a custom PyTorch encoder-decoder with cross-agent attention, replacing 20 per-driver Bi-LSTMs with parallel, interacting driver channels. It forecasts 10-second trajectories across 7 behavioral targets from 10 Hz telemetry spanning 34 Grand Prix (2023–2026).",
      "Architected an event-driven Azure MLOps pipeline (Event Hubs, Data Factory, Databricks, Docker) for real-time inference at a 0.1-second tick rate. It runs automated post-race ETL and has been deployed across 8 live 2026 Grands Prix.",
      "Developed a self-adaptive model trained incrementally at run-time with no historical training data, benchmarked against baseline architectures through automated RMSE/MAE accuracy reports, and authored a research paper on the findings.",
    ],
    chips: ["34 GP", "0.1 s tick", "8 live races"],
    related: [{ label: "Learning Driver Behaviour in Real Time", href: "/projects/f1-driver-behaviour-research/" }],
  },
  {
    org: "MuckRock Foundation",
    role: "Data Scientist & Marketing Analyst (Volunteer)",
    period: "Sept 2026 – Present",
    location: "Boston, MA",
    logo: "/logos/muckrock.png",
    points: [
      "Analyzing user engagement and return rates to help the nonprofit grow its volunteer community.",
      "Designed and built a custom “Get Involved” form for the Data Liberation Project that feeds the project’s existing Google Form and response sheet.",
    ],
    chips: ["Engagement", "Retention", "Volunteer growth"],
  },
  {
    org: "MuckRock Foundation",
    role: "Data Science Intern",
    period: "May 2026 – Sept 2026",
    location: "Boston, MA",
    logo: "/logos/muckrock.png",
    points: [
      "Architected a nationwide patient safety data initiative across all 50 U.S. states, applying statistical modeling to map regulatory frameworks and adverse event data, identifying standardization gaps and building scalable public-interest pipelines.",
      "Owned end-to-end ETL extracting and standardizing 100+ healthcare sources and 20+ state agency datasets, delivering production-ready incident- and facility-level datasets supporting accountability journalism and public health research.",
    ],
    chips: ["50 states", "100+ sources", "20+ agencies"],
    related: [{ label: "Patient Safety Explorer", href: "/projects/patient-safety-data/" }],
  },
  {
    org: "MuckRock Foundation",
    role: "Data Science Consultant",
    period: "Sep 2025 – May 2026",
    location: "Boston, MA",
    logo: "/logos/muckrock.png",
    points: [
      "Led a five-member team building a full pipeline performing OCR through SQL and Claude Code analysis, transforming hundreds of unstructured PDFs into structured datasets exposing a $70.9M U.S. military gambling program across 37 locations.",
      "Executed time-series analysis revealing $179M+ in revenue concentration from top-performing bases and geographic clustering across East Asia, findings supporting investigative journalism publication.",
    ],
    chips: ["$70.9M", "37 locations", "Team of 5"],
    related: [{ label: "US Military Gambling Investigation", href: "/projects/military-gambling-investigation/" }],
  },
  {
    org: "AQe Digital",
    role: "Data Science Intern",
    period: "Jan 2025 – Apr 2025",
    location: "Ahmedabad, India",
    logo: "/logos/aqe.avif",
    points: [
      "Delivered a full-stack analytics platform from zero, ingesting data and building predictive models for 868 baseball players via an interactive Dash/Plotly/ReactJS dashboard deployed for stakeholder decision-making.",
      "Co-designed a 1.9M-parameter computer vision Attention U-Net achieving 87% accuracy in real-time AI face generation, production-deployed for Zoom-based hiring interviews at scale.",
      "Engineered a vector database on Google Cloud powering a real-time gaze tracking algorithm embedded in the company’s AI Interview System to evaluate behavioral signals in hiring.",
    ],
    chips: ["868 players", "1.9M params", "87% acc"],
    related: [
      { label: "AI Face Generator", href: "/projects/ai-face-generator/" },
      { label: "AI Interview System", href: "/projects/ai-interview-system/" },
      { label: "HomerunHub", href: "/projects/homerunhub-baseball/" },
    ],
  },
];
