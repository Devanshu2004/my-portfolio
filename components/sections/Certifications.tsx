import { certifications } from "@/content/certifications";
import { Reveal } from "@/components/motion/Reveal";
import SectionHead from "./SectionHead";

export default function Certifications() {
  return (
    <section id="certifications" className="section band">
      <div className="wrap">
        <SectionHead num="05 / Certifications" title="Certifications" />
        <div className="cert-grid">
          {certifications.map((c, i) => (
            <Reveal key={c.name} delay={(i % 3) * 90}>
              <article className="cert">
                <span className="cert-seal mono" aria-hidden="true">
                  ✓
                </span>
                <p className="mono">
                  {c.issuer}
                  {c.date ? ` · ${c.date}` : ""}
                </p>
                <h3>{c.name}</h3>
                {c.href && (
                  <a className="cert-link" href={c.href} target="_blank" rel="noreferrer">
                    {c.note ?? "Verify"} ↗
                  </a>
                )}
              </article>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
