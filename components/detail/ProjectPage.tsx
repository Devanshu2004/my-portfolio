import Link from "next/link";
import { projects, Project } from "@/content/projects";
import Nav from "@/components/nav/Nav";
import Footer from "@/components/sections/Footer";
import { Reveal, SplitText, CountUp } from "@/components/motion/Reveal";
import MiniArt from "@/components/mini/MiniArt";
import HeroCanvas from "./HeroCanvas";
import Pipeline from "./Pipeline";
import VideoFacade from "./VideoFacade";
import CaseToc, { TocItem } from "./CaseToc";
import CaseSection from "./CaseSection";
import { AccuracyChart, Overtakes, PitWallLink, PitWallVideo } from "./F1Extras";

export default function ProjectPage({ project: p }: { project: Project }) {
  const i = projects.findIndex((x) => x.slug === p.slug);
  const prev = projects[(i - 1 + projects.length) % projects.length];
  const next = projects[(i + 1) % projects.length];
  const f1 = p.extras === "f1";
  const hasMedia = !!(p.videos?.length || p.images?.length);
  const ongoing = /present/i.test(p.period);

  // Sections, in order; numbering and the contents list come from this one list.
  const toc: TocItem[] = [
    { id: "problem", label: "Problem" },
    { id: "architecture", label: "Architecture" },
    { id: "numbers", label: "Measurements" },
    ...(f1 ? [{ id: "live", label: "Live system" }, { id: "accuracy", label: "Accuracy" }, { id: "overtakes", label: "Overtakes" }] : []),
    ...(p.decisions?.length ? [{ id: "decisions", label: "Decisions" }] : []),
    ...(hasMedia ? [{ id: "media", label: "Media" }] : []),
    { id: "stack", label: "Stack & links" },
    ...(p.privateNote ? [{ id: "private", label: "What stays private" }] : []),
  ];
  const n = (id: string) => toc.findIndex((t) => t.id === id) + 1;

  return (
    <>
      <Nav home={false} back="/#projects" />
      <main id="main" style={{ ["--accent" as string]: p.accent }}>
        <header className="cs-hero">
          <div className="wrap cs-hero-grid">
            <div>
              <p className="cs-eyebrow mono">
                <span className="cs-code">P{String(i + 1).padStart(2, "0")}</span>
                <span>{p.org}</span>
              </p>
              <h1 className="cs-title display">
                <SplitText text={p.title} immediate stagger={50} />
              </h1>
              <Reveal as="p" className="cs-lede" delay={200}>
                {p.summary}
              </Reveal>
              <Reveal as="p" className="cs-status" delay={260}>
                {ongoing ? "Ongoing" : "Completed"} · {p.period} · {p.role}
              </Reveal>
              <Reveal as="dl" className="cs-glance" delay={320}>
                {(
                  [
                    ["What it is", p.glance.what],
                    ["For whom", p.glance.who],
                    ["What it changed", p.glance.changed],
                    ["My role", p.glance.role],
                  ] as const
                ).map(([k, v]) => (
                  <div key={k}>
                    <dt className="mono">{k}</dt>
                    <dd>{v}</dd>
                  </div>
                ))}
              </Reveal>
            </div>
            <Reveal className="cs-media" variant="fade" delay={150}>
              {p.scene ? (
                <HeroCanvas scene={p.scene} />
              ) : (
                <div className="cs-media-art is-in" aria-hidden="true">
                  {p.mini && <MiniArt kind={p.mini} />}
                </div>
              )}
              <span className="cs-media-cap mono">{p.scene ? "Live scene · built in code" : "Illustration"}</span>
            </Reveal>
          </div>
        </header>

        <div className="wrap cs-layout">
          <CaseToc items={toc} links={p.links} />
          <div>
            <CaseSection id="problem" n={n("problem")} label="Problem" title="Why it mattered">
              <div className="prose">
                {p.problem.map((t, k) => (
                  <p key={k}>{t}</p>
                ))}
              </div>
            </CaseSection>

            <CaseSection id="architecture" n={n("architecture")} label="Architecture" title={p.architecture.title}>
              <Pipeline steps={p.architecture.steps} />
            </CaseSection>

            <CaseSection id="numbers" n={n("numbers")} label="Measurements">
              <div className="num-grid">
                {p.numbers.map((m) => (
                  <div className="num" key={m.label}>
                    <div className="num-v">
                      <CountUp value={m.value} decimals={m.decimals ?? 0} prefix={m.prefix ?? ""} suffix={m.suffix ?? ""} />
                    </div>
                    <div className="num-l">{m.label}</div>
                  </div>
                ))}
              </div>
            </CaseSection>

            {f1 && (
              <>
                <CaseSection id="live" n={n("live")} label="Live system" title="Pit Wall, during a race">
                  <PitWallVideo />
                  <PitWallLink />
                </CaseSection>
                <CaseSection id="accuracy" n={n("accuracy")} label="Accuracy" title="How far off, how far ahead">
                  <AccuracyChart />
                  <p className="muted" style={{ marginTop: 12, fontSize: "0.86rem", maxWidth: 720 }}>
                    Median distance between forecast and actual position, replaying the public feed through the live system after each race. Model,
                    training, track and feed all changed between São Paulo and Qatar, so the comparison is not a controlled one.
                  </p>
                </CaseSection>
                <CaseSection id="overtakes" n={n("overtakes")} label="Overtakes" title="16 of 24 passes called before they happened">
                  <Overtakes />
                </CaseSection>
              </>
            )}

            {p.decisions && p.decisions.length > 0 && (
              <CaseSection id="decisions" n={n("decisions")} label="Decisions" title="What I chose, and why">
                <div className="decisions">
                  {p.decisions.map((d, k) => (
                    <Reveal className="decision" key={k} delay={k * 70}>
                      <div>
                        <span className="mono c">Chosen</span>
                        <p>{d.chosen}</p>
                      </div>
                      <div>
                        <span className="mono r">Rejected</span>
                        <p>{d.rejected}</p>
                      </div>
                      <div>
                        <span className="mono w">Why</span>
                        <p>{d.why}</p>
                      </div>
                    </Reveal>
                  ))}
                </div>
              </CaseSection>
            )}

            {hasMedia && (
              <CaseSection id="media" n={n("media")} label="Media">
                <div className="media-grid">
                  {p.videos?.map((v) => (
                    <VideoFacade key={v.id} id={v.id} title={v.title} accent={p.accent} />
                  ))}
                  {p.images?.map((im) => (
                    <figure key={im.src} className={im.shot ? `shot${im.wide ? " is-wide" : ""}` : im.src.endsWith(".jpg") ? "photo" : ""}>
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={im.src} alt={im.alt} loading="lazy" />
                      <figcaption>{im.caption}</figcaption>
                    </figure>
                  ))}
                </div>
              </CaseSection>
            )}

            <CaseSection id="stack" n={n("stack")} label="Stack & links">
              <div className="tech">
                {p.tech.map((t) => (
                  <span className="chip mono" key={t}>
                    {t}
                  </span>
                ))}
              </div>
              {p.links && p.links.length > 0 && (
                <div className="links">
                  {p.links.map((l) => (
                    <a className="ext-link" key={l.href} href={l.href} target="_blank" rel="noreferrer">
                      <span>{l.label}</span>
                      <span>↗</span>
                    </a>
                  ))}
                </div>
              )}
            </CaseSection>

            {p.privateNote && (
              <CaseSection id="private" n={n("private")} label="What stays private">
                <div className="private">
                  {p.privateNote.map((t) => (
                    <p key={t}>{t}</p>
                  ))}
                </div>
              </CaseSection>
            )}

            <div className="next-study">
              <Link className="next-card" href={`/projects/${next.slug}/`} style={{ ["--accent" as string]: next.accent }}>
                <div className="art is-in" aria-hidden="true">
                  {next.mini ? <MiniArt kind={next.mini} /> : <span className="display" style={{ fontSize: "3rem", color: next.accent }}>P{String(projects.indexOf(next) + 1).padStart(2, "0")}</span>}
                </div>
                <div className="body">
                  <span className="mono">Next project →</span>
                  <h4>{next.title}</h4>
                  <p>{next.short}</p>
                </div>
              </Link>
              <Link className="prev-link" href={`/projects/${prev.slug}/`}>
                <span className="mono">← Previous project</span>
                <h4>{prev.title}</h4>
              </Link>
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
