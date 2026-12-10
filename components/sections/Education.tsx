"use client";

import Link from "next/link";
import { education } from "@/content/education";
import { Reveal } from "@/components/motion/Reveal";
import SectionHead from "./SectionHead";

const ACCENTS = ["#C8553D", "#3E7C74", "#A87B22"];

function tilt(e: React.PointerEvent<HTMLElement>) {
  if (document.documentElement.classList.contains("no-motion")) return;
  const el = e.currentTarget;
  const r = el.getBoundingClientRect();
  const x = (e.clientX - r.left) / r.width;
  const y = (e.clientY - r.top) / r.height;
  el.style.setProperty("--mx", `${x * 100}%`);
  el.style.setProperty("--my", `${y * 100}%`);
  el.style.transform = `perspective(900px) rotateX(${(0.5 - y) * 7}deg) rotateY(${(x - 0.5) * 9}deg)`;
}
function untilt(e: React.PointerEvent<HTMLElement>) {
  e.currentTarget.style.transform = "";
}

export default function Education() {
  return (
    <section id="education" className="section band">
      <div className="wrap">
        <SectionHead num="03 / Education" title="Where I learned" lede="Engineering first, then data science." />
        <div className="edu-grid">
          {education.map((s, i) => (
            <Reveal key={s.slug} delay={i * 110}>
              <article className="edu-card" onPointerMove={tilt} onPointerLeave={untilt} style={{ ["--accent" as string]: ACCENTS[i % 3] }}>
                <div className="edu-logo">
                  {s.logo ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={s.logo} alt={`${s.school} logo`} />
                  ) : (
                    <span className="edu-mono">{s.short}</span>
                  )}
                </div>
                <p className="mono muted">{s.level}</p>
                <h3>{s.school}</h3>
                <p className="edu-degree">{s.degree}</p>
                <p className="edu-meta mono">
                  <span>{s.period}</span>
                  <span>{s.location}</span>
                  {s.score && <span>{s.score}</span>}
                </p>
                <Link className="mini-link mono" href={`/education/${s.slug}/`}>
                  View details <span className="arrow">→</span>
                </Link>
                <span className="edu-years" aria-hidden="true">
                  {s.years}
                </span>
              </article>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
