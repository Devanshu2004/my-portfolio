import type { Metadata } from "next";
import ProjectPage from "@/components/detail/ProjectPage";
import { getProject } from "@/content/projects";

const project = getProject("ai-interview-system");

export const metadata: Metadata = {
  title: project.title,
  description: project.short,
  openGraph: { title: project.title, description: project.short },
};

export default function AiInterviewSystemPage() {
  return <ProjectPage project={project} />;
}
