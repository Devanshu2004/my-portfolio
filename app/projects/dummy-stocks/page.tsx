import type { Metadata } from "next";
import ProjectPage from "@/components/detail/ProjectPage";
import { getProject } from "@/content/projects";

const project = getProject("dummy-stocks");

export const metadata: Metadata = {
  title: project.title,
  description: project.short,
  openGraph: { title: project.title, description: project.short },
};

export default function DummyStocksPage() {
  return <ProjectPage project={project} />;
}
