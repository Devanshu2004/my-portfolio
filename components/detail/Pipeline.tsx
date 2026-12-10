"use client";

import { useInView } from "@/components/motion/Reveal";

export default function Pipeline({ steps }: { steps: { label: string; detail: string }[] }) {
  const { ref, inView } = useInView<HTMLOListElement>();
  return (
    <ol ref={ref} className={`pipeline ${inView ? "is-in" : ""}`} style={{ ["--n" as string]: steps.length, listStyle: "none" }}>
      <span className="pipeline-line" aria-hidden="true">
        <i />
      </span>
      {steps.map((s, i) => (
        <li className="pipe-step" key={s.label} style={{ transitionDelay: `${200 + i * 160}ms` }}>
          <span className="mono muted">{String(i + 1).padStart(2, "0")}</span>
          <h4>{s.label}</h4>
          <p>{s.detail}</p>
        </li>
      ))}
    </ol>
  );
}
