// Certifications. LinkedIn could not be read automatically; add the rest from your LinkedIn
// "Licenses & certifications" section here (issuer, date and credential link).
export type Certification = { name: string; issuer: string; date?: string; href?: string; note?: string };

export const certifications: Certification[] = [
  {
    name: "CS50x: Introduction to Computer Science",
    issuer: "Harvard University · edX",
    href: "https://github.com/Devanshu2004/CS50-Projects",
    note: "Problem sets on GitHub",
  },
  {
    name: "CS50AI: Introduction to Artificial Intelligence with Python",
    issuer: "Harvard University · edX",
    href: "https://github.com/Devanshu2004/CS50-Projects",
    note: "Projects on GitHub",
  },
  {
    name: "Kaggle Learn: Python, ML, SQL, Deep Learning & more",
    issuer: "Kaggle",
    href: "https://github.com/Devanshu2004/Kaggle",
    note: "Course notebooks on GitHub",
  },
];
