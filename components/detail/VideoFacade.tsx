"use client";

import { useState } from "react";
import { PlayIcon } from "@/components/Icons";

/** Click-to-play YouTube embed with a code-drawn cover (no third-party thumbnail loads until clicked). */
export default function VideoFacade({ id, title, accent = "#3AA8FF" }: { id: string; title: string; accent?: string }) {
  const [play, setPlay] = useState(false);
  return (
    <div className="video-facade">
      {play ? (
        <iframe
          src={`https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0`}
          title={title}
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
          allowFullScreen
        />
      ) : (
        <button type="button" onClick={() => setPlay(true)} aria-label={`Play video: ${title}`}>
          <svg className="art" viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
            <defs>
              <radialGradient id={`g-${id}`} cx="50%" cy="60%" r="70%">
                <stop offset="0" stopColor={accent} stopOpacity="0.28" />
                <stop offset="1" stopColor="#05101A" stopOpacity="0" />
              </radialGradient>
            </defs>
            <rect width="1600" height="900" fill={`url(#g-${id})`} />
            {Array.from({ length: 22 }, (_, i) => (
              <line key={i} x1={i * 76} y1="0" x2={i * 76} y2="900" stroke="rgba(242,239,232,0.05)" />
            ))}
            {Array.from({ length: 64 }, (_, k) => {
              const h = 20 + Math.abs(Math.sin(k * 0.55) * Math.cos(k * 0.17)) * 220;
              return <rect key={k} x={160 + k * 20} y={700 - h} width={8} height={h} rx={4} fill={accent} opacity={0.35} />;
            })}
          </svg>
          <span className="play">
            <PlayIcon size={28} />
          </span>
          <span className="vlabel mono">{title} · YouTube</span>
        </button>
      )}
    </div>
  );
}
