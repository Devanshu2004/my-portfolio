export type School = {
  slug: string;
  school: string;
  short: string;
  degree: string;
  level: string;
  period: string;
  years: string;
  location: string;
  score?: string;
  logo?: string;
  summary: string;
  courses?: { name: string; note: string }[];
  highlights: { title: string; detail: string }[];
  related?: { label: string; href: string }[];
};

export const education: School[] = [
  {
    slug: "boston-university",
    school: "Boston University",
    short: "BU",
    degree: "Master of Science, Data Science",
    level: "Graduate",
    period: "Sep 2025 – Jan 2027",
    years: "2025–27",
    location: "Boston, MA, USA",
    logo: "/logos/bu.svg",
    summary:
      "My master’s at the Faculty of Computing & Data Sciences, where coursework turned into real systems and a research assistantship forecasting Formula 1 races live.",
    courses: [
      { name: "Engineering Big Data Workloads (DS591)", note: "Led the team behind the Miami GP race-analytics platform on Azure." },
      { name: "Blockchains and Their Applications (CS595)", note: "ChainGrant: on-chain federal grant certificates." },
      { name: "People Management", note: "Led the Bartaco employee-feedback study." },
      { name: "Deep Learning for Data Science", note: "Attention and graph neural networks." },
    ],
    highlights: [
      { title: "Graduate Research Assistant", detail: "Real-time driver-behaviour forecasting for the whole F1 field, deployed across 8 live 2026 Grands Prix." },
      { title: "Expert panelist: “From CDS to Industry”", detail: "Career-guidance panel for graduate students at BU’s Faculty of Computing & Data Sciences, April 29, 2026." },
      { title: "MuckRock Foundation", detail: "Consultant, intern and now volunteer data scientist & marketing analyst alongside my studies." },
    ],
    related: [
      { label: "Learning Driver Behaviour in Real Time", href: "/projects/f1-driver-behaviour-research/" },
      { label: "F1 Race Analytics Platform: Miami GP", href: "/projects/f1-miami-gp-big-data/" },
      { label: "ChainGrant", href: "/projects/chaingrant-blockchain/" },
      { label: "Bartaco: Improving Employee Feedback", href: "/projects/bartaco-people-analytics/" },
    ],
  },
  {
    slug: "vvp-engineering-college",
    school: "V.V.P. Engineering College (GTU)",
    short: "VVP",
    degree: "Bachelor of Engineering, Information Technology",
    level: "Undergraduate",
    period: "Sep 2021 – May 2025",
    years: "2021–25",
    location: "Rajkot, Gujarat, India",
    score: "GPA 3.7",
    summary:
      "Four years of engineering where I learned machine learning, founded the college AI Club, won a government grant for my flaw-detection prototype and led the college’s social media.",
    highlights: [
      { title: "Founder, AI Club", detail: "Started in the smallest lab with 15 members; grew to about 300 and filled the large auditorium. Organized a college-level hackathon." },
      { title: "Government-funded research", detail: "Built a $90 ultrasonic flaw-detection prototype for machine parts." },
      { title: "Social Media Lead, 2024–25", detail: "Filmed and edited major college events: Techfest, Navratri and Farewell." },
      { title: "Guitarist on stage", detail: "Performed three times for audiences of 1,200 at college events." },
      { title: "WordPress Developer, Growmore (Jan – May 2022)", detail: "Built a WordPress site with a dynamic review system and CRM/HR modules with Google Workspace for a client, Innovative Engineering Products. A meeting with that client sparked my flaw-detection prototype." },
    ],
    related: [{ label: "Detection of Flaws in Machine Parts", href: "/projects/machine-part-flaw-detection/" }],
  },
];

export const getSchool = (slug: string) => education.find((e) => e.slug === slug)!;
