"use client";

import { useEffect, useRef } from "react";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { site, heroStats } from "@/content/site";
import { SplitText, CountUp, Reveal } from "@/components/motion/Reveal";
import { LinkedInIcon, GitHubIcon, MailIcon } from "@/components/Icons";
import { stage, range } from "@/components/three/stageStore";

export default function Hero() {
  const section = useRef<HTMLElement>(null);
  const content = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = section.current;
    if (!el) return;
    const st = ScrollTrigger.create({
      trigger: el,
      start: "top top",
      end: "bottom top",
      onUpdate: (self) => {
        stage.hero = self.progress;
        if (content.current) {
          const f = 1 - range(self.progress, 0.12, 0.5);
          content.current.style.opacity = String(f);
          content.current.style.transform = `translateY(${(1 - f) * -40}px)`;
        }
      },
      onToggle: (self) => {
        if (self.isActive) stage.setMode("hero");
      },
    });
    stage.setMode("hero");
    return () => st.kill();
  }, []);

  return (
    <section ref={section} className="hero" id="top" aria-label="Introduction">
      <div className="hero-sticky">
        <div className="hero-vignette" />
        <div ref={content} className="hero-content wrap">
          <p className="hero-kicker mono">
            <span className="pulse" aria-hidden="true" />
            {site.role.toUpperCase()} · BOSTON
          </p>
          <h1 className="hero-name display">
            <SplitText text={site.name} immediate stagger={90} delay={150} />
          </h1>
          <div className="hero-row">
            <Reveal as="p" className="hero-intro" delay={500}>
              {site.intro}
            </Reveal>
            <Reveal className="hero-actions" delay={650}>
              <a className="btn" href="#projects">
                See my work
              </a>
              <a className="icon-link" href={site.linkedin} target="_blank" rel="noreferrer" aria-label="LinkedIn">
                <LinkedInIcon />
              </a>
              <a className="icon-link" href={site.github} target="_blank" rel="noreferrer" aria-label="GitHub">
                <GitHubIcon />
              </a>
              <a className="icon-link" href={`mailto:${site.email}`} aria-label="Email">
                <MailIcon />
              </a>
            </Reveal>
          </div>
          <Reveal className="ticker" delay={800}>
            {heroStats.map((s) => (
              <div className="ticker-item" key={s.label}>
                <div className="ticker-value display">
                  <CountUp value={s.value} decimals={s.decimals ?? 0} prefix={s.prefix ?? ""} suffix={s.suffix} />
                </div>
                <div className="ticker-label mono">{s.label}</div>
              </div>
            ))}
          </Reveal>
        </div>
        <div className="scroll-cue mono" aria-hidden="true">
          SCROLL
        </div>
      </div>
    </section>
  );
}
