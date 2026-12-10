import type { Metadata } from "next";
import ProjectPage from "@/components/detail/ProjectPage";
import { getProject } from "@/content/projects";

const project = getProject("f1-driver-behaviour-research");

export const metadata: Metadata = {
  title: project.title,
  description: project.short,
  openGraph: { title: project.title, description: project.short },
};

export default function F1DriverBehaviourResearchPage() {
  return <ProjectPage project={project} />;
}
