import Link from "next/link";
import { site } from "@/content/site";

export default function Footer() {
  return (
    <footer className="footer">
      <div className="wrap">
        <span>
          © 2026 {site.name} · {site.location}
        </span>
        <span className="mono">
          Built in code: Next.js, three.js, GSAP · <Link href="/#top">Back to top ↑</Link>
        </span>
      </div>
    </footer>
  );
}
