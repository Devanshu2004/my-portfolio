"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { featuredProjects } from "@/content/projects";
import { Reveal } from "@/components/motion/Reveal";
import { Arrow } from "@/components/Icons";
import { stage } from "@/components/three/stageStore";
import SectionHead from "./SectionHead";

export default function Projects() {
  const chapters = useRef<(HTMLElement | null)[]>([]);
  const bars = useRef<(HTMLElement | null)[]>([]);

  useEffect(() => {
    const triggers = chapters.current.map((el, i) =>
      el
        ? ScrollTrigger.create({
            trigger: el,
            start: "top 60%",
            end: "bottom 60%",
            onUpdate: (self) => {
              stage.chapters[i] = self.progress;
              const bar = bars.current[i];
              if (bar) bar.style.transform = `scaleX(${self.progress})`;
            },
            onToggle: (self) => {
              if (self.isActive) {
                stage.active = i;
                stage.setMode("projects");
              } else if (stage.active === i) {
                stage.chapters[i] = self.progress > 0.5 ? 1 : 0;
              }
            },
          })
        : null,
    );
    return () => triggers.forEach((t) => t?.kill());
  }, []);

  return (
    <section id="projects" className="section projects">
      <div className="wrap">
        <div className="projects-head">
          <SectionHead
            num="02 / Projects"
            title="Selected work"
            lede="Scroll through each one; the scene on the right is built from what the project actually does."
          />
        </div>
        {featuredProjects.map((p, i) => (
          <article
            key={p.slug}
            ref={(el) => {
              chapters.current[i] = el;
            }}
            className={`chapter${i === 0 ? " is-long" : ""}`}
            style={{ ["--accent" as string]: p.accent }}
            aria-labelledby={`ch-${p.slug}`}
          >
            <div className="chapter-inner">
              <p className="chapter-count mono">
                <span>
                  {String(i + 1).padStart(2, "0")} / {String(featuredProjects.length).padStart(2, "0")}
                </span>
                <span className="bar" aria-hidden="true">
                  <i
                    ref={(el) => {
                      bars.current[i] = el;
                    }}
                  />
                </span>
              </p>
              <Reveal as="h3" className="chapter-title display">
                <span id={`ch-${p.slug}`}>{p.title}</span>
              </Reveal>
              <Reveal as="p" className="chapter-meta mono" delay={80}>
                {p.org.split(" · ")[0]} · {p.period}
              </Reveal>
              <Reveal as="p" className="chapter-sum" delay={140}>
                {p.summary}
              </Reveal>
              <Reveal className="metric-row" delay={200}>
                {p.metrics.map((m) => (
                  <div className="metric" key={m.label}>
                    <div className="metric-v display">{m.value}</div>
                    <div className="metric-l mono">{m.label}</div>
                  </div>
                ))}
              </Reveal>
              <Reveal className="chips tags" delay={240}>
                {p.tags.map((t) => (
                  <span className="chip mono" key={t}>
                    {t}
                  </span>
                ))}
              </Reveal>
              <Reveal delay={280}>
                <Link className="btn" href={`/projects/${p.slug}/`}>
                  View project <Arrow />
                </Link>
              </Reveal>
              {p.scene === "gambling" && <p className="chapter-note mono">Map locations and column heights are illustrative.</p>}
              {p.scene === "stocks" && <p className="chapter-note mono">Screens show the demo market. The bars and predictions are illustrative.</p>}
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
