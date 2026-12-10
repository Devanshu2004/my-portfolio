"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { experience } from "@/content/experience";
import { skills } from "@/content/site";
import { Reveal } from "@/components/motion/Reveal";
import SectionHead from "./SectionHead";
import { useStageMode } from "./useStageMode";

export default function Experience() {
  const section = useRef<HTMLElement>(null);
  const timeline = useRef<HTMLDivElement>(null);
  const fill = useRef<HTMLDivElement>(null);
  const dot = useRef<HTMLDivElement>(null);
  useStageMode(section, "experience", "top 60%", "bottom 40%");

  useEffect(() => {
    const el = timeline.current;
    if (!el) return;
    const st = ScrollTrigger.create({
      trigger: el,
      start: "top 60%",
      end: "bottom 60%",
      onUpdate: (self) => {
        if (fill.current) fill.current.style.transform = `scaleY(${self.progress})`;
        if (dot.current) dot.current.style.top = `${self.progress * 100}%`;
      },
    });
    return () => st.kill();
  }, []);

  return (
    <section ref={section} id="experience" className="section experience">
      <div className="wrap">
        <SectionHead
          num="01 / Experience"
          title="Where I’ve worked"
          lede="Research, public-interest data and industry: building models that run on real data, for real people."
        />
        <div ref={timeline} className="timeline">
          <div className="spine" aria-hidden="true">
            <div ref={fill} className="spine-fill" />
          </div>
          <div ref={dot} className="spine-dot" aria-hidden="true" />
          {experience.map((e, i) => (
            <div className="exp-item" key={e.org + e.role}>
              <span className="exp-node" aria-hidden="true" />
              <Reveal className="exp-card" variant={i % 2 === 0 ? "left" : "right"}>
                <div className="exp-top">
                  <div>
                    <p className="exp-period mono">{e.period}</p>
                    <h3 className="exp-role">{e.role}</h3>
                    <p className="exp-org muted">
                      {e.org} · {e.location}
                    </p>
                  </div>
                  <div className="exp-logo" style={e.logoBg ? { background: e.logoBg } : undefined}>
                    {e.logo ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={e.logo} alt={`${e.org} logo`} loading="lazy" />
                    ) : (
                      <span className="display">{e.monogram}</span>
                    )}
                  </div>
                </div>
                <ul className="exp-points">
                  {e.points.map((p) => (
                    <li key={p}>{p}</li>
                  ))}
                </ul>
                <div className="chips">
                  {e.chips.map((c) => (
                    <span className="chip mono" key={c}>
                      {c}
                    </span>
                  ))}
                </div>
                {e.related && (
                  <div className="exp-related">
                    {e.related.map((r) =>
                      r.href.startsWith("http") ? (
                        <a key={r.href} href={r.href} target="_blank" rel="noreferrer">
                          {r.label} ↗
                        </a>
                      ) : (
                        <Link key={r.href} href={r.href}>
                          {r.label} →
                        </Link>
                      ),
                    )}
                  </div>
                )}
              </Reveal>
            </div>
          ))}
        </div>
        <div className="skills">
          {skills.map((s, i) => (
            <Reveal className="skill-col" key={s.group} delay={i * 90}>
              <h3 className="mono">{s.group}</h3>
              <ul>
                {s.items.map((it) => (
                  <li key={it}>{it}</li>
                ))}
              </ul>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
