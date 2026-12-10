import type { Metadata } from "next";
import EducationPage from "@/components/detail/EducationPage";
import { getSchool } from "@/content/education";

const school = getSchool("boston-university");

export const metadata: Metadata = {
  title: school.school,
  description: `${school.degree} · ${school.period}`,
};

export default function BostonUniversityPage() {
  return <EducationPage school={school} />;
}
