"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { RETURN_FLAG } from "./ScrollMemory";

/**
 * "← Back" on detail pages. If the visitor came from this site, it goes back in history, so
 * the home page reopens exactly where they were. Otherwise it falls back to the right section.
 */
export default function BackButton({ fallback }: { fallback: string }) {
  const router = useRouter();

  useEffect(() => {
    // Any return to the home page from here should restore the saved scroll position.
    sessionStorage.setItem(RETURN_FLAG, "1");
  }, []);

  const onClick = (e: React.MouseEvent) => {
    e.preventDefault();
    // MotionProvider records the previous in-site page; without one, there is nothing to go back to.
    if (sessionStorage.getItem("dj-prev")) router.back();
    else router.push(fallback);
  };

  return (
    <a href={fallback} className="nav-back" onClick={onClick}>
      <span className="arrow" aria-hidden="true">
        ←
      </span>
      <span className="label">Back</span>
    </a>
  );
}
