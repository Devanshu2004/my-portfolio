"use client";

import { Fragment, createElement, useEffect, useRef, useState } from "react";

/** Adds `is-in` once the element scrolls into view; CSS handles the animation. */
export function useInView<T extends Element>(rootMargin = "0px 0px -12% 0px", once = true) {
  const ref = useRef<T | null>(null);
  const [inView, setInView] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setInView(true);
          if (once) io.disconnect();
        } else if (!once) setInView(false);
      },
      { rootMargin },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [rootMargin, once]);
  return { ref, inView };
}

type RevealProps = {
  as?: keyof JSX.IntrinsicElements;
  className?: string;
  variant?: "up" | "clip" | "fade" | "left" | "right";
  delay?: number;
  children: React.ReactNode;
  style?: React.CSSProperties;
};

export function Reveal({ as = "div", className = "", variant = "up", delay = 0, children, style }: RevealProps) {
  const { ref, inView } = useInView<HTMLElement>();
  return createElement(
    as,
    {
      ref,
      className: `reveal reveal-${variant} ${inView ? "is-in" : ""} ${className}`,
      style: { ...style, transitionDelay: `${delay}ms` },
    },
    children,
  );
}

/** Splits text into words that rise from a mask, staggered. */
export function SplitText({
  text,
  as = "span",
  className = "",
  stagger = 40,
  delay = 0,
  immediate = false,
}: {
  text: string;
  as?: keyof JSX.IntrinsicElements;
  className?: string;
  stagger?: number;
  delay?: number;
  immediate?: boolean;
}) {
  const { ref, inView } = useInView<HTMLElement>();
  const [mounted, setMounted] = useState(false);
  useEffect(() => {
    if (!immediate) return;
    const t = requestAnimationFrame(() => setMounted(true));
    return () => cancelAnimationFrame(t);
  }, [immediate]);
  const on = immediate ? mounted : inView;
  const words = text.split(" ");
  return createElement(
    as,
    { ref, className: `split ${on ? "is-in" : ""} ${className}`, "aria-label": text },
    words.map((w, i) => (
      <Fragment key={i}>
        <span className="split-mask" aria-hidden="true">
          <span className="split-word" style={{ transitionDelay: `${delay + i * stagger}ms` }}>
            {w}
          </span>
        </span>
        {i < words.length - 1 ? " " : null}
      </Fragment>
    )),
  );
}

export function CountUp({
  value,
  decimals = 0,
  prefix = "",
  suffix = "",
  duration = 1600,
}: {
  value: number;
  decimals?: number;
  prefix?: string;
  suffix?: string;
  duration?: number;
}) {
  const { ref, inView } = useInView<HTMLSpanElement>();
  const [shown, setShown] = useState(0);
  useEffect(() => {
    if (!inView) return;
    if (document.documentElement.classList.contains("no-motion")) {
      setShown(value);
      return;
    }
    let raf = 0;
    const start = performance.now();
    const step = (now: number) => {
      const t = Math.min(1, (now - start) / duration);
      setShown(value * (1 - Math.pow(1 - t, 3)));
      if (t < 1) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [inView, value, duration]);
  const formatted = shown.toLocaleString("en-US", { minimumFractionDigits: decimals, maximumFractionDigits: decimals });
  return (
    <span ref={ref} aria-label={`${prefix}${value.toLocaleString("en-US")}${suffix}`}>
      {prefix}
      {formatted}
      {suffix}
    </span>
  );
}
