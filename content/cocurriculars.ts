export type Panel = {
  key: "aiclub" | "guitar" | "film" | "sports";
  title: string;
  kicker: string;
  stat: { value: string; label: string };
  text: string[];
  photos: { src: string; alt: string }[];
};

export const panels: Panel[] = [
  {
    key: "aiclub",
    title: "AI Club",
    kicker: "Founder",
    stat: { value: "15 → 300", label: "members" },
    text: [
      "I wanted to share the machine-learning I was learning with my juniors, so I asked my Head of Department about starting a club. She suggested starting inside the IT department and growing from there.",
      "We built a full timeline of learning sessions, industry-expert talks and projects. The first session was in the college’s smallest lab with 15 members; soon we needed the large auditorium for about 300. Recently we organized a college-level hackathon.",
    ],
    photos: [],
  },
  {
    key: "guitar",
    title: "Guitarist",
    kicker: "Stage",
    stat: { value: "3 × 1,200", label: "audience" },
    text: [
      "Alongside academics I learned guitar and reached an intermediate level: leads, solos and barre chords. I’ve performed three times in front of audiences of 1,200 at college events.",
    ],
    photos: [
      { src: "/photos/guitar-stage.jpg", alt: "Two guitarists performing on stage in front of a blue curtain" },
      { src: "/photos/guitar-crowd.png", alt: "View from the stage towards a large auditorium audience holding up phone lights" },
    ],
  },
  {
    key: "film",
    title: "Film Making",
    kicker: "Social Media Lead 2024–25",
    stat: { value: "2024–25", label: "college social media lead" },
    text: [
      "As my college’s Social Media lead I recorded major events like Techfest, Navratri and Farewell. My team and I learned filming and editing techniques, how to grow public reach, and how to target different age groups.",
    ],
    photos: [
      { src: "/photos/drone.png", alt: "Camera drones in flight" },
      { src: "/photos/auditorium-strip.png", alt: "Wide view of an auditorium ceiling" },
    ],
  },
  {
    key: "sports",
    title: "Sports",
    kicker: "Football · Tennis · Gym",
    stat: { value: "State team", label: "center forward" },
    text: [
      "I’ve been active since childhood: I played football seriously and was center forward of the state team for a year in middle school. In high school I trained in the gym every day; in college I took up tennis, alongside bodybuilding.",
    ],
    photos: [{ src: "/photos/gym.png", alt: "Doing pull-ups on a gym rig, seen from behind" }],
  },
];

export const talks = [
  {
    title: "Speaker: Building with MuckRock",
    org: "MuckRock Foundation",
    detail: "Invited speaker at MuckRock’s “Building with MuckRock” event.",
    href: "https://youtu.be/MRdC-pEwOTY",
    kind: "Watch on YouTube",
  },
  {
    title: "Featured in MuckRock’s promo reel",
    org: "MuckRock Foundation · Instagram",
    detail: "Helping publicize MuckRock’s work and volunteer community.",
    href: "https://www.instagram.com/reel/Dadg4yDmnFN/",
    kind: "Watch on Instagram",
  },
  {
    title: "Expert panelist: “From CDS to Industry”",
    org: "Boston University · Faculty of Computing & Data Sciences",
    detail: "Career guidance for graduate students, April 29, 2026.",
    kind: "Panel",
  },
];
