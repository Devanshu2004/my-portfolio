import type { Metadata } from "next";
import EducationPage from "@/components/detail/EducationPage";
import { getSchool } from "@/content/education";

const school = getSchool("vvp-engineering-college");

export const metadata: Metadata = {
  title: school.school,
  description: `${school.degree} · ${school.period}`,
};

export default function VvpEngineeringCollegePage() {
  return <EducationPage school={school} />;
}
