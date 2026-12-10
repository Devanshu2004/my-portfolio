import Link from "next/link";
import { education, School } from "@/content/education";
import Nav from "@/components/nav/Nav";
import Footer from "@/components/sections/Footer";
import { Reveal, SplitText } from "@/components/motion/Reveal";
import CaseToc, { TocItem } from "./CaseToc";
import CaseSection from "./CaseSection";

const ACCENTS = ["#C8553D", "#3E7C74", "#A87B22"];

export default function EducationPage({ school: s }: { school: School }) {
  const i = education.findIndex((x) => x.slug === s.slug);
  const prev = education[(i - 1 + education.length) % education.length];
  const next = education[(i + 1) % education.length];
  const toc: TocItem[] = [
    { id: "overview", label: "Overview" },
    ...(s.courses?.length ? [{ id: "courses", label: "Courses" }] : []),
    { id: "highlights", label: "Highlights" },
  ];
  const n = (id: string) => toc.findIndex((t) => t.id === id) + 1;

  return (
    <>
      <Nav home={false} back="/#education" />
      <main id="main" style={{ ["--accent" as string]: ACCENTS[i % 3] }}>
        <header className="cs-hero">
          <div className="wrap">
            <p className="cs-eyebrow mono">
              <span className="cs-code">E{String(i + 1).padStart(2, "0")}</span>
              <span>{s.level}</span>
            </p>
            {s.logo && (
              <div className="edu-hero-logo">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={s.logo} alt={`${s.school} logo`} />
              </div>
            )}
            <h1 className="cs-title display">
              <SplitText text={s.school} immediate stagger={50} />
            </h1>
            <Reveal as="p" className="cs-lede" delay={200}>
              {s.degree}
            </Reveal>
            <Reveal as="dl" className="cs-glance" delay={300}>
              <div>
                <dt className="mono">When</dt>
                <dd>{s.period}</dd>
              </div>
              <div>
                <dt className="mono">Where</dt>
                <dd>{s.location}</dd>
              </div>
              {s.score && (
                <div>
                  <dt className="mono">Result</dt>
                  <dd>{s.score}</dd>
                </div>
              )}
            </Reveal>
          </div>
        </header>

        <div className="wrap cs-layout">
          <CaseToc items={toc} />
          <div>
            <CaseSection id="overview" n={n("overview")} label="Overview">
              <Reveal as="p" className="cs-h display" style={{ maxWidth: 860 }}>
                {s.summary}
              </Reveal>
            </CaseSection>
            {s.courses && s.courses.length > 0 && (
              <CaseSection id="courses" n={n("courses")} label="Courses behind my work">
                <div className="course-list">
                  {s.courses.map((c, k) => (
                    <Reveal className="course" key={c.name} delay={(k % 2) * 80}>
                      <h4>{c.name}</h4>
                      <p>{c.note}</p>
                    </Reveal>
                  ))}
                </div>
              </CaseSection>
            )}
            <CaseSection id="highlights" n={n("highlights")} label="Highlights">
              <div className="course-list">
                {s.highlights.map((h, k) => (
                  <Reveal className="course" key={h.title} delay={(k % 2) * 80}>
                    <h4>{h.title}</h4>
                    <p>{h.detail}</p>
                  </Reveal>
                ))}
              </div>
              {s.related && s.related.length > 0 && (
                <div className="links">
                  {s.related.map((r) => (
                    <Link className="ext-link" key={r.href} href={r.href}>
                      <span>{r.label}</span>
                      <span>→</span>
                    </Link>
                  ))}
                </div>
              )}
            </CaseSection>
            <div className="next-study">
              <Link className="next-card" href={`/education/${next.slug}/`} style={{ gridTemplateColumns: "1fr" }}>
                <div className="body">
                  <span className="mono">Next →</span>
                  <h4>{next.school}</h4>
                  <p>
                    {next.degree} · {next.period}
                  </p>
                </div>
              </Link>
              <Link className="prev-link" href={`/education/${prev.slug}/`}>
                <span className="mono">← Previous</span>
                <h4>{prev.school}</h4>
              </Link>
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
