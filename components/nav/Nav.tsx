"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { navLinks, site } from "@/content/site";
import { useMotion } from "@/components/motion/MotionProvider";
import { DownloadIcon } from "@/components/Icons";
import BackButton from "./BackButton";

/** Fixed top nav. On the home page links scroll to sections; on detail pages they go back home. */
export default function Nav({ home = true, back = "/#projects" }: { home?: boolean; back?: string }) {
  const { motion, toggle, scrollTo } = useMotion();
  const [hidden, setHidden] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [active, setActive] = useState("");
  const [open, setOpen] = useState(false);
  const progress = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    let lastY = window.scrollY;
    const onScroll = () => {
      const y = window.scrollY;
      setScrolled(y > 24);
      setHidden(y > lastY && y > 200);
      lastY = y;
      const max = document.documentElement.scrollHeight - window.innerHeight;
      if (progress.current) progress.current.style.transform = `scaleX(${max > 0 ? y / max : 0})`;
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (!home) return;
    const ids = navLinks.map((l) => l.href.slice(1));
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) setActive(e.target.id);
        });
      },
      { rootMargin: "-45% 0px -50% 0px" },
    );
    ids.forEach((id) => {
      const el = document.getElementById(id);
      if (el) io.observe(el);
    });
    return () => io.disconnect();
  }, [home]);

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
  }, [open]);

  const go = (e: React.MouseEvent, href: string) => {
    if (!home) return;
    e.preventDefault();
    setOpen(false);
    scrollTo(href);
    history.replaceState(null, "", href);
  };

  return (
    <>
      <header className={`nav ${scrolled ? "is-scrolled" : ""} ${hidden && !open && home ? "is-hidden" : ""}`}>
        <div className="nav-inner">
          {home ? (
            <Link href="/" className="nav-logo" aria-label="Devanshu Joshi, home">
              <span className="nav-mark">DJ</span>
              <span className="nav-name">Devanshu Joshi</span>
            </Link>
          ) : (
            <BackButton fallback={back} />
          )}
          <nav className="nav-links" aria-label="Sections">
            {navLinks.map((l) => (
              <a
                key={l.href}
                href={home ? l.href : `/${l.href}`}
                onClick={(e) => go(e, l.href)}
                className={active === l.href.slice(1) ? "is-active" : ""}
              >
                {l.label}
              </a>
            ))}
          </nav>
          <div className="nav-actions">
            <button className="motion-toggle" aria-pressed={motion} onClick={toggle} title="Turn animation on or off">
              <span className="dot" />
              <span className="label">Motion {motion ? "on" : "off"}</span>
            </button>
            <a className="btn nav-resume" href={site.resume} download>
              <DownloadIcon /> <span className="label">Résumé</span>
            </a>
            <button className={`nav-burger ${open ? "is-open" : ""}`} aria-label="Menu" aria-expanded={open} onClick={() => setOpen((o) => !o)}>
              <span />
              <span />
              <span />
            </button>
          </div>
        </div>
        <span className="nav-progress" ref={progress} />
      </header>
      <div className={`mobile-menu ${open ? "is-open" : ""}`} aria-hidden={!open}>
        {navLinks.map((l, i) => (
          <a
            key={l.href}
            href={home ? l.href : `/${l.href}`}
            onClick={(e) => go(e, l.href)}
            style={{ transitionDelay: open ? `${80 + i * 50}ms` : "0ms" }}
            tabIndex={open ? 0 : -1}
          >
            {l.label}
          </a>
        ))}
        <p className="mono">
          {site.email} · {site.phone}
        </p>
      </div>
    </>
  );
}
