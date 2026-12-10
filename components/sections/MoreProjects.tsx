"use client";

import { useRef } from "react";
import Link from "next/link";
import { moreProjects, Project } from "@/content/projects";
import { useInView } from "@/components/motion/Reveal";
import MiniArt from "@/components/mini/MiniArt";
import SectionHead from "./SectionHead";
import { useStageMode } from "./useStageMode";

function MiniCard({ p, i }: { p: Project; i: number }) {
  const { ref, inView } = useInView<HTMLElement>();
  return (
    <article
      ref={ref}
      className={`mini-card reveal reveal-up ${inView ? "is-in" : ""}`}
      style={{ ["--accent" as string]: p.accent, transitionDelay: `${(i % 3) * 90}ms` }}
    >
      <div className="mini-art">{p.mini && <MiniArt kind={p.mini} />}</div>
      <div className="mini-body">
        <p className="mono">
          {p.org.split(" · ")[0]} · {p.period}
        </p>
        <h3 className="display">{p.title}</h3>
        <p>{p.short}</p>
        <span className="mini-link mono">
          View project <span className="arrow">→</span>
        </span>
      </div>
      <Link className="stretch" href={`/projects/${p.slug}/`} aria-label={`View project: ${p.title}`} />
    </article>
  );
}

export default function MoreProjects() {
  const section = useRef<HTMLElement>(null);
  useStageMode(section, "off", "top 75%", "bottom top");
  return (
    <section ref={section} className="section more" aria-label="More projects">
      <div className="wrap">
        <SectionHead num="More projects" title="Coursework, teams & side builds" />
        <div className="more-grid">
          {moreProjects.map((p, i) => (
            <MiniCard key={p.slug} p={p} i={i} />
          ))}
        </div>
      </div>
    </section>
  );
}
