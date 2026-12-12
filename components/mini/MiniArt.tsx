import type { MiniKey } from "@/content/projects";

/** Small code-drawn animations for the compact project cards. They play when the card gets `.is-in`. */

const d = (ms: number) => ({ transitionDelay: `${ms}ms` });

function Medallion() {
  const tiers = [
    { label: "BRONZE", c: "#B87A4B" },
    { label: "SILVER", c: "#c7ccd3" },
    { label: "GOLD", c: "#C99A3B" },
    { label: "PLATINUM", c: "#8FB8B0" },
  ];
  return (
    <svg viewBox="0 0 320 190" aria-hidden="true">
      {tiers.map((t, i) => (
        <g key={t.label} className="pop" style={d(200 + i * 260)}>
          <rect x={70 + i * 12} y={150 - i * 34} width={180 - i * 24} height={26} rx={5} fill={t.c} opacity={0.85} />
          <text x={160} y={167 - i * 34} textAnchor="middle" fontSize="10" fontFamily="var(--font-mono)" fill="#05101A">
            {t.label}
          </text>
        </g>
      ))}
    </svg>
  );
}

function Chain() {
  return (
    <svg viewBox="0 0 320 190" aria-hidden="true">
      {[0, 1, 2, 3].map((i) => (
        <g key={i} className="pop" style={d(i * 200)}>
          <rect x={22 + i * 74} y={26} width={54} height={40} rx={6} fill="none" stroke="#3E7C74" strokeWidth="1.5" />
          <text x={49 + i * 74} y={50} textAnchor="middle" fontSize="9" fontFamily="var(--font-mono)" fill="#3E7C74">
            #{(0x3fa + i * 37).toString(16)}
          </text>
        </g>
      ))}
      {[0, 1, 2].map((i) => (
        <path key={i} className="draw" style={{ ["--len" as string]: 20, ...d(300 + i * 200) }} d={`M${76 + i * 74} 46 h20`} stroke="#3E7C74" strokeWidth="1.5" />
      ))}
      <path
        className="draw"
        style={{ ["--len" as string]: 420, ...d(1000) }}
        d="M160 92 L100 128 M160 92 L220 128 M100 128 L70 166 M100 128 L130 166 M220 128 L190 166 M220 128 L250 166"
        stroke="#C8553D"
        strokeWidth="1.5"
        fill="none"
      />
      {[
        [160, 92],
        [100, 128],
        [220, 128],
        [70, 166],
        [130, 166],
        [190, 166],
        [250, 166],
      ].map(([x, y], i) => (
        <circle key={i} className="pop" style={d(1100 + i * 90)} cx={x} cy={y} r={5} fill="#F4EFE6" stroke="#C8553D" strokeWidth="1.5" />
      ))}
    </svg>
  );
}

function Survey() {
  const before = [2, 3, 6, 30, 59];
  const after = [3, 6, 12, 20, 26, 20, 13];
  return (
    <svg viewBox="0 0 320 190" aria-hidden="true">
      <g className="fadein" style={{ opacity: 1 }}>
        {before.map((v, i) => (
          <rect key={i} x={24 + i * 22} y={150 - v * 1.8} width={16} height={v * 1.8} fill="rgba(27,42,65,0.35)" />
        ))}
        <text x={24} y={172} fontSize="9" fontFamily="var(--font-mono)" fill="rgba(27,42,65,0.5)">
          1–5 · avg 4.7
        </text>
      </g>
      {after.map((v, i) => (
        <rect key={i} className="pop" style={d(500 + i * 120)} x={170 + i * 20} y={150 - v * 3.6} width={15} height={v * 3.6} fill="#3E7C74" />
      ))}
      <text x={170} y={172} fontSize="9" fontFamily="var(--font-mono)" fill="#3E7C74">
        1–7 · real spread
      </text>
      <line x1="170" y1="24" x2="306" y2="24" stroke="rgba(27,42,65,0.3)" />
      <circle className="pop" style={d(1400)} cx="262" cy="24" r="8" fill="#C99A3B" />
    </svg>
  );
}

function Circuit() {
  return (
    <svg viewBox="0 0 320 190" aria-hidden="true">
      <path
        className="draw"
        style={{ ["--len" as string]: 760 }}
        d="M60 140 C40 110 50 60 90 52 L190 40 C240 34 270 60 262 92 C256 116 220 112 210 130 C200 150 230 158 214 166 L100 166 C80 166 70 156 60 140 Z"
        fill="none"
        stroke="#C8553D"
        strokeWidth="3"
        strokeLinejoin="round"
      />
      <circle className="pop" style={d(2000)} cx="60" cy="140" r="5" fill="#1B2A41" />
    </svg>
  );
}

function Baseball() {
  const dots = Array.from({ length: 60 }, (_, i) => {
    const a = i * 2.39996;
    const r = 8 + Math.sqrt(i) * 9;
    return [210 + Math.cos(a) * r, 95 + Math.sin(a) * r * 0.8];
  });
  return (
    <svg viewBox="0 0 320 190" aria-hidden="true">
      <circle cx="90" cy="95" r="52" fill="none" stroke="#1B2A41" strokeWidth="1.5" />
      <path className="draw" style={{ ["--len" as string]: 160 }} d="M58 54 C80 80 80 110 58 136" fill="none" stroke="#C8553D" strokeWidth="2" />
      <path className="draw" style={{ ["--len" as string]: 160, ...d(300) }} d="M122 54 C100 80 100 110 122 136" fill="none" stroke="#C8553D" strokeWidth="2" />
      {dots.map(([x, y], i) => (
        <circle key={i} className="pop" style={d(800 + i * 18)} cx={x} cy={y} r={2.4} fill={i % 7 === 0 ? "#C99A3B" : "#C8553D"} />
      ))}
      <text x={210} y={180} textAnchor="middle" fontSize="9" fontFamily="var(--font-mono)" fill="rgba(27,42,65,0.5)">
        868 players
      </text>
    </svg>
  );
}

function Funnel() {
  return (
    <svg viewBox="0 0 320 190" aria-hidden="true">
      {[
        { y: 60, w: 1, c: "rgba(27,42,65,0.5)", l: "A" },
        { y: 130, w: 1.3, c: "#3E7C74", l: "B +30%" },
      ].map((f, i) => (
        <g key={i}>
          <path
            className="draw"
            style={{ ["--len" as string]: 300, ...d(i * 300) }}
            d={`M20 ${f.y - 22 * f.w} L200 ${f.y - 8 * f.w} L300 ${f.y - 8 * f.w} M20 ${f.y + 22 * f.w} L200 ${f.y + 8 * f.w} L300 ${f.y + 8 * f.w}`}
            fill="none"
            stroke={f.c}
            strokeWidth="1.5"
          />
          <g className="flow-dots" style={{ color: f.c }}>
            {Array.from({ length: 8 }, (_, k) => (
              <circle key={k} r={2.6} cy={f.y + ((k % 3) - 1) * 6 * f.w} cx={20 + k * 36} fill="currentColor" style={{ animationDelay: `${-k * 0.4}s` }} />
            ))}
          </g>
          <text x={306} y={f.y + 4} textAnchor="end" fontSize="9" fontFamily="var(--font-mono)" fill={f.c} className="fadein" style={d(900)}>
            {f.l}
          </text>
        </g>
      ))}
    </svg>
  );
}

/** A tracked candidate whose gaze lands on a screen, then three interview rounds ticked off. */
function Interview() {
  return (
    <svg viewBox="0 0 320 190" aria-hidden="true">
      {["M34 56 V38 H52", "M110 38 H128 V56", "M128 114 V132 H110", "M52 132 H34 V114"].map((p, i) => (
        <path key={p} className="draw" style={{ ["--len" as string]: 40, ...d(i * 120) }} d={p} fill="none" stroke="#3E7C74" strokeWidth="2" />
      ))}
      <circle cx="81" cy="74" r="17" fill="none" stroke="#1B2A41" strokeWidth="1.5" />
      <path d="M50 124 C52 104 66 98 81 98 C96 98 110 104 112 124" fill="none" stroke="#1B2A41" strokeWidth="1.5" />
      {Array.from({ length: 24 }, (_, i) => {
        const x = i % 6;
        const y = Math.floor(i / 6);
        const heat = Math.abs(x - 3) + Math.abs(y - 1);
        return (
          <rect
            key={i}
            className="pop"
            style={d(400 + i * 25)}
            x={190 + x * 17}
            y={46 + y * 17}
            width={15}
            height={15}
            rx={2}
            fill={heat === 0 ? "#C8553D" : heat === 1 ? "#3E7C74" : "rgba(27,42,65,0.12)"}
          />
        );
      })}
      <path className="draw" style={{ ["--len" as string]: 160, ...d(1100) }} d="M88 72 L241 70" fill="none" stroke="#C8553D" strokeWidth="1.5" />
      {[0, 1, 2].map((i) => (
        <g key={i} className="pop" style={d(1400 + i * 200)}>
          <circle cx={200 + i * 42} cy={148} r={9} fill="#F4EFE6" stroke="#3E7C74" strokeWidth="1.5" />
          <path d={`M${196 + i * 42} 148 l3 3 l6 -6`} fill="none" stroke="#3E7C74" strokeWidth="1.5" />
        </g>
      ))}
      <text x={242} y={174} textAnchor="middle" fontSize="9" fontFamily="var(--font-mono)" fill="rgba(27,42,65,0.6)">
        3 rounds
      </text>
    </svg>
  );
}

export default function MiniArt({ kind }: { kind: MiniKey }) {
  switch (kind) {
    case "medallion":
      return <Medallion />;
    case "chain":
      return <Chain />;
    case "survey":
      return <Survey />;
    case "circuit":
      return <Circuit />;
    case "baseball":
      return <Baseball />;
    case "funnel":
      return <Funnel />;
    case "interview":
      return <Interview />;
  }
}
