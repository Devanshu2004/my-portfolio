"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { f1Accuracy, f1Overtakes } from "@/content/projects";
import { site } from "@/content/site";

const MODEL = "#2E64A8";
const BASE = "#C8553D";

/** The live Pit Wall recording. Plays only while on screen. */
export function PitWallVideo() {
  const ref = useRef<HTMLVideoElement>(null);
  useEffect(() => {
    const v = ref.current;
    if (!v) return;
    const io = new IntersectionObserver(([e]) => {
      const reduced = document.documentElement.classList.contains("no-motion");
      if (e.isIntersecting && !reduced) v.play().catch(() => {});
      else v.pause();
    });
    io.observe(v);
    return () => io.disconnect();
  }, []);
  return (
    <video ref={ref} className="pitwall-video" muted loop playsInline preload="metadata" poster="/media/pitwall-poster.jpg" aria-label="Screen recording of the Pit Wall app during a race: track map with forecast lines, leaderboard and 30-second forecast charts">
      <source src="/media/pitwall.webm" type="video/webm" />
      <source src="/media/pitwall.mp4" type="video/mp4" />
    </video>
  );
}

const W = 760;
const H = 380;
const M = { l: 58, r: 22, t: 18, b: 44 };
const X0 = Math.log10(0.5);
const X1 = Math.log10(30);
const Y0 = Math.log10(3);
const Y1 = Math.log10(2000);
const sx = (h: number) => M.l + ((Math.log10(h) - X0) / (X1 - X0)) * (W - M.l - M.r);
const sy = (m: number) => H - M.b - ((Math.log10(m) - Y0) / (Y1 - Y0)) * (H - M.t - M.b);

/** Median forecast miss vs. horizon, model vs. constant velocity (log–log). */
export function AccuracyChart() {
  const [race, setRace] = useState<"qatar" | "saoPaulo">("qatar");
  const [hover, setHover] = useState<number | null>(null);
  const data = f1Accuracy[race];
  const hs = f1Accuracy.horizons;
  const line = (arr: number[]) => arr.map((v, i) => `${i ? "L" : "M"}${sx(hs[i]).toFixed(1)} ${sy(v).toFixed(1)}`).join(" ");
  const yTicks = [5, 10, 50, 100, 500, 1000];
  const last = hs.length - 1;
  const ratio = useMemo(() => data.cv.map((c, i) => c / data.model[i]), [data]);

  return (
    <div className="chart-wrap">
      <div className="chart-toolbar">
        <div className="seg" role="group" aria-label="Race">
          <button type="button" aria-pressed={race === "qatar"} onClick={() => setRace("qatar")}>
            Qatar · v2.1
          </button>
          <button type="button" aria-pressed={race === "saoPaulo"} onClick={() => setRace("saoPaulo")}>
            São Paulo · v2.0
          </button>
        </div>
        <div className="legend">
          <span>
            <i style={{ background: MODEL }} />
            Model
          </span>
          <span>
            <i style={{ background: `repeating-linear-gradient(90deg, ${BASE} 0 5px, transparent 5px 8px)` }} />
            Constant velocity
          </span>
        </div>
      </div>
      <div className="chart">
        <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label="Median forecast miss in metres against forecast horizon in seconds, log scales" onMouseLeave={() => setHover(null)}>
          {yTicks.map((t) => (
            <g key={t}>
              <line x1={M.l} x2={W - M.r} y1={sy(t)} y2={sy(t)} stroke="rgba(27,42,65,0.08)" />
              <text x={M.l - 10} y={sy(t) + 4} textAnchor="end" className="chart-tip" fill="rgba(27,42,65,0.5)">
                {t >= 1000 ? `${t / 1000}k` : t} m
              </text>
            </g>
          ))}
          {hs.map((h) => (
            <text key={h} x={sx(h)} y={H - M.b + 22} textAnchor="middle" className="chart-tip" fill="rgba(27,42,65,0.5)">
              {h}s
            </text>
          ))}
          <text x={W - M.r} y={H - 6} textAnchor="end" className="chart-tip" fill="rgba(27,42,65,0.4)">
            forecast horizon →
          </text>
          {hover !== null && <line x1={sx(hs[hover])} x2={sx(hs[hover])} y1={M.t} y2={H - M.b} stroke="rgba(27,42,65,0.3)" />}
          <path d={line(data.cv)} fill="none" stroke={BASE} strokeWidth="2" strokeDasharray="6 4" />
          <path d={line(data.model)} fill="none" stroke={MODEL} strokeWidth="2" />
          {data.model.map((v, i) => (
            <circle key={`m${i}`} cx={sx(hs[i])} cy={sy(v)} r={hover === i ? 5 : 4} fill={MODEL} stroke="#FBF8F2" strokeWidth="2" />
          ))}
          {data.cv.map((v, i) => (
            <circle key={`c${i}`} cx={sx(hs[i])} cy={sy(v)} r={hover === i ? 5 : 4} fill={BASE} stroke="#FBF8F2" strokeWidth="2" />
          ))}
          <text x={sx(hs[last]) - 8} y={sy(data.model[last]) + 20} textAnchor="end" className="chart-tip" fill="rgba(27,42,65,0.85)">
            Model {data.model[last]} m
          </text>
          <text x={sx(hs[last]) - 8} y={sy(data.cv[last]) - 10} textAnchor="end" className="chart-tip" fill="rgba(27,42,65,0.85)">
            Constant velocity {data.cv[last].toLocaleString("en-US")} m
          </text>
          {hs.map((h, i) => {
            const a = i === 0 ? sx(h) : (sx(hs[i - 1]) + sx(h)) / 2;
            const b = i === last ? sx(h) + 12 : (sx(h) + sx(hs[i + 1])) / 2;
            return <rect key={h} x={i === 0 ? a - 12 : a} y={M.t} width={b - (i === 0 ? a - 12 : a)} height={H - M.t - M.b} fill="transparent" onMouseEnter={() => setHover(i)} />;
          })}
          {hover !== null &&
            (() => {
              const x = sx(hs[hover]);
              const left = x > W * 0.62;
              const bx = left ? x - 190 : x + 12;
              return (
                <g pointerEvents="none">
                  <rect x={bx} y={M.t + 6} width={178} height={74} rx={8} fill="#FBF8F2" stroke="rgba(27,42,65,0.25)" />
                  <text x={bx + 12} y={M.t + 26} className="chart-tip" fill="rgba(27,42,65,0.6)">
                    {hs[hover]} s ahead
                  </text>
                  <text x={bx + 12} y={M.t + 44} className="chart-tip" fill="#1B2A41">
                    Model: {data.model[hover]} m
                  </text>
                  <text x={bx + 12} y={M.t + 60} className="chart-tip" fill="#1B2A41">
                    Const. velocity: {data.cv[hover].toLocaleString("en-US")} m
                  </text>
                  <text x={bx + 12} y={M.t + 74} className="chart-tip" fill="rgba(27,42,65,0.6)">
                    {ratio[hover].toFixed(1)}× closer
                  </text>
                </g>
              );
            })()}
        </svg>
      </div>
      <details style={{ marginTop: 14 }}>
        <summary className="mono muted" style={{ cursor: "pointer", fontSize: "0.75rem" }}>
          Show as table
        </summary>
        <table className="ot-table" style={{ marginTop: 10 }}>
          <thead>
            <tr>
              <th>Horizon</th>
              <th>Model (m)</th>
              <th>Constant velocity (m)</th>
            </tr>
          </thead>
          <tbody>
            {hs.map((h, i) => (
              <tr key={h}>
                <td>{h} s</td>
                <td>{data.model[i]}</td>
                <td>{data.cv[i].toLocaleString("en-US")}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </details>
    </div>
  );
}

/** The overtake calls table from the Qatar report. */
export function Overtakes() {
  return (
    <div className="two-col">
      <div className="prose">
        <p>
          At Qatar the model called <b>16 of the 24</b> on-track overtakes about 19 seconds before they happened, and flagged all three retirements as “crash?”
          within 9–21 seconds, with no false flags.
        </p>
        <p className="mono" style={{ fontSize: "0.68rem" }}>
          Full race reports are available on request.
        </p>
      </div>
      <table className="ot-table">
        <thead>
          <tr>
            <th>Lap</th>
            <th>Pass</th>
            <th>Called</th>
            <th>Timing err.</th>
            <th>Link</th>
          </tr>
        </thead>
        <tbody>
          {f1Overtakes.map((o) => (
            <tr key={o.lap + o.pass}>
              <td>{o.lap}</td>
              <td>{o.pass}</td>
              <td>{o.ahead} s early</td>
              <td>{o.timingErr} s</td>
              <td>{o.strength}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export function PitWallLink() {
  return (
    <div className="links">
      <a className="ext-link" href={site.pitWall} target="_blank" rel="noreferrer">
        <span>Open Pit Wall: the live app</span>
        <span>↗</span>
      </a>
    </div>
  );
}
