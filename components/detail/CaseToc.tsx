"use client";

import { useEffect, useState } from "react";
import { useMotion } from "@/components/motion/MotionProvider";

export type TocItem = { id: string; label: string };

/** Sticky, numbered table of contents that tracks the section in view. */
export default function CaseToc({ items, links }: { items: TocItem[]; links?: { label: string; href: string }[] }) {
  const [active, setActive] = useState(items[0]?.id);
  const { scrollTo } = useMotion();

  useEffect(() => {
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) setActive(e.target.id);
        });
      },
      { rootMargin: "-30% 0px -60% 0px" },
    );
    items.forEach((it) => {
      const el = document.getElementById(it.id);
      if (el) io.observe(el);
    });
    return () => io.disconnect();
  }, [items]);

  return (
    <nav className="cs-toc" aria-label="On this page">
      <ol>
        {items.map((it, i) => (
          <li key={it.id}>
            <a
              href={`#${it.id}`}
              className={active === it.id ? "is-active" : ""}
              onClick={(e) => {
                e.preventDefault();
                scrollTo(`#${it.id}`);
              }}
            >
              <span className="mono">{String(i + 1).padStart(2, "0")}</span>
              {it.label}
            </a>
          </li>
        ))}
      </ol>
      {links && links.length > 0 && (
        <div className="cs-toc-links">
          {links.map((l) => (
            <a key={l.href} href={l.href} target="_blank" rel="noreferrer">
              {l.label} ↗
            </a>
          ))}
        </div>
      )}
    </nav>
  );
}
