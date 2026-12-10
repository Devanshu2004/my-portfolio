"use client";

import { useEffect, useMemo, useRef } from "react";
import { gsap } from "gsap";
import { panels, talks, Panel } from "@/content/cocurriculars";
import { useInView } from "@/components/motion/Reveal";
import { rng } from "@/components/three/shared";
import { PlayIcon } from "@/components/Icons";
import SectionHead from "./SectionHead";

/** AI Club: a crowd of dots grows from 15 to ~300 inside an auditorium outline. */
function ClubArt() {
  const dots = useMemo(() => {
    const r = rng(4);
    const out: { x: number; y: number; i: number }[] = [];
    let i = 0;
    for (let row = 0; row < 12; row++) {
      const rad = 70 + row * 16;
      const n = 10 + row * 3;
      for (let k = 0; k < n; k++) {
        const a = Math.PI * (0.12 + (0.76 * (k + 0.5)) / n);
        out.push({ x: 200 - Math.cos(a) * rad + (r() - 0.5) * 3, y: 70 + Math.sin(a) * rad * 0.62 + (r() - 0.5) * 3, i: i++ });
      }
    }
    return out.sort((a, b) => Math.hypot(a.x - 200, a.y - 70) - Math.hypot(b.x - 200, b.y - 70));
  }, []);
  return (
    <svg viewBox="0 0 400 260" aria-hidden="true">
      <path d="M150 58 h100" stroke="#7FB8AE" strokeWidth="3" />
      <path d="M30 70 Q200 330 370 70" fill="none" stroke="rgba(242,239,232,0.18)" />
      {dots.map((d, k) => (
        <circle
          key={d.i}
          cx={d.x}
          cy={d.y}
          r={2.6}
          fill={k < 15 ? "#E9A48F" : "#7FB8AE"}
          className="pop"
          style={{ transitionDelay: `${k < 15 ? 200 + k * 40 : 900 + k * 6}ms`, transformOrigin: "center" }}
        />
      ))}
      <text x="200" y="40" textAnchor="middle" fontSize="11" fontFamily="var(--font-mono)" fill="rgba(242,239,232,0.6)">
        STAGE
      </text>
    </svg>
  );
}

/** Tennis: a ball traces a court-length arc. */
function TennisArt() {
  return (
    <svg viewBox="0 0 400 260" aria-hidden="true">
      <g stroke="rgba(242,239,232,0.35)" fill="none">
        <path d="M80 220 L140 60 H260 L320 220 Z" />
        <path d="M110 140 H290 M200 60 V220" />
      </g>
      <path d="M64 144 H336" stroke="#f2efe8" strokeWidth="2" />
      <path className="draw" style={{ ["--len" as string]: 420 }} d="M110 210 Q200 -10 270 92" fill="none" stroke="#E3C07A" strokeWidth="1.5" />
      <circle className="pop" style={{ transitionDelay: "1.8s", transformOrigin: "center" }} cx="270" cy="92" r="9" fill="#E3C07A" />
    </svg>
  );
}

function PanelCard({ p }: { p: Panel }) {
  const { ref, inView } = useInView<HTMLElement>("0px -10% 0px -10%");
  const photos = p.photos;
  return (
    <article ref={ref} className={`panel ${inView ? "is-in" : ""}`}>
      <div className={`panel-media ${photos.length + (p.key === "aiclub" || p.key === "sports" ? 1 : 0) > 1 ? "two" : ""}`}>
        {p.key === "aiclub" && (
          <div className="panel-art">
            <ClubArt />
          </div>
        )}
        {photos.map((ph) => (
          <figure className="panel-photo" key={ph.src}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={ph.src} alt={ph.alt} loading="lazy" />
          </figure>
        ))}
        {p.key === "sports" && (
          <div className="panel-art">
            <TennisArt />
          </div>
        )}
      </div>
      <div className="panel-text">
        <p className="mono">{p.kicker}</p>
        <h3 className="panel-title">{p.title}</h3>
        {p.text.map((t) => (
          <p key={t}>{t}</p>
        ))}
        <div className="panel-stat">
          <b>{p.stat.value}</b>
          <span className="mono muted">{p.stat.label}</span>
        </div>
      </div>
    </article>
  );
}

/** Code-drawn thumbnails, so no third-party thumbnails (or faces) appear. */
function TalkThumb({ i }: { i: number }) {
  if (i === 0)
    return (
      <svg viewBox="0 0 320 150" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
        {Array.from({ length: 48 }, (_, k) => {
          const h = 8 + Math.abs(Math.sin(k * 0.7) * Math.cos(k * 0.23)) * 70;
          return <rect key={k} x={10 + k * 6.3} y={75 - h / 2} width={3} height={h} rx={1.5} fill={k % 9 === 0 ? "#E9A48F" : "#7FB8AE"} opacity={0.8} />;
        })}
      </svg>
    );
  if (i === 1)
    return (
      <svg viewBox="0 0 320 150" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
        {[0, 1, 2, 3].map((k) => (
          <g key={k}>
            <rect x={30 + k * 70} y={30} width={56} height={90} rx={8} fill="none" stroke="rgba(242,239,232,0.4)" />
            <rect x={36 + k * 70} y={40} width={44} height={56} rx={4} fill={["#7FB8AE", "#E3C07A", "#E9A48F", "#7FB8AE"][k]} opacity={0.35} />
          </g>
        ))}
      </svg>
    );
  return (
    <svg viewBox="0 0 320 150" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <rect x="40" y="88" width="240" height="8" rx="4" fill="rgba(242,239,232,0.3)" />
      {[0, 1, 2, 3, 4].map((k) => (
        <g key={k} fill={k === 2 ? "#E9A48F" : "rgba(244,239,230,0.55)"}>
          <circle cx={72 + k * 44} cy={56} r={11} />
          <rect x={60 + k * 44} y={70} width={24} height={18} rx={6} />
        </g>
      ))}
    </svg>
  );
}

export default function CoCurriculars() {
  const pin = useRef<HTMLDivElement>(null);
  const track = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const mm = gsap.matchMedia();
    mm.add("(min-width: 901px)", () => {
      const el = track.current;
      const wrap = pin.current;
      if (!el || !wrap) return;
      const dist = () => Math.max(0, el.scrollWidth - window.innerWidth);
      const tween = gsap.to(el, {
        x: () => -dist(),
        ease: "none",
        scrollTrigger: { trigger: wrap, start: "center center", end: () => `+=${dist()}`, pin: true, scrub: 0.6, invalidateOnRefresh: true, anticipatePin: 1 },
      });
      return () => tween.kill();
    });
    return () => mm.revert();
  }, []);

  return (
    <section id="cocurriculars" className="section">
      <div className="wrap">
        <SectionHead num="04 / Co-curriculars" title="Off the keyboard" lede="Talks, clubs, music, film and sport: the things that taught me to lead, perform and keep going." />
      </div>
      <div className="wrap">
        <div className="talks-head">
          <h3>Talks &amp; community</h3>
          <span className="mono muted">Speaking · MuckRock · BU</span>
        </div>
        <div className="talks">
          {talks.map((t, i) => {
            const inner = (
              <>
                <div className="talk-thumb">
                  <TalkThumb i={i} />
                  {t.href && (
                    <span className="talk-play">
                      <PlayIcon />
                    </span>
                  )}
                </div>
                <div className="talk-body">
                  <p className="mono">{t.org}</p>
                  <h3>{t.title}</h3>
                  <p>{t.detail}</p>
                  {t.href && <span className="talk-cta">{t.kind} ↗</span>}
                </div>
              </>
            );
            return t.href ? (
              <a key={t.title} className="talk" href={t.href} target="_blank" rel="noreferrer">
                {inner}
              </a>
            ) : (
              <div key={t.title} className="talk">
                {inner}
              </div>
            );
          })}
        </div>
      </div>
      <div ref={pin} className="hscroll">
        <div ref={track} className="hscroll-track">
          {panels.map((p) => (
            <PanelCard key={p.key} p={p} />
          ))}
        </div>
      </div>
    </section>
  );
}
